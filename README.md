# Library Management System

A full-stack library app. Visitors browse and review books, patrons borrow them and book study spaces, and librarians manage everything from an admin area.

- **Website:** https://library-management-system-two-murex-47.vercel.app
- **API:** https://library-management-system-d9o1.onrender.com ([health check](https://library-management-system-d9o1.onrender.com/health))

> The API runs on a free plan that stops when nobody is using it. The first visit can take up to a minute to load.

## Features

**For everyone**
- Browse the catalog with live search by title or author, a genre filter and pages
- See each book's details, available copies, average rating and reviews

**For patrons**
- Register and log in
- Save books to a reading list that survives a refresh, then request to borrow them all at once
- Follow requests, due dates and late fines in "My library"
- Book a space, with protection against double bookings, and cancel it
- Rate and review books after borrowing and returning them

**For librarians**
- Approve, decline and return borrow requests, with late fines calculated automatically
- See and cancel space bookings
- Add, edit and delete books

**Advanced feature: reviews and star ratings.** Only someone who has borrowed and returned a book can review it. Each person has one review per book, which they can change or delete. The average rating appears in the catalog and on the book's page.

## Screenshots

These use made-up sample accounts and reviews.

| Catalog | Book with reviews |
| --- | --- |
| ![Catalog page with a grid of books](docs/screenshots/catalog.png) | ![Book page with details and reviews](docs/screenshots/book-reviews.png) |
| **Reading list** | **My library** |
| ![Reading list page](docs/screenshots/reading-list.png) | ![My library page with loans and bookings](docs/screenshots/my-library.png) |
| **Space booking** | **Librarian admin** |
| ![Space booking form](docs/screenshots/space-booking.png) | ![Admin page listing borrow requests](docs/screenshots/admin-borrow-requests.png) |

## Tech Stack

| Part | Built with | Hosted on |
| --- | --- | --- |
| Website (`client/`) | React, React Router, Vite | Vercel |
| API (`api/`) | NestJS, Prisma, Passport (JWT), bcrypt | Render |
| Database | PostgreSQL | Neon |
| Tests | Jest, Supertest | GitHub Actions |

## Setup

You need Node.js 22.12 or newer (22 or 24) and a hosted PostgreSQL database (for example, Neon or Supabase).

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

To put the app online, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Tests

Run these in `api/`:

```bash
npm test           # unit tests
npm run test:e2e   # end-to-end tests
```

The e2e tests start the real API with a temporary PostgreSQL database that they create and remove themselves. You don't need to install PostgreSQL, and your own database is never used. Stop the API before running them on Windows, because it locks a file that Prisma needs to update.

| Risk | What is tested |
| --- | --- |
| Someone gets access they shouldn't have | Role checks on librarian routes, fake tokens, registering with a `role` |
| A space is booked twice | Every kind of overlap, back-to-back times, several requests at the same moment |
| A wrong fine | Early, on time, late, part of a day, rounding |
| More loans than copies | Several approvals at the same moment |
| Fake reviews | Reviewing without returning the book, reviewing twice, invalid ratings |

GitHub runs all the tests on every push.

## Website Pages

| Page | Access | Shows |
| --- | --- | --- |
| `/` | Everyone | The catalog |
| `/books/:id` | Everyone | One book and its reviews |
| `/reading-list` | Everyone | Saved books. Log in to request them |
| `/login`, `/register` | Everyone | Login and account forms |
| `/book-space` | Logged in | The space booking form |
| `/my-library` | Logged in | The user's loans, fines and bookings |
| `/admin/borrow-requests`, `/admin/bookings`, `/admin/books` | Librarian | The admin area |

### Shared state on the website

- **`ReadingListContext`** holds the reading list in a reducer with three actions: `ADD_BOOK`, `REMOVE_BOOK` and `CLEAR_LIST`. The list is saved in `localStorage`, so it survives a refresh but belongs to the browser, not the account.
- **`AuthContext`** holds the login token and user, also saved in `localStorage`. An expired token counts as logged out. Any script running on the page can read `localStorage`, so a production site should consider an `HttpOnly` cookie instead.
- **`ProtectedRoute`** sends visitors without a token to `/login`, then back to the page they wanted. This only controls what the website shows; the API must check the token itself.

