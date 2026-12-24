# Personal finance tracker (name not decided)

## Run on your Mac
1. Install Node.js 22 or newer, and open Docker.
2. `npm install`
3. If you have no `.env` yet: `cp .env.example .env`, then change the database password in both lines.
4. Add the login lines from `.env.example` to `.env`. Make the secret with `openssl rand -base64 32`.
5. `docker compose up -d`
6. `npx prisma migrate dev --name login` (creates or updates the tables)
7. `npx prisma generate`
8. `npm run dev`, then open http://localhost:3000/signup

The link that confirms your email is printed in the Terminal where `npm run dev` is running.

## Google sign-in
1. In https://console.cloud.google.com create a project and set up the consent screen.
2. Create an OAuth client of type "Web application".
3. Authorised redirect URI: `http://localhost:3000/api/auth/callback/google`
4. While the app is in testing mode, add your own email as a test user.
5. Put the client ID and secret in `.env`, then restart `npm run dev`.

## Before launch
Add a real email service (`src/lib/email.ts`). The live app refuses to send until you do.
