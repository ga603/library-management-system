# Library Management System

A library's book catalog: an API built with NestJS, Prisma and PostgreSQL (`api/`), and a React website for browsing books, keeping a reading list and requesting spaces (`client/`).

## Setup

You need Node.js 22.12+ and a hosted PostgreSQL database (for example, Neon or Supabase).

1. Install the dependencies:

   ```bash
   cd api
   npm install
   ```

2. Copy `api/.env.example` to `api/.env` and fill in the values. `.env` is ignored by Git.

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Your database's connection string |
   | `JWT_SECRET` | A long random string used to sign login tokens |
   | `SEED_LIBRARIAN_EMAIL`, `SEED_LIBRARIAN_PASSWORD` | Login for the librarian account the seed creates |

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

The API runs at `http://localhost:3000`. To browse the data, run `npx prisma studio`.

5. In a second terminal, starting from the project folder, start the website:

   ```bash
   cd client
   npm install
   npm run dev
   ```

   Open the address it prints, usually `http://localhost:5173`. The API must be running too.

   `client/.env` sets `VITE_API_URL`, the address of the API. It is committed because it isn't secret: Vite puts `VITE_` values into the code sent to the browser, so never store a password or key there.

## Website

| Page | Shows |
| --- | --- |
| `/` | A grid of books with search, a genre filter and page buttons |
| `/books/:id` | One book's full details |
| `/reading-list` | Books the visitor has saved, with remove and clear buttons |
| `/login`, `/register` | Forms that log in or create a patron account |
| `/book-space` | A form for booking a space. Only for logged-in users |

`HomePage` holds the search text and selected genre. `SearchBar` and `GenreFilter` change them, and `BookGrid` uses them to request `GET /books`. The search waits until typing pauses for 400 ms, so it doesn't send a request for every letter.

### Shared state

- **`ReadingListContext`** holds the reading list in a reducer with three actions: `ADD_BOOK`, `REMOVE_BOOK` and `CLEAR_LIST`. The list is saved in `localStorage`, so it survives a refresh but belongs to the browser, not the account.
- **`AuthContext`** holds the login token and user, also saved in `localStorage`. An expired token counts as logged out. Any script running on the page can read `localStorage`, so a production site should consider an `HttpOnly` cookie instead.
- **`ProtectedRoute`** sends visitors without a token to `/login`, then back to the page they wanted. This only controls what the website shows; the API must check the token itself.

### Not connected yet

The API has no endpoints for spaces, bookings or borrow requests. The booking form checks its input and then says that nothing was sent. Its list of spaces is sample data.

## API

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a patron account and get a token |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/genres`, `/genres/:id` | Public | List genres or get one |
| POST | `/genres` | Librarian | Create a genre |
| PATCH, DELETE | `/genres/:id` | Librarian | Update or delete a genre |
| GET | `/books`, `/books/:id` | Public | List books or get one |
| POST | `/books` | Librarian | Create a book |
| PATCH, DELETE | `/books/:id` | Librarian | Update or delete a book |

`GET /books` accepts these optional query parameters, which can be combined:

- `genreId`: only books in this genre
- `search`: text to find in the title or author, ignoring case
- `page` (default 1) and `limit` (default 10, maximum 100)

For example: `/books?genreId=3&search=tolkien&page=1&limit=5`

Librarian routes need an `Authorization: Bearer <accessToken>` header. Without a valid token they return 401, and with a patron's token they return 403. Tokens expire after one hour.

### Auth decisions

- **Registration always creates a `PATRON`.** A `role` sent in the request is ignored, so nobody can make themselves a librarian. The seed script creates the first librarian.
- **Passwords are hashed with bcrypt** and never returned by the API.
- **The role is read from the database on each authenticated request**, so role changes take effect immediately.

### Testing with Postman

Import `docs/postman_collection.json`, set the `librarianEmail` and `librarianPassword` collection variables to the values in your `.env`, and run the whole collection in order. It saves tokens and ids between requests, and deletes the test book and genre at the end. The test patron account stays in the database.

## Data Model

| Model | Purpose | Key fields |
| --- | --- | --- |
| `User` | A person using the library | unique `email`, hashed `password`, `role` |
| `Genre` | A catalog category | unique `name` |
| `Book` | A title in the catalog | unique `isbn`, `totalCopies`, `genreId` |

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
