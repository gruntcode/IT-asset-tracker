# 🖥️ IT Asset Tracker

> **A powerful, mobile-optimized web application for IT asset management**

![IT Asset Tracker](asset_management_github_readme.png)

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

---

## 🚀 What is IT Asset Tracker?

IT Asset Tracker is a **web-based application optimized for mobile devices** that helps IT teams manage their hardware inventory efficiently. Whether you're tracking laptops, monitors, phones, or network equipment — this app makes it easy to add, find, and update assets on the go.

**Built for the field.** Open it on your iPhone or Android, scan a QR code, and instantly see all the details about any asset. No app store download required — it's a progressive web app that works right in your browser.

---

## ✨ Features

### 📱 Mobile-First Experience
- **Responsive design** optimized for iPhone and mobile devices
- **Touch-friendly interface** with large buttons and easy navigation
- **Works offline-ready** — access recently viewed assets anytime

### 📸 Camera Integration
- **Capture photos** directly from your device camera
- **Multiple images per asset** — document from every angle
- **Image gallery** with fullscreen viewer and swipe navigation

### 🔍 QR Code System
- **Auto-scanning** — just point your camera and go
- **Generate printable QR codes** for each asset
- **Instant lookup** — scan and view asset details in seconds

### 👥 Role-Based Access Control
- **Admin role** — full access to create, edit, and delete assets and users
- **Technician role** — view and update asset status in the field

### 🎨 Retro Dark Theme
- **Eye-friendly dark mode** perfect for warehouse and server room environments
- **Custom "Bangers" font** for a unique, memorable UI
- **Neon accent colors** that pop on any screen

---

## 📸 Screenshots

<p align="center">
  <img src="screenshot-1.png" width="250" alt="Dashboard">
  <img src="screenshot-2.png" width="250" alt="Assets List">
  <img src="screenshot-3.png" width="250" alt="Asset Detail">
</p>

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS 4, Custom CSS Variables |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | Supabase Auth |
| **Storage** | Supabase Storage |
| **QR Codes** | html5-qrcode, qrcode.react |
| **Camera** | react-webcam |
| **Icons** | Lucide React |
| **Routing** | React Router 7 |

---

## 📦 Getting Started

### Prerequisites

- **Node.js** 18+ installed
- **npm** or **yarn** package manager
- A free **Supabase** account

### 1. Clone the Repository

```bash
git clone https://github.com/gruntcode/IT-asset-tracker.git
cd IT-asset-tracker
npm install
```

### 2. Set Up Supabase (Free Tier Available!)

Supabase provides the database, authentication, and file storage for this app. Here's how to set it up:

#### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up for a free account
2. Click **"New Project"** and give it a name (e.g., "IT Asset Tracker")
3. Set a secure database password (save this somewhere safe!)
4. Choose a region close to you
5. Wait for the project to be created (~2 minutes)

#### Step 2: Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Open the `supabase-schema.sql` file from this project
4. Copy the entire contents and paste it into the SQL Editor
5. Click **"Run"** to create all tables, policies, and storage buckets

#### Step 3: Enable the Auth Trigger (Important!)

After running the schema, run this additional SQL to enable automatic profile creation:

```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

#### Step 4: Get Your API Keys

1. Go to **Settings** > **API** in your Supabase dashboard
2. Copy the **Project URL** (looks like `https://xxxxx.supabase.co`)
3. Copy the **anon/public** key (starts with `eyJ...`)

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ **Never commit your `.env` file!** It's already in `.gitignore`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Access from Mobile (Same Network)

To test on your iPhone or Android device:

1. Find your computer's local IP address
2. Open `https://YOUR_IP:5173` on your mobile browser
3. Accept the self-signed certificate warning
4. The camera features require HTTPS, which is enabled by default

---

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full access: manage users, edit/delete any asset, access all features |
| **Technician** | View assets, add new assets, edit assets, scan QR codes |

The first user you register can be set as an Admin. Additional users default to Technician role.

---

## 📱 App Pages

| Page | Description |
|------|-------------|
| `/login` | User authentication |
| `/register` | New user registration (select Admin or Technician) |
| `/dashboard` | Overview with stats, charts, and recent assets |
| `/assets` | Full inventory list with search and category filters |
| `/assets/:id` | Asset detail view with images, QR code, and edit options |
| `/add-asset` | Add new asset with camera capture |
| `/scan` | QR code scanner with auto-detect and instant lookup |
| `/users` | User management (Admin only) |

---

## 🔧 Available Scripts

```bash
npm run dev      # Start development server with HTTPS
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## 🚀 Deployment

Build the app for production:

```bash
npm run build
```

The `dist` folder can be deployed to any static hosting service:
- **Vercel** (recommended)
- **Netlify**
- **GitHub Pages**
- **Cloudflare Pages**

> **Note:** Make sure to set your environment variables in your hosting provider's dashboard.

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) for the amazing backend-as-a-service
- [Tailwind CSS](https://tailwindcss.com) for the utility-first CSS framework
- [Lucide](https://lucide.dev) for the beautiful icons
- [Google Fonts](https://fonts.google.com/specimen/Bangers) for the Bangers font

---

<p align="center">
  Made with 🧠 by <a href="https://github.com/gruntcode">gruntcode</a>
</p>
