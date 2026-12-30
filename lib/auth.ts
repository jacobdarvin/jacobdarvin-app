import "server-only";
import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

/** Also named in `proxy.ts`. */
export const AUTH_COOKIE = "log-session";

/** How long a sign-in lasts, in seconds. */
export const SESSION_LENGTH = 30 * 24 * 60 * 60;

function env(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

/** Whether these are the author's credentials. */
export async function checkCredentials(email: string, password: string) {
  const [salt, hash] = env("LOG_PASSWORD_HASH")
    .split(":")
    .map((part) => Buffer.from(part, "hex"));
  if (!salt?.length || hash?.length !== 64) {
    throw new Error("LOG_PASSWORD_HASH is malformed; run `pnpm login:new`");
  }

  // Hashed whatever the email, so timing doesn't give away a right one.
  const attempt = (await promisify(scrypt)(password, salt, 64)) as Buffer;
  const passwordMatches = timingSafeEqual(attempt, hash);
  return (
    passwordMatches &&
    email.trim().toLowerCase() === env("LOG_AUTHOR_EMAIL").toLowerCase()
  );
}

/** Covers the password hash too, so a new password ends every session. */
function sign(expires: string) {
  return createHmac("sha256", env("SESSION_SECRET"))
    .update(`${expires}.${env("LOG_PASSWORD_HASH")}`)
    .digest("hex");
}

/** A signed token saying when the session ends, for the auth cookie. */
export function createSession() {
  const expires = String(Date.now() + SESSION_LENGTH * 1000);
  return `${expires}.${sign(expires)}`;
}

function isValidSession(token: string) {
  const [expires, signature = ""] = token.split(".");
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(expires));
  return (
    given.length === expected.length &&
    timingSafeEqual(given, expected) &&
    Number(expires) > Date.now()
  );
}

/** Whether the current request is signed in as the author. */
export async function isSignedInAsAuthor() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return Boolean(token && isValidSession(token));
}
