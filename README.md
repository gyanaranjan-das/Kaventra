# TAVRYQO

TAVRYQO is a next-generation, multi-tenant project management, real-time collaboration, and resource scheduling SaaS platform designed by **Ediyrex**.

---

## Architecture Overview

- **Frontend**: Next.js (React, TypeScript, Tailwind CSS, shadcn/ui)
  - Organization Workspace (`app.tavryqo.com`)
  - Client Portal (`portal.tavryqo.com`)
  - Platform Super Admin (`admin.tavryqo.com`)
- **Backend**: NestJS Modular Monolith with TypeScript
- **Database**: PostgreSQL with modular schema isolation & Row-Level Security (RLS)
- **ORM**: Prisma with custom SQL migrations
- **Real-time & Ephemeral State**: WebSockets + Redis Pub/Sub & Caching
- **Background Processing**: Transactional Outbox pattern with BullMQ & Redis

---

## Project Status

- **Phase 1-4**: Architecture & Low-Level Design (LLD Chapters 01–14) — **Completed & Approved**
- **Phase 5**: Database Design & Architecture (In Progress)

---

## Author & Maintainer

- **Organization**: [Ediyrex](https://github.com/Ediyrex)
- **Contributor**: [Gyanaranjan Das](https://github.com/gyanaranjan-das)