## API

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | Check that the API is running |
| POST | `/auth/register` | Public | Create a patron account and get a token |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/genres`, `/genres/:id` | Public | List genres or get one |
| POST | `/genres` | Librarian | Create a genre |
| PATCH, DELETE | `/genres/:id` | Librarian | Update or delete a genre |
| GET | `/books`, `/books/:id` | Public | List books or get one |
| POST | `/books` | Librarian | Create a book |
| PATCH, DELETE | `/books/:id` | Librarian | Update or delete a book |
| GET | `/books/:id/reviews` | Public | List a book's reviews |
| GET, PUT, DELETE | `/books/:id/reviews/mine` | Logged in | Get, save or delete your review |
| POST | `/borrow-requests` | Logged in | Request to borrow the books in `bookIds` |
| GET | `/borrow-requests/mine` | Logged in | List your requests |
| GET | `/borrow-requests` | Librarian | List all requests, optionally by `status` |
| PATCH | `/borrow-requests/:id` | Librarian | Approve, reject or return a request |
| GET | `/spaces` | Public | List the spaces that can be booked |
| POST | `/bookings` | Logged in | Book a space |
| GET | `/bookings/mine` | Logged in | List your bookings |
| PATCH | `/bookings/:id/cancel` | Owner or librarian | Cancel a booking that hasn't started |
| GET | `/bookings` | Librarian | List all bookings |

`GET /books` accepts these optional query parameters, which can be combined:

- `genreId`: only books in this genre
- `search`: text to find in the title or author, ignoring case
- `page` (default 1) and `limit` (default 10, maximum 100)

For example: `/books?genreId=3&search=tolkien&page=1&limit=5`

Logged-in and librarian routes need an `Authorization: Bearer <accessToken>` header. Without a valid token they return 401. Librarian routes return 403 for a patron's token. Tokens expire after one hour.

### Auth decisions

- **Registration always creates a `PATRON`.** A `role` sent in the request is ignored, so nobody can make themselves a librarian. The seed script creates the first librarian.
- **Passwords are hashed with bcrypt** and never returned by the API.
- **The role is read from the database on each authenticated request**, so role changes take effect immediately.

### Borrowing and fines

- **One request per book.** Sending a reading list creates a separate request for each book, because each can be approved, returned and fined separately.
- **Status changes follow a fixed order.** `PENDING` becomes `APPROVED` or `REJECTED`, and `APPROVED` becomes `RETURNED`. Anything else returns 409.
- **Approving sets the due date**, 14 days ahead unless the librarian sends a `dueDate`. It returns 409 if every copy is already on loan.
- **Returning calculates the fine.** Each day late costs 0.50, and part of a day counts as a full day. The calculation is a pure function in `fine-calculator.ts`, so it can be tested without a database. The loan length and rate are constants in `borrow-requests.service.ts`.

### Booking conflicts

Two bookings overlap when each one starts before the other ends. Back-to-back bookings are allowed. The API locks the space while it checks and saves, so two people booking the same time at the same moment can't both succeed.

Times are sent with a time zone, such as `2026-03-10T14:00:00Z`. The database also has a `CANCELLED` booking status, which the conflict check ignores.

### Testing with Postman

Import `docs/postman_collection.json`, set the `librarianEmail` and `librarianPassword` collection variables to the values in your `.env`, and run the whole collection in order. It saves tokens and ids between requests, and deletes the test book and genre it creates. Each run leaves one patron account, one returned borrow request and one cancelled booking in the database.

## Data Model

| Model | Purpose | Key fields |
| --- | --- | --- |
| `User` | A person using the library | unique `email`, hashed `password`, `role` |
| `Genre` | A catalog category | unique `name` |
| `Book` | A title in the catalog | unique `isbn`, `totalCopies`, `genreId` |
| `BorrowRequest` | One user borrowing one book | `status`, `dueDate`, `returnDate`, `fineAmount` |
| `Space` | A room that can be booked | unique `name` |
| `Booking` | One user booking one space | `startTime`, `endTime`, `status` |
| `Review` | One user's review of one book | `rating`, `comment` |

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
- **Fines are stored as `Decimal`**, which keeps exact amounts. The API returns them as text, such as `"1.5"`.
- **Books with borrow requests can't be deleted**, so the loan and fine history is kept.
- **One review per person per book.** A unique rule on `userId` and `bookId` enforces this in the database.
- **The seed uses upserts.** Running it again doesn't create duplicates. Its `isbn` values are sample identifiers, not real ISBNs.
