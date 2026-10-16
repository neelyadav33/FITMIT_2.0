FITMIT 2.0 — Final project package

FIT MART
- Page: Frontend/pages/health-shop.html
- Styles: Frontend/css/health-shop.css
- Logic: Frontend/js/health-shop.js
- Backend model: backend/models/ShopOrder.js
- Backend routes: backend/routes/orders.js
- Backend mounted at POST /api/orders and GET /api/orders/mine

PRODUCT IMAGES
Add your own images to Frontend/assets/products/ using these filenames:
- whey-protein.png
- peanut-butter.png
- creatine.png
- mass-gainer.png
- rolled-oats.png
- mixed-seeds.png

UPI QR
Add your own QR image at Frontend/assets/fitmit-upi-qr.png. Until you add it, the shop shows a placeholder. Do not use a fake QR.

PAYMENTS AND ORDERS
This is a demo order flow, not a payment gateway. Cash on delivery is saved as COD due. UPI orders with a reference are saved as pending manual verification; the app does not confirm whether payment really happened. Orders are stored in MongoDB against the signed-in user's account.

RUN
1. Open a terminal in backend.
2. Run npm install if dependencies are not installed.
3. Create backend/.env using backend/.env.example. Fill in your own MongoDB connection string and a random JWT secret (at least 32 characters). Do not share .env publicly.
4. Run npm.cmd start in PowerShell if npm.ps1 execution policy blocks npm.
5. Start Frontend with VS Code Live Server, using the existing project URL/port (usually http://localhost:5500).
6. Open Frontend/pages/health-shop.html to test Fit Mart.

The frontend API base uses http://localhost:3000/api to match the existing FITMIT frontend. Ensure backend/.env sets PORT=3000 for local development, or change the frontend API base URLs consistently if you use another port.

Mobile bottom navigation uses exactly five shortcuts: Home, Health, Scan Food, Exercise, Profile. Other features including Fit Mart and About remain accessible through the dashboard's desktop sidebar and dashboard feature cards.
