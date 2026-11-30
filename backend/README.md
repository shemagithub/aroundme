# Backend

MySQL + Prisma data layer for Peniel-Que Travels.

```
backend/
  prisma/          # schema + seed
  src/
    db.ts          # Prisma client
    auth.ts        # Admin JWT session
    content.ts     # Public content reads
    helpers.ts     # Shared parsers
    services/      # Admin CRUD (tours, news, media, countries, settings, stats)
    index.ts       # Public exports
```

API routes in `src/app/api/*` are thin Next.js adapters that call this folder.

```bash
npm run db:push
npm run db:seed
npm run db:studio
```
