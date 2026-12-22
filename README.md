# Personal finance tracker (name not decided)

## Run on your Mac
1. Install Node.js 22 or newer, and open Docker.
2. `npm install`
3. `cp .env.example .env`, then change the password in both lines.
4. `docker compose up -d`
5. `npx prisma migrate dev --name init` (creates the tables)
6. `npx prisma generate`
7. `npm run dev`, then open http://localhost:3000
