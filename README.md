# Royal Med Texnika Shop

## Talablar

- Node.js 22.13 yoki undan yangi versiya (`node:sqlite` uchun)
- npm

## Ishga tushirish

1. `Royalmed-backend` papasida `.env.example` faylidan `.env` nusxa oling va admin login/parolini o‘zingiz belgilang:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Backend:

   ```powershell
   cd Royalmed-backend
   npm install
   npm run dev
   ```

   API `http://localhost:4000` manzilida ishga tushadi. SQLite bazasi `Royalmed-backend/data/royalmed.sqlite` ichida yaratiladi va boshlang‘ich mahsulotlar birinchi ishga tushishda yuklanadi.

3. Boshqa terminalda frontend:

   ```powershell
   cd RoyalMed-frontend
   npm install
   npm run dev
   ```

   Do‘kon `http://localhost:5173`, admin panel `http://localhost:5173/admin` manzilida ochiladi. Vite `/api` so‘rovlarini backendga yo‘naltiradi.

   ## Backend tuzilmasi

   ```text
   Royalmed-backend/
   ├── app.js
   ├── server.js
   ├── src/
   │   ├── config/       # SQLite sozlamasi va schema
   │   ├── controllers/  # HTTP handlerlar
   │   ├── middleware/  # Auth, CORS va xato handlerlari
   │   ├── models/      # DB qatorlarini API modeliga o‘girish
   │   ├── routes/      # Endpoint va controller bog‘lanishlari
   │   ├── services/    # Telegram va SSE xizmatlari
   │   └── utils/       # Validatsiya va ApiError
   └── test/
   ```

   `server.js` server va bazani ishga tushiradi, `app.js` middleware va controller/router qatlamlarini yig‘adi. Har bir endpoint tegishli `routes/` modulida, uning mantiqi esa `controllers/` ichida joylashgan.

## API imkoniyatlari

- Ommaviy katalog: `GET /api/products`, `GET /api/products/:id`
- Admin login/logout: `POST /api/auth/login`, `POST /api/auth/logout`
- Admin mahsulot CRUD: `POST`, `PUT`, `DELETE /api/products`
- Buyurtma: `POST /api/orders`; narx server bazasidan olinadi va ombor miqdori tranzaksiya ichida tekshirilib kamayadi.
- Admin buyurtmalar va holat: `GET /api/orders`, `PATCH /api/orders/:id/status`
- Admin statistikasi: `GET /api/admin/dashboard`
- Telegram guruhlar va xabar tarqatish: `/api/admin/telegram/groups`, `POST /api/admin/telegram/broadcast`
- Ombor o‘zgarishlari: `GET /api/events` orqali Server-Sent Events; mahsulot yoki zaxira o‘zgarganda ochiq do‘konlar katalogni yangilaydi.

Admin endpointlari 12 soatlik bearer token talab qiladi. Telegram xabari uchun `.env` faylida `TELEGRAM_BOT_TOKEN` va `TELEGRAM_ADMIN_CHAT_ID` belgilanadi. Guruhlarga tarqatish uchun guruh ID’lari admin API orqali kiritiladi.

Frontendni boshqa manzildan joylashtirganda `.env`da `FRONTEND_ORIGINS` qiymatini aniq origin’lar bilan yangilang va frontendni build qilishdan avval `VITE_API_URL`ni API manziliga o‘rnating. SQLite bitta server nusxasi uchun mos; ko‘p serverli deploy uchun PostgreSQL ishlatish kerak.

## Render deploy

Root’dagi `render.yaml` frontend build, Express static hosting, health check va doimiy SQLite diskini sozlaydi. GitHub’ga push qilgach Render’da **New → Blueprint** tanlab shu repoga ulang. Blueprint `ADMIN_PASSWORD`ni avtomatik yaratadi; admin parolini Render service Environment sahifasidan ko‘rish/yangilash mumkin. Telegram ishlatilsa, `TELEGRAM_BOT_TOKEN` va `TELEGRAM_ADMIN_CHAT_ID`ni Render Environment’ga maxfiy qiymat qilib qo‘shing.

Render persistent diskli `starter` service talab qilinadi. Repo’ga `.env`, SQLite baza, `node_modules` va `dist` yuklanmaydi.

## Tekshiruvlar

```powershell
cd Royalmed-backend
npm test

cd ..\RoyalMed-frontend
npm run build
npm run lint
```
