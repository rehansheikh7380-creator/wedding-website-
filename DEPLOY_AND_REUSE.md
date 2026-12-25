# Vivaah Studio — Reusable Master Guide (Mobile + GitHub + Vercel)

This codebase is now configured as a **reusable, mobile-friendly, zero-gate master product** that opens in **one click** when deployed via GitHub and Vercel — no login prompt, no Vercel access wall, and no database setup required.

---

## 1. Reuse for Multiple Weddings (Edit One File)

All templates, pricing plans, and wedding websites live in:

```
src/config/wedding.master.json
```

To create a new wedding website:
1. Open `src/config/wedding.master.json`.
2. Copy one of the objects inside `"weddings"` and paste it as a new entry (or edit the existing one).
3. Change:
   - `"slug"` (URL becomes `/invite/<slug>`)
   - `"brideName"`, `"groomName"`, `"brideParents"`, `"groomParents"`
   - `"weddingDate"`, `"venueName"`, `"venueAddress"`, `"venueCity"`, `"googleMapsUrl"`
   - `"events"`, `"media"`, `"musicUrl"`, `"template"` (`"royal-lavender"`, `"elegant-sage"`, or `"luxury-peach"`)
4. Commit & push to GitHub — Vercel automatically rebuilds and publishes the new wedding!

> **Tip:** All public images placed in `public/images/` are committed to Git and automatically work on Vercel. Avoid relying on `public/uploads/` for Vercel production because it is gitignored.

---

## 2. Mobile Phone Access

This site is responsive and mobile-optimized (`viewport-fit=cover`, safe-area padding for notched phones, touch-friendly RSVP & lightbox buttons, zero horizontal overflow).

### Open on your phone while developing locally
Both `npm run dev` and `npm start` now bind to `0.0.0.0` on port **4000**.
1. Connect your phone to the **same Wi-Fi** as your computer.
2. Open `http://<YOUR_COMPUTER_IP>:4000` (or `http://<YOUR_COMPUTER_IP>:4000/invite/mira-and-ishaan`) on your phone's browser.

---

## 3. Deploy to GitHub & Vercel (One-Click Public Opening — No Access Prompt)

1. Push this project to a GitHub repository.
2. Import the repository into [Vercel](https://vercel.com/new) and click **Deploy**.
   - **No `DATABASE_URL` required!** When no database is configured, the app automatically serves `src/config/wedding.master.json` so `/`, `/invite/mira-and-ishaan`, `/invite/ananya-and-aarav`, and `/invite/kavya-and-rohan` load immediately with zero errors.
3. **Important — Turn off Vercel's Login Wall (Deployment Protection):**
   Vercel sometimes enables "Vercel Authentication" on preview URLs, which asks visitors to sign in to Vercel. To ensure **anyone can open the website with one click**:
   - Open your project in **Vercel Dashboard** → **Settings** → **Deployment Protection**.
   - Set **Vercel Authentication** to **Disabled** (or allow public access for Production & Preview).
   - Click **Save**.
4. Share your Production URL (e.g. `https://your-wedding.vercel.app` or `https://your-wedding.vercel.app/invite/mira-and-ishaan`) on WhatsApp — guests can open it in one tap on any phone with no login required!

---

## 4. Available Ports

- **Port 4000** (`npm run dev` / `npm start`) — Mobile & Wi-Fi accessible (`http://localhost:4000`).
- **Port 3000** (`npm run dev:3000`) — Classic local port if needed.
