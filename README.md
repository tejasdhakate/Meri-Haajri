# Meri Haajri — Daily Wage & OT Diary

> **Developed by UNEBITS**

**Meri Haajri** is a minimalist, high-craft Android & web app built specifically for **daily wage workers** to track their own attendance (*haajri*), overtime (*OT*), daily wage (*roji*), advances (*kharchi*), and monthly earnings — with **PDF statement exports** and **Firebase cloud sync**.

---

## Key Features

- **Personal Attendance Calendar**
  - One-tap daily marking: **Full Day (`100%`)**, **Half Day (`50%`)**, or **Chhutti (`₹0`)**.
  - Color-coded interactive monthly calendar with OT badges (`+2h`, `+3h`, etc.).
  - Tap any date to edit attendance, overtime hours, custom daily roji override, or work notes.
- **Overtime (OT) Tracking**
  - Adjust OT hours in `0.5h` steps or quick presets (`+1h`, `+2h`, `+3h`, `+4h`, `+6h`).
  - Supports **Hourly Rate Multiplier** (`1×`, `1.5×`, `2×`) or **Fixed ₹ Amount**.
- **Editable Daily Roji**
  - Update your daily wage anytime with live hourly & 26-day monthly estimates.
  - Choose whether the new rate applies **from today onward** or across the **full current month**, with wage history tracking.
- **Mera Hisaab (Monthly Summary & Calculator)**
  - Clean receipt-style breakdown: `Base Kamai + OT − Advance/Kharchi = Baki Milega`.
  - Log and delete **Advances / Kharchi**.
  - Built-in **Quick Roji Calculator** to estimate future earnings.
  - One-tap **WhatsApp Summary Copy**.
- **PDF Statement Export with Period Filters**
  - Download & share clean PDF statements with period filters:
    - **1 Month** · **3 Months** · **6 Months** · **12 Months** · **All Year** · **Custom Date Range**
  - Uses native Android Share Sheet via Capacitor Filesystem & Share.
- **Authentication & Cloud Sync**
  - **Firebase Auth** (Login / Sign Up using Mobile Number or Email + Password).
  - **Firestore Cloud Sync** (`meri_haajri_users/{uid}`) with offline `localStorage` fallback.
  - Secure account metadata (`uid`, `name`, `identifier`, `role`, `createdAt`, `lastLoginAt`).
- **Design & Craft**
  - Animated Splash Screen with custom **3D brushed-gold calendar logo** and **DEVELOPED BY UNEBITS** credit.
  - Obsidian Dark & Luxury Light theme toggle.
  - Bento Grid layout, floating glassmorphic bottom dock, `Plus Jakarta Sans` + `tabular-nums`, and fluid Framer Motion spring animations.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Mobile:** Capacitor (Android) with `@capacitor/filesystem` & `@capacitor/share`
- **Backend / Auth:** Firebase Authentication & Cloud Firestore
- **PDF Engine:** `jsPDF` + `jspdf-autotable`

---

## Local Setup

> **Note:** Firebase credentials (`google-services.json` and `.env.local`) are intentionally excluded via `.gitignore`.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
3. Place your Android `google-services.json` inside `android/app/`.
4. Run locally:
   ```bash
   npm run dev
   ```
5. Build & sync Android:
   ```bash
   npm run build
   npx cap sync android
   ```

---

## Security Highlights

- `android:allowBackup="false"` to prevent local data extraction via device backup.
- Strict Firebase Auth (no plaintext passwords stored locally or in Firestore).
- Local session & cached data wiped automatically on Sign Out.
- Cloud-sync `cloudReady` guard prevents blank local state from overwriting existing Firestore data.
- `androidScheme: "https"` and `allowMixedContent: false`.

---

## Credits

**Developed by [UNEBITS](https://github.com/tejasdhakate)**  
Package ID: `com.merihaajri.worker`
