<div align="center">

<h1>🌟 STARGIFT</h1>

<h3><em>Name a Star in the Universe</em></h3>

**A luxury, symbolic star naming platform — your one-of-a-kind gift from the cosmos.**

🚀 **[Experience Live Demo: stargift-registry.vercel.app](https://stargift-registry.vercel.app/)**

[![Next.js](https://img.shields.io/badge/Next.js_14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![PayOS](https://img.shields.io/badge/PayOS-000000?style=for-the-badge&logo=paypal&logoColor=white)](https://payos.vn/)
[![Three.js](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js)](https://threejs.org)

</div>

---

## ✨ About

STARGIFT is a premium digital experience that lets you **claim and name a real star** from the official Hipparcos astronomical catalog. After purchase, you receive:

- 🎨 **Luxury PDF Certificate** — beautifully designed, available in Gold, Purple, and Blue themes  
- 🌌 **3D Star Viewer** — an interactive WebGL plasma sphere rendered in real-time  
- 🎬 **Cinematic Unboxing** — a 4-phase warp-speed reveal sequence when you first open your star  
- 📋 **STARGIFT Registry** — your star's permanent record, shareable via QR code

> *Star naming is symbolic and not officially recognized by the International Astronomical Union (IAU).*

---

## 🚀 Key Features

| Feature | Details |
|---|---|
| **Interactive 3D Galaxy** | WebGL starfield with 118,218+ Hipparcos stars, mouse-reactive stardust trails, and deep-space cinematic lighting |
| **Cinematic Unboxing** | A seamless 4-phase reveal sequence: Deep Space Push-in → Constellation Materialization → 3D Plasma Star → Epic Name Reveal |
| **Plasma Star Sphere** | GLSL shader-based plasma surface with dynamic Bloom, breathing halos, and additive light rays |
| **Luxury PDF Certificates** | ReportLab-generated high-res PDFs in Gold, Royal Blue, and Purple themes using premium Google Fonts (Cinzel, Cormorant) |
| **Zodiac Navigator & View in Sky** | Interactive 3D constellation viewer featuring the 12 Zodiac signs. Shows all your owned stars simultaneously when viewing a constellation. |
| **Dynamic Pricing Matrix (V3)** | Pricing algorithm based on Star Magnitude (brightness), Constellation popularity, and Color rarity. |
| **Edit Star Name** | Post-purchase capability to edit custom star names with automatic PDF certificate regeneration in the background. |
| **AI Gift Concierge (V3)** | Google Gemini-powered quiz to recommend symbolic constellations, theme colors, and gift concepts based on user input. |
| **AI Celestial Letter (V3)** | Auto-generate poetic, personalized gift messages during checkout based on Occasion and Tone. |
| **Secure Payments** | PayOS VietQR Checkout + Webhook for automatic, seamless order fulfillment |
| **Auth via Supabase** | Email/Password + Google OAuth support |
| **QR Verification** | Each certificate includes a scannable QR code linking directly to the star's permanent registry record |
| **Ambient Audio** | Cinematic background score with browser-policy compliant toggle |

---

## 🧱 Tech Stack

```
Frontend                    Backend
─────────────────────────── ─────────────────────────────
Next.js 14 (App Router)     FastAPI (Python 3.12)
Tailwind CSS                SQLAlchemy + Asyncpg
React Three Fiber           Supabase (PostgreSQL + Auth)
@react-three/postprocessing Stripe SDK
Custom GLSL Shaders         ReportLab (PDF generation)
OGL (Galaxy renderer)       Resend (Email)
Lucide Icons                pg_cron (zero-cost background tasks)
```

---

## 💻 Local Development

### Prerequisites
- Node.js v18+
- Python 3.12+
- A Supabase project
- A PayOS account

### 1. Clone & Configure

```bash
git clone https://github.com/your-username/stargift.git
cd stargift
```

**Backend** — create `backend/.env`:
```env
DATABASE_URL="postgresql+asyncpg://user:password@host:port/db"
SUPABASE_JWT_SECRET="your_jwt_secret"
PAYOS_CLIENT_ID="your_client_id"
PAYOS_API_KEY="your_api_key"
PAYOS_CHECKSUM_KEY="your_checksum_key"
RESEND_API_KEY="re_..."
FRONTEND_URL="http://localhost:3000"
```

**Frontend** — create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Run Backend

```bash
cd backend
python -m venv venv-py312
venv-py312\Scripts\activate        # Windows
# source venv-py312/bin/activate   # macOS / Linux

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at: `http://127.0.0.1:8000`  
API docs: `http://127.0.0.1:8000/docs`

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`

### 4. Optional — Background Music

Place an ambient audio file at `frontend/public/audio/ambient.mp3`.  
The audio toggle button will appear in the bottom-right corner.

---

## 🌐 Deployment

### Frontend → Vercel

1. Connect your GitHub repo to [Vercel](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Add environment variables in Vercel dashboard
4. Deploy!

### Backend → Render

1. Connect your GitHub repo to [Render](https://render.com)
2. Create a **Web Service**, set **Root Directory** to `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add all environment variables

> After backend is live, update `NEXT_PUBLIC_API_URL` in Vercel to point to your Render URL.

---

## 📁 Project Structure

```
stargift/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # Orders, Stars, Certificates, Webhooks
│   │   ├── models/             # SQLAlchemy models
│   │   ├── services/           # PDF generator, business logic
│   │   └── main.py
│   ├── requirements.txt
│   └── render.yaml
└── frontend/
    └── src/
        ├── app/                # Next.js App Router pages
        │   ├── explore/        # Interactive star catalog
        │   ├── star/[id]/      # Star detail + 3D viewer
        │   ├── checkout/       # Payment flow
        │   ├── unboxing/[code] # Cinematic 4-phase reveal
        │   ├── certificate/    # Registry record view
        │   └── dashboard/      # User's star collection
        └── components/
            ├── Galaxy.tsx      # WebGL particle starfield
            ├── StarDetailSphere.tsx  # GLSL plasma star
            ├── BorderGlow.tsx  # Premium glow border
            ├── Logo.tsx        # Zodiac ring SVG logo
            └── AmbientAudio.tsx
```

---

## 👤 Author

**Nguyễn Đình Huy 202418918 MI1 HUST**  
Developed as a solo full-stack project — Zero-budget MVP with premium aesthetics.

---

<div align="center">
  <sub>⭐ Every star is unique. Every name is forever. ⭐</sub>
</div>
