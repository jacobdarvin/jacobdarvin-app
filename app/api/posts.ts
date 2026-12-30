"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isSignedInAsAuthor } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasContent } from "@/lib/log";
import {
  deleteMedia,
  mediaExists,
  mediaPath,
  mediaUrl,
  signUpload,
} from "@/lib/media";
import { POSTS_TAG } from "@/lib/posts";

export type FormState = { error?: string };

export type MediaField = "image" | "video" | "audio";

export type Upload = { field: MediaField; path: string; url: string };

const MEDIA_TYPES: Record<MediaField, string> = {
  image: "image/",
  video: "video/",
  audio: "audio/",
};

const MEDIA_FIELDS = Object.keys(MEDIA_TYPES) as MediaField[];

/** The shape of the paths `prepareUploads` hands out. */
const UPLOAD_PATH = /^log\/\d+-(image|video|audio)-[\w.-]+$/;

const SESSION_EXPIRED = "Your session has expired. Log out and sign in again.";

/**
 * Signed URLs for the browser to upload a post's files straight to R2,
 * so they never pass through a request body size limit here.
 */
export async function prepareUploads(
  files: { field: MediaField; name: string; type: string }[],
): Promise<{ uploads: Upload[] } | { error: string }> {
  if (!(await isSignedInAsAuthor())) {
    return { error: SESSION_EXPIRED };
  }

  const uploads: Upload[] = [];
  for (const { field, name, type } of files) {
    if (!Object.hasOwn(MEDIA_TYPES, field) || !type.startsWith(MEDIA_TYPES[field])) {
      return { error: `The ${field} must be a ${field} file.` };
    }

    const path = `log/${Date.now()}-${field}-${name.replace(/[^\w.-]+/g, "-")}`;
    const url = await signUpload(path, type);
    uploads.push({ field, path, url });
  }
  return { uploads };
}

/** Publishes a post whose files `prepareUploads` already put in R2. */
export async function createPost(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await isSignedInAsAuthor())) {
    return { error: SESSION_EXPIRED };
  }

  const fields = readFields(formData);
  if ("error" in fields) {
    return fields;
  }
  const media = await publishUploads(formData);
  if ("error" in media) {
    return media;
  }

  const sql = db();
  const [post] = await sql<{ id: string }[]>`
    insert into posts ${sql({ ...fields, ...media })} returning id
  `;

  updateTag(POSTS_TAG);
  redirect(postUrl(post.id, fields.content));
}

/**
 * Saves changes to a post. A media field with a new upload replaces the
 * file, one marked `keep_<field>` stays as it is, and any other is removed.
 */
export async function updatePost(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await isSignedInAsAuthor())) {
    return { error: SESSION_EXPIRED };
  }

  const fields = readFields(formData);
  if ("error" in fields) {
    return fields;
  }
  const media = await publishUploads(formData);
  if ("error" in media) {
    return media;
  }
  for (const field of MEDIA_FIELDS) {
    if (!(field in media) && !formData.has(`keep_${field}`)) {
      media[field] = null;
    }
  }

  const sql = db();
  const { count } = await sql`
    update posts set ${sql({ ...fields, ...media })} where id = ${id}
  `;
  if (count === 0) {
    return { error: "This post no longer exists." };
  }

  updateTag(POSTS_TAG);
  redirect(postUrl(id, fields.content));
}

/** Where to land after saving: the post, or the log if it has no body to read. */
function postUrl(id: string, content: string) {
  return hasContent({ content }) ? `/log/${id}` : "/log";
}

/** The post's text fields, checked. */
function readFields(formData: FormData) {
  // Line breaks are kept, but without the stray spaces around them.
  const title = String(formData.get("title") ?? "")
    .replace(/[^\S\n]*\r?\n\s*/g, "\n")
    .trim();
  const content = String(formData.get("content") ?? "").trim();
  const songTitle = String(formData.get("song_title") ?? "").trim();
  const songUrl = String(formData.get("song_url") ?? "").trim();

  if (!title) {
    return { error: "A title is required." };
  }
  if (songUrl && !/^https?:\/\//.test(songUrl)) {
    return { error: "The song link must start with http:// or https://." };
  }
  if (songUrl && !songTitle) {
    return { error: "Add the song's title to go with its link." };
  }

  return {
    title,
    content,
    song_title: songTitle || null,
    song_url: songUrl || null,
  };
}

/** Checks the form's uploaded files arrived and returns their URLs by field. */
async function publishUploads(
  formData: FormData,
): Promise<Partial<Record<MediaField, string | null>> | { error: string }> {
  const media: Partial<Record<MediaField, string | null>> = {};
  for (const field of MEDIA_FIELDS) {
    const path = formData.get(field);
    if (typeof path !== "string" || !path) continue;
    if (!UPLOAD_PATH.test(path)) {
      return { error: `The ${field} upload is invalid.` };
    }

    if (!(await mediaExists(path))) {
      return { error: `The ${field} didn't finish uploading. Try again.` };
    }
    media[field] = mediaUrl(path);
  }
  return media;
}

/** Deletes a post and the files uploaded for it. */
export async function deletePost(id: string): Promise<FormState> {
  if (!(await isSignedInAsAuthor())) {
    return { error: SESSION_EXPIRED };
  }

  const [post] = await db()<Record<MediaField, string | null>[]>`
    delete from posts where id = ${id} returning image, video, audio
  `;
  if (!post) {
    return { error: "This post no longer exists." };
  }

  // Only files this app uploaded. A failure leaves a stray file, not a post.
  await Promise.all(
    MEDIA_FIELDS.map(async (field) => {
      const path = post[field] && mediaPath(post[field]);
      if (path && UPLOAD_PATH.test(path)) {
        await deleteMedia(path).catch((error) => console.error(error));
      }
    }),
  );

  updateTag(POSTS_TAG);
  redirect("/edit");
}
