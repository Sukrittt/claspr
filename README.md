# Claspr

A classroom platform for teachers and students: classrooms organised in folders with drag and drop, assignments with an in-app review workflow, Notion-style notes, discussions, a calendar, and an AI assistant that knows the classroom, note or assignment you are working on.

Built with Next.js (App Router), React, tRPC, Prisma with PostgreSQL, NextAuth and Tailwind CSS.

## Run it locally

You need Node.js 20.9 or later, pnpm and a PostgreSQL database.

```bash
pnpm install
pnpm prisma db push   # empty development database only
pnpm dev
```

`pnpm lint` runs ESLint. `pnpm build` also type-checks.

## Environment variables

| Variable | Used for |
| --- | --- |
| `DATABASE_URL`, `DIRECT_URL` | PostgreSQL, pooled and direct connections |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | Sessions |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Social sign-in |
| `GROQ_API_KEY` | AI assistant |
| `UPLOADTHING_APP_ID`, `UPLOADTHING_SECRET` | File uploads |
| `NEXT_PUBLIC_UNSPLASH_ACCESS_KEY` | Cover images |
| `NOVU_API_KEY`, `NEXT_PUBLIC_APPLICATION_IDENTIFIER` | Notifications |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits. Requests are allowed when Redis is unreachable |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Buying AI credits |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Account that can see reports |
