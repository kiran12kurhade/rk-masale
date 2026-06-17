# ⭐ सुप्रसिद्ध RK मसाले ⭐ - E-Commerce Platform

A production-ready, single-vendor spice e-commerce application built for RK Masale (Jaysingpur, Kolhapur) featuring weight-based variant pricing, secure in-app Razorpay Checkout, automatic styled HTML email invoicing, and a JWT-protected Admin Dashboard for catalog CRUD and order tracking.

---

## 🚀 Tech Stack
- **Frontend:** Vite + React + TypeScript + Vanilla CSS (Glassmorphism design, Outfit & Inter fonts, custom micro-animations).
- **Backend:** Node.js + Express (ES Modules) + MongoDB (Mongoose ODM).
- **Hosting Target:** Vercel (Frontend) and Render (Backend).

---

## 📁 Repository Structure
```
RK Masale/
├── Photos/             (Product source images)
├── backend/
│   ├── models/        (Mongoose schemas: Product, Order, Admin)
│   ├── routes/         (API routes: products, payments, auth, orders)
│   ├── middleware/     (verifyAdminToken)
│   ├── utils/          (sendEmail.js - SMTP Nodemailer utility)
│   ├── scripts/        (seed.js - Catalog seeder script)
│   ├── server.js       (Express server configuration)
│   └── package.json
├── frontend/
│   ├── public/         (Statically served images)
│   ├── src/
│   │   ├── components/ (Storefront Header, Hero, ProductCard, CartDrawer, CheckoutModal, AdminLogin, AdminOrders, AdminProducts)
│   │   ├── context/    (CartContext.tsx - localStorage synchronized state)
│   │   ├── App.tsx     (Page router & Main layout)
│   │   ├── main.tsx
│   │   └── index.css   (Premium glassmorphic CSS styling system)
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── vercel.json     (Vercel SPA routing rules)
│   └── package.json
├── render.yaml         (Render infrastructure blueprint config)
└── README.md
```

---

## 🛠️ Local Installation & Development

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **Git** installed on your system.

### 2. Seeding the Database
Populate your MongoDB Atlas database with the initial catalog of 8 spices and the Admin user (`kiran12kurhade@gmail.com` | Password: `rkadmin123`):
```bash
cd backend
npm run seed
```

### 3. Launching the Backend Server
Start the Express server on `http://localhost:5000`:
```bash
cd backend
npm run start
# Or for live hot-reload development:
npm run dev
```

### 4. Launching the Frontend Development Server
Start the Vite + React dev server on `http://localhost:5173`:
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Environment Variables (.env)

The `.env` configuration files have already been initialized locally. Refer to the structure below for cloud deployments:

### Backend Environment Secrets (`backend/.env`)
| Key | Example Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port the server listens on |
| `MONGO_URI` | `mongodb+srv://...` | MongoDB Atlas Cluster URI |
| `JWT_SECRET` | `rk_masale_secret_...` | Key used to sign Admin session tokens |
| `RAZORPAY_KEY_ID` | `rzp_test_...` | Razorpay API Key ID (Test or Live) |
| `RAZORPAY_KEY_SECRET` | `mItTyW...` | Razorpay API Key Secret |
| `SMTP_USER` | `kiran12kurhade@gmail.com` | Sender Gmail address |
| `SMTP_PASS` | `qdgbhf...` | Google App Password (16-char code) |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS client origin |

### Frontend Environment Variables (`frontend/.env`)
| Key | Example Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5000` | Address of the Backend API |
| `VITE_RAZORPAY_KEY_ID` | `rzp_test_...` | Razorpay public Key ID |

---

## ☁️ Deployment Strategy

We utilize a multi-branch Git strategy so both platforms can read configurations directly from the root of their respective branch:

### 1. Link Remote GitHub Repository
```bash
git remote add origin https://github.com/kiran12kurhade/rk-masale.git
git push -u origin main
```

### 2. Push Backend Subdirectory to `backend` Branch
```bash
git subtree push --prefix=backend origin backend
```
- **Render Setup:** Create a new Web Service, select the `backend` branch. Render will automatically detect `package.json` at the root. Set start command to `node server.js` and enter all variables.

### 3. Push Frontend Subdirectory to `frontend` Branch
```bash
git subtree push --prefix=frontend origin frontend
```
- **Vercel Setup:** Create a new project, select the `frontend` branch. Vercel will build it directly. Add environment variables (`VITE_API_URL` pointing to your deployed Render URL).

---

## 📞 Business Support & Contacts
- **Brand Slogans:** 
  - *"RK – अस्सल कोल्हापुरी चव"* (Authentic Kolhapuri Taste)
  - *"एकदा वापरा… कायम RK च मागा!"* (Use once, ask for RK forever)
- **WhatsApp Support Link:** `https://wa.me/919763354823`
- **Email:** `kiran12kurhade@gmail.com`
