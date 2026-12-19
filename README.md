# Darul Safar website

Public website for Darul Safar Travel & Trading (www.darulsafar.com). Built with Next.js and deployed on Vercel from the `main` branch.

## Run locally

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000. Copy `.env.example` to `.env.local` if you need the flight tracker.

## Where things are

- `lib/site.ts`: WhatsApp number, phone number and office address.
- `next.config.ts`: the `/map` short link (edit `OFFICE_MAP_URL`) and security headers.
- `app/`: pages and the flight-status API route.
- `components/`, `context/`: page content and translations (English, Amharic, Arabic, Afaan Oromoo).
