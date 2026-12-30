import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import type { Post } from "@/lib/log";

export const POSTS_TAG = "posts";

const cacheOptions = { tags: [POSTS_TAG], revalidate: 3600 };

type PostRow = Omit<Post, "created_at"> & { created_at: Date };

const columns = [
  "id",
  "title",
  "content",
  "image",
  "video",
  "audio",
  "song_title",
  "song_url",
  "created_at",
];

function toPost(row: PostRow): Post {
  return { ...row, created_at: row.created_at.getTime() };
}

/** All posts, newest first. */
export const getPosts = unstable_cache(
  async (): Promise<Post[]> => {
    const sql = db();
    const rows = await sql<PostRow[]>`
      select ${sql(columns)} from posts order by created_at desc
    `;
    return rows.map(toPost);
  },
  ["posts"],
  cacheOptions,
);

/** A single post, or `null` if it doesn't exist. */
export const getPost = unstable_cache(
  async (id: string): Promise<Post | null> => {
    const sql = db();
    const [row] = await sql<PostRow[]>`
      select ${sql(columns)} from posts where id = ${id}
    `;
    return row ? toPost(row) : null;
  },
  ["post"],
  cacheOptions,
);
