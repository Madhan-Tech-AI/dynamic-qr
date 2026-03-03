# QRForge — Dynamic QR Code Platform

A production-ready Dynamic QR Code SaaS application built with **React + TypeScript**, **Supabase (PostgreSQL)**, and a **Python Flask** QR generation service.

## 🔑 Core Concept

QR codes encode a **short redirect URL** (`/r/{shortCode}`) — NOT the final destination.  
When you update the target URL in the database, the **QR image never changes**.

```
QR Scan → /r/{shortCode} → Supabase lookup → Redirect to target_url
```

---

## 🚀 Setup & Run

### 1. Run Supabase Schema

Open your [Supabase SQL Editor](https://supabase.com/dashboard) and run:

```sql
-- File: supabase/schema.sql
```

Copy-paste the contents of `supabase/schema.sql` and execute it.

### 2. Configure Environment

The `.env` file is already pre-filled with your Supabase credentials.  
Update `VITE_APP_BASE_URL` when deploying to production:

```env
VITE_SUPABASE_URL=https://bbnknafofahejivavkvu.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_dv4fVQmTg1Lm5bDR23U_bA_w_fcXGR4
VITE_QR_SERVICE_URL=http://localhost:5001
VITE_APP_BASE_URL=http://localhost:5173
```

### 3. Start Python QR Service

```bash
cd qr-service
pip install -r requirements.txt
python app.py
# → Running at http://localhost:5001
```

### 4. Start React Frontend

```bash
npm install   # if not done already
npm run dev
# → Running at http://localhost:5173
```

---

## 📁 Project Structure

```
qr/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── Toast.tsx          # Notification hook + UI
│   │   ├── QRPreview.tsx      # QR image display + download
│   │   ├── CustomizationPanel.tsx
│   │   └── ResultCard.tsx     # Post-create result
│   ├── lib/
│   │   ├── supabase.ts        # Supabase client
│   │   ├── api.ts             # create / update / fetch QR
│   │   ├── qrService.ts       # Python Flask API client
│   │   └── utils.ts           # Token gen, URL validation
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── CreatePage.tsx     # 3-step QR creation
│   │   ├── EditPage.tsx       # Update destination URL
│   │   ├── RedirectPage.tsx   # /r/:shortCode handler
│   │   └── NotFoundPage.tsx
│   ├── App.tsx
│   └── main.tsx
├── qr-service/
│   ├── app.py                 # Flask QR generation API
│   └── requirements.txt
├── supabase/
│   └── schema.sql
├── .env                       # Pre-filled credentials
└── .env.example
```

---

## 🔁 API Reference

### Python Flask QR Service (port 5001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/generate` | Generate QR PNG (base64) |
| POST | `/generate/svg` | Generate QR SVG |
| POST | `/download/png` | Download high-res PNG |

### Supabase (via JS SDK)

| Action | Method | Description |
|--------|--------|-------------|
| Create QR | `createQR(params)` in `api.ts` | Insert new record |
| Get by code | `getQRByShortCode(code)` | Fetch record |
| Update URL | `updateQR(params)` | Token-validated update |
| Scan count | `incrementScanCount(code)` | Via RPC |

---

## 🔐 Security

- **No authentication required** — secured via `edit_token`
- Edit tokens are **48-character hex**, generated with `crypto.getRandomValues`
- URLs are validated against `http://` / `https://` before saving
- Open redirect prevention: only absolute HTTP(S) URLs allowed
- Supabase RLS policies allow public read/insert/update, token validated at app layer

---

## 📊 Database Schema

```sql
qr_codes (
  id          UUID PRIMARY KEY,
  short_code  VARCHAR(12) UNIQUE,
  target_url  TEXT,
  edit_token  VARCHAR(64),
  scan_count  INTEGER DEFAULT 0,
  label       TEXT,
  created_at  TIMESTAMPTZ,
  updated_at  TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ NULL
)
```

---

## 🌐 Deployment

### Frontend → Vercel

```bash
npm run build
# Deploy dist/ to Vercel
# Set VITE_APP_BASE_URL=https://yourdomain.com
```

### Python QR Service → Railway / Render

```bash
# Railway: connect GitHub, set start command:
python qr-service/app.py

# Update VITE_QR_SERVICE_URL in Vercel env vars to point to deployed service
```

### Production .env updates

```env
VITE_APP_BASE_URL=https://yourdomain.com
VITE_QR_SERVICE_URL=https://your-qr-service.up.railway.app
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| Database | Supabase (PostgreSQL) |
| QR Generation | Python + Flask + qrcode[pil] |
| Icons | Lucide React |
