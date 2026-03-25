# 💸 SplitEase v4 — Frontend Only (localStorage + Clerk Auth)

No backend. No database. No server. Just deploy the frontend!

- ✅ Google / GitHub / Email login via Clerk
- ✅ Data stored in browser localStorage (per user account)
- ✅ Multi-payer expense splitting
- ✅ Deploy on Vercel in 5 minutes

---

## Folder Structure
```
expense-splitter-v4/
└── frontend/
    ├── src/
    │   ├── store/db.js         ← all data logic (localStorage)
    │   ├── components/
    │   ├── pages/
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env                    ← add your Clerk key here
    └── package.json
```

---

## STEP 1 — Clerk Setup
1. Go to https://clerk.com → sign up free
2. Create Application → name: SplitEase → enable Google + Email
3. Go to API Keys → copy Publishable Key (pk_test_xxxxx)
4. Open frontend/.env → paste it:
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx

## STEP 2 — Test locally
cd frontend
npm install
npm run dev
→ Open http://localhost:3000

## STEP 3 — Deploy on Vercel
1. Push to GitHub
2. Go to vercel.com → New Project → import repo
3. Root Directory: frontend
4. Add env var: VITE_CLERK_PUBLISHABLE_KEY = pk_test_xxxxx
5. Deploy!

## STEP 4 — Add your Vercel URL to Clerk
1. Clerk Dashboard → Domains → Add Domain → paste your Vercel URL
