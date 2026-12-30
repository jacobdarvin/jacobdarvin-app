# jacobdarvin.com

Personal site and log. Next.js 16 (App Router), React 19, Tailwind CSS 4.

```bash
pnpm install
pnpm dev
```

## Environment

Create `.env.local`:

| Variable               | Used for                                                               |
| ---------------------- | ---------------------------------------------------------------------- |
| `DATABASE_URL`         | Postgres. On Railway the private URL, elsewhere the public one         |
| `R2_ENDPOINT`          | `https://<account id>.r2.cloudflarestorage.com`                        |
| `R2_BUCKET`            | Bucket for post media                                                  |
| `R2_ACCESS_KEY_ID`     | R2 API token with Object Read & Write on that bucket                   |
| `R2_SECRET_ACCESS_KEY` | That token's secret                                                    |
| `R2_PUBLIC_URL`        | The bucket's custom domain, e.g. `https://media.jacobdarvin.com`. Also needed at build time |
| `LOG_AUTHOR_EMAIL`     | The email to sign in with at `/login`                                  |
| `LOG_PASSWORD_HASH`    | The password's hash, from `pnpm login:new`                             |
| `SESSION_SECRET`       | Signs the session cookie, from `pnpm login:new`                        |

The table is in `db/schema.sql`; apply it with `psql "$DATABASE_URL" -f db/schema.sql`.

The browser uploads post media straight to R2 with signed URLs, so the bucket
needs this CORS policy:

```json
[
  {
    "AllowedOrigins": ["https://jacobdarvin.com", "http://localhost:3000"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"]
  }
]
```

## Structure

- `app/` — routes. `/log` reads posts from Postgres; `/login` and `/post` are the
  private authoring flow, guarded by `proxy.ts` and powered by Server Actions in
  `app/api/` (`auth.ts`, `posts.ts`).
- `components/` — shared UI; `components/ui` holds shadcn-style primitives.
- `lib/log.ts` — the `Post` type and helpers shared with client components.
- `lib/db.ts`, `lib/posts.ts`, `lib/media.ts`, `lib/auth.ts` — server-only Postgres
  client, post reads, R2 media and sign-in.
- `lib/markdown.ts` — renders the small markdown dialect used in posts (headings, bullets, emphasis, links).

The theme follows the visitor's OS light/dark preference.
