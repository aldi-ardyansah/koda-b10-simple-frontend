# koda-b10-simple-frontend

React + Vite + Tailwind CSS frontend for `koda-b10-backend`.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

The frontend calls `http://localhost:9000` by default. Create `.env` from `.env.example` if the backend URL differs.

After login, the UI sends `Authorization: hello` for protected `/users` CRUD endpoints. This is a learning-only fixed header, not secure production authentication.
