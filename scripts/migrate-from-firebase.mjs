// Copies posts from Firestore to Postgres and their media to R2. Firebase is
// only read. Posts already in Postgres are skipped, so it's safe to run again.
import { readFile } from "node:fs/promises";
import { AwsClient } from "aws4fetch";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import postgres from "postgres";

const env = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

const r2 = new AwsClient({
  accessKeyId: env("R2_ACCESS_KEY_ID"),
  secretAccessKey: env("R2_SECRET_ACCESS_KEY"),
  service: "s3",
  region: "auto",
});
const bucketUrl = `${new URL(env("R2_ENDPOINT")).origin}/${env("R2_BUCKET")}`;
const publicUrl = env("R2_PUBLIC_URL").replace(/\/+$/, "");
const sql = postgres(env("DATABASE_URL"), {
  max: 1,
  ssl: "prefer",
  onnotice: () => {},
});

const firestore = getFirestore(
  initializeApp({
    credential: cert({
      projectId: env("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
      clientEmail: env("FIREBASE_CLIENT_EMAIL"),
      privateKey: env("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    }),
  }),
);

const GOOGLE_HOSTS = ["storage.googleapis.com", "firebasestorage.googleapis.com"];

/** Copies a file to R2 and returns its new URL; other hosts' URLs are kept. */
async function copyMedia(field, url, createdAt) {
  if (!url) return null;
  if (!GOOGLE_HOSTS.includes(new URL(url).hostname)) {
    console.log(`  ${field}: not on Firebase, left as it is`);
    return url;
  }

  const source = await fetch(url);
  if (!source.ok) throw new Error(`Downloading the ${field} failed (${source.status})`);
  const body = await source.arrayBuffer();

  // Named like the app's own uploads, so it can delete them with their post.
  const name = decodeURIComponent(new URL(url).pathname)
    .split("/")
    .pop()
    .replace(/^\d+-(image|video|audio)-/, "")
    .replace(/[^\w.-]+/g, "-");
  const path = `log/${createdAt.getTime()}-${field}-${name}`;

  const upload = await r2.fetch(`${bucketUrl}/${path}`, {
    method: "PUT",
    headers: {
      "Content-Type": source.headers.get("content-type") ?? "application/octet-stream",
    },
    body,
  });
  if (!upload.ok) throw new Error(`Uploading the ${field} failed (${upload.status}): ${await upload.text()}`);

  const copy = await fetch(`${publicUrl}/${path}`);
  if (!copy.ok) throw new Error(`${publicUrl}/${path} isn't public (${copy.status})`);
  const { byteLength } = await copy.arrayBuffer();
  if (byteLength !== body.byteLength) throw new Error(`The ${field}'s copy has the wrong size`);

  console.log(`  ${field}: ${(byteLength / 1e6).toFixed(1)} MB copied and checked`);
  return `${publicUrl}/${path}`;
}

try {
  await sql.unsafe(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));

  const { docs } = await firestore.collection("posts").orderBy("created_at").get();
  let copied = 0;
  for (const doc of docs) {
    const post = doc.data();
    const label = String(post.title).replace(/\s+/g, " ");
    const [existing] = await sql`select 1 from posts where id = ${doc.id}`;
    if (existing) {
      console.log(`${label}: already copied`);
      continue;
    }

    console.log(label);
    const createdAt = post.created_at.toDate();
    const row = {
      id: doc.id,
      title: post.title,
      content: post.content ?? "",
      image: await copyMedia("image", post.image, createdAt),
      video: await copyMedia("video", post.video, createdAt),
      audio: await copyMedia("audio", post.audio, createdAt),
      song_title: post.song_title ?? null,
      song_url: post.song_url ?? null,
      created_at: createdAt,
    };
    if (GOOGLE_HOSTS.some((host) => row.content.includes(host))) {
      console.log("  Its text links to a file on Firebase; replace that link by hand");
    }
    await sql`insert into posts ${sql(row)}`;
    copied++;
  }

  const [{ count }] = await sql`select count(*)::int as count from posts`;
  console.log(`\nCopied ${copied} posts. Firestore has ${docs.length}, Postgres has ${count}.`);
} finally {
  await sql.end();
}
