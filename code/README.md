# Decision Tracker

Record important decisions, compare options with pros, cons and weighted criteria, save your final choice, and review how it turned out.

| Part | Folder | Address |
|---|---|---|
| API | `backend/` | `http://localhost:3001` |
| Web app | `frontend/` | `http://localhost:5173` |

## Run both

You need Node.js 20 or later and two terminals. Start both commands from this folder.

Terminal 1, the API:

```bash
cd backend
npm install
npm run setup
npm run dev
```

Terminal 2, the web app:

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Check that they connect

1. Register an account. You should be signed in and see an empty decision list.
2. Create a decision. It should open and appear in the list.
3. Sign out, then sign in again. The decision should still be there.

If the app says it cannot reach the server, or registering fails with a server error, check that terminal 1 is running. If changes are refused, check that the browser address is `localhost`, not `127.0.0.1`.

More detail is in `backend/README.md` and `frontend/README.md`.
