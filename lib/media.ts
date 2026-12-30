import "server-only";
import { AwsClient } from "aws4fetch";

/** The Cloudflare R2 bucket that holds post media, over its S3 API. */
function r2() {
  const {
    R2_ENDPOINT: endpoint,
    R2_BUCKET: bucket,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_PUBLIC_URL: publicUrl,
  } = process.env;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicUrl) {
    throw new Error(
      "R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_PUBLIC_URL must be set",
    );
  }

  return {
    client: new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: "s3",
      region: "auto",
    }),
    // Only the origin: Cloudflare shows the S3 URL with the bucket on the end.
    objectUrl: (path: string) =>
      `${new URL(endpoint).origin}/${bucket}/${path}`,
    publicPrefix: `${publicUrl.replace(/\/+$/, "")}/`,
  };
}

/** A URL the browser can `PUT` a file of this type to for 15 minutes. */
export async function signUpload(path: string, contentType: string) {
  const { client, objectUrl } = r2();
  const signed = await client.sign(`${objectUrl(path)}?X-Amz-Expires=900`, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    // `allHeaders` signs the content type too, so it can't be swapped.
    aws: { signQuery: true, allHeaders: true },
  });
  return signed.url;
}

export async function mediaExists(path: string) {
  const { client, objectUrl } = r2();
  const res = await client.fetch(objectUrl(path), { method: "HEAD" });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Checking ${path} in R2 failed (${res.status})`);
  }
  return res.ok;
}

export async function deleteMedia(path: string) {
  const { client, objectUrl } = r2();
  const res = await client.fetch(objectUrl(path), { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`Deleting ${path} from R2 failed (${res.status})`);
  }
}

/** Where visitors load a file from. */
export function mediaUrl(path: string) {
  return r2().publicPrefix + path;
}

/** The path behind a `mediaUrl`, or `null` for files hosted elsewhere. */
export function mediaPath(url: string) {
  const { publicPrefix } = r2();
  return url.startsWith(publicPrefix) ? url.slice(publicPrefix.length) : null;
}
