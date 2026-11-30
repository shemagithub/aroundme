# Peniel-Que Travels

Immersive Next.js travel experience for East African tours across **Rwanda**, **Uganda**, and **Tanzania**.

## Stack

- Next.js (App Router)
- Tailwind CSS v4
- Framer Motion
- MySQL + Prisma (`backend/`)
- Local destination imagery in `public/images`

## Getting started

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Admin

- URL: [/admin](http://localhost:3000/admin)
- Login: `admin@penielque.travel` / `penielque-admin`
- Controls tours, countries, news, images, and settings via MySQL

## Backend

Business logic and Prisma live in [`backend/`](./backend):

```
backend/
  prisma/     # schema + seed
  src/        # db, auth, content, CRUD services
```

## Scripts

```bash
npm run dev
npm run build
npm run db:push
npm run db:seed
npm run db:studio
```
