# Deployment

| Part | Service | Address |
| --- | --- | --- |
| Database | Neon | Private |
| API (`api/`) | Render | https://library-management-system-d9o1.onrender.com |
| Website (`client/`) | Vercel | https://library-management-system-two-murex-47.vercel.app |

All three use free plans. Render and Vercel deploy again by themselves after every push to `main`, so the live app matches this repository.

Deploy in this order, because each part needs the one before it.

## 1. Database (Neon)

1. Create a project in Neon.
2. Click **Connect**, turn off connection pooling, and copy the connection string. Migrations need the direct connection.
3. Put it in `api/.env` as `DATABASE_URL`. From `api/`, run `npm run prisma:deploy` to create the tables and `npm run prisma:seed` to add the books, spaces and librarian account.

## 2. API (Render)

1. Create a **Web Service** and connect this GitHub repository.
2. Use these settings:

   | Setting | Value |
   | --- | --- |
   | Root Directory | `api` |
   | Region | Frankfurt, the closest to the database |
   | Build Command | `npm ci --include=dev && npm run build && npm run prisma:deploy` |
   | Start Command | `npm start` |
   | Health Check Path | `/health` |

3. Add these environment variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | The Neon connection string |
   | `JWT_SECRET` | A long random string, different from the one used locally |

4. After it deploys, open `/health`. It should show `{"status":"ok"}`.

The build command also applies new database migrations, so the tables always match the code.

## 3. Website (Vercel)

1. Import this GitHub repository.
2. Set **Root Directory** to `client`. Vercel detects Vite and fills in the rest.
3. Add the environment variable `VITE_API_URL` with the Render address, without a slash at the end. It replaces the local address in `client/.env`.
4. Deploy, then open the site and check that the books load.

Vite copies `VITE_API_URL` into the site while building it. If the address changes, deploy the website again.

## Issues resolved

- **Opening a page like `/books/5` directly would return 404.** The website has only one HTML file, and React Router chooses the page in the browser. `client/vercel.json` makes Vercel send that file for every address.
- **Render can skip development packages when it builds**, but the build needs TypeScript and Prisma's command-line tool. `--include=dev` installs them.
- **The API sleeps when nobody uses it** on Render's free plan, so the first visit is slow. The catalog explains the wait if loading takes more than four seconds.
- **Health checks could keep the database awake all day** and use up Neon's free hours. `/health` answers without using the database.
- **Deleting a genre that still had books returned a 500 error** on newer PostgreSQL versions, which report it with a code Prisma 6 doesn't recognise. The API now checks for books first and returns 409.
- **The live site first showed "The books could not be loaded".** `VITE_API_URL` had been saved in Vercel with a slash at the end, so the site asked for `//books` and got a 404. `client/src/api.js` now removes a slash at the end of the address.
