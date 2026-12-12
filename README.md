# Library Management System

The API and data layer for a library's book catalog, built with NestJS, Prisma and PostgreSQL.

## Setup

You need Node.js 20+ and a hosted PostgreSQL database (for example, Neon or Supabase).

1. Install the dependencies:

   ```bash
   cd api
   npm install
   ```

2. Copy `api/.env.example` to `api/.env` and set `DATABASE_URL` to your database's connection string. `.env` is ignored by Git.

3. Create the tables and insert the sample data:

   ```bash
   npm run prisma:deploy
   npm run prisma:seed
   ```

4. Start the API:

   ```bash
   npm run build
   npm start
   ```

To browse the data, run `npx prisma studio`.

## Data Model

| Model | Purpose | Key fields |
| --- | --- | --- |
| `User` | A person using the library | unique `email`, `role` |
| `Genre` | A catalog category | unique `name` |
| `Book` | A title in the catalog | unique `isbn`, `genreId` |

One `Genre` has many `Book`s, and each `Book` belongs to exactly one `Genre`.

## Schema Decisions

### Why Book references Genre rather than embedding it

`Book` stores a `genreId` foreign key instead of a copy of the genre's name.

- **No duplicated data.** Each genre name is stored once. Renaming a genre updates one row instead of every book in it.
- **Consistent values.** With free text, "Sci-Fi", "SciFi" and "Science Fiction" could all appear as separate genres. The foreign key only accepts genres that exist, and `Genre.name` is unique.
- **Simple queries.** Listing all genres, or all the books in one, doesn't depend on matching text.
- **Room to grow.** A field such as a description can be added to `Genre` without changing `Book`.

The trade-off is that showing a book with its genre name needs a join, which Prisma handles with `include: { genre: true }`. The index on `genreId` keeps filtering by genre fast.

### Other decisions

- **`Role` is an enum.** The roles are a small, fixed set that the code depends on, so the database rejects anything except `PATRON` and `LIBRARIAN`. Genres are a table because librarians may add or rename them. New users default to `PATRON`, the less privileged role.
- **Deleting a genre is restricted.** `onDelete: Restrict` stops a genre from being deleted while books still use it.
- **One genre per book.** This keeps the catalog simple. Supporting several genres per book would need a many-to-many relation.
- **The seed uses upserts.** Running it again doesn't create duplicates. Its `isbn` values are sample identifiers, not real ISBNs.
