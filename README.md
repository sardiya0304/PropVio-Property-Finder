 <div align="center">

# Propvio — Frontend 🌐

**AI-Powered Real Estate Platform**

A modern React-based frontend for Propvio, an AI-powered real estate platform that helps users discover, explore, buy, rent, and sell properties with intelligent property insights and recommendations.

[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.java.com)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Propvio.vercel.app-2ea44f?style=for-the-badge&logo=vercel)](https://Propvio.vercel.app)

</div>

---

## ✨ Features

- **Property Browsing & Discovery** — Explore properties for buying and renting with interactive search, filters, and property listings.
- **Advanced Property Filtering** — Filter properties based on location, property type, price range, availability, and amenities.
- **Property Details** — View comprehensive property information, image galleries, specifications, and available amenities.
- **AI-Powered Price Estimation** — Get estimated property prices based on location, area, BHK configuration, and amenities using AI.
- **AI Property Recommendations** — Discover relevant properties through personalized recommendations based on user preferences and interactions.
- **Nearby Facilities Finder** — Explore nearby facilities and important locations around properties.
- **User Authentication** — Secure registration, login, and password recovery with JWT-based authentication.
- **Appointment Booking** — Schedule property viewings and manage appointment requests.
- **Admin Integration** — Connect with backend functionality for property moderation and platform management.
- **Responsive UI** — User-friendly interface optimized for desktop, tablet, and mobile devices.
- **SEO Optimization** — Structured data, sitemap, robots.txt, and page-specific metadata.
- **Smooth Animations** — Interactive page transitions and animations powered by Framer Motion.

---

## 💻 Tech Stack

| Category | Technology |
|---|---|
| **Frontend Framework** | React 18.3 |
| **Language** | TypeScript |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS v4 + PostCSS |
| **State Management** | React Context API |
| **Routing** | React Router v7 |
| **HTTP Client** | Axios |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Backend Integration** | Spring Boot REST APIs |
| **Authentication** | JWT Authentication |

---

## 🤖 AI Integration

Propvio integrates AI-powered functionality through its Spring Boot backend.

- **AI Property Price Estimation:** Estimates property prices using location, locality, area, BHK configuration, and amenities.
- **Intelligent Property Recommendations:** Provides relevant property suggestions based on user interactions and property information.
- **Market Insights:** Generates property insights and estimated price ranges using OpenAI GPT-4o-mini through Spring AI.

The frontend communicates with backend REST APIs to access these AI-powered features.

---

## 🚀 Quick Start

### 1. Installation & Setup

```bash
cd frontend
npm install
```

Create the environment configuration file:

```bash
cp .env.example .env.local
```

### 2. Configure Environment Variables

Create or edit `frontend/.env.local`:

```env
# Backend Spring Boot API URL
VITE_API_BASE_URL=http://localhost:8080

# Optional: Enable AI Property Hub locally
VITE_ENABLE_AI_HUB=true
```

**Note:** Keep environment variables consistent with your backend deployment configuration. Do not expose private API keys or backend secrets in frontend environment variables.

### 3. Run Development Server

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 🗺️ Page Routing

| Page | Route | Description |
|---|---|---|
| Home | `/` | Homepage with featured properties and platform information |
| Properties | `/properties` | Browse and filter available properties |
| Property Details | `/properties/:id` | Detailed property information and appointment booking |
| AI Property Hub | `/ai-hub` | AI-powered property search and insights |
| About | `/about` | Platform and team information |
| Contact | `/contact` | Contact form and user inquiries |
| Sign In | `/signin` | User authentication |
| Sign Up | `/signup` | New user registration |
| Forgot Password | `/forgot-password` | Password recovery |

---

## 📂 Project Structure

```text
frontend/
└── src/
    ├── components/
    │   ├── ai-hub/           # AI Property Hub components
    │   ├── common/           # Navbar, Footer, SEO, PageTransition
    │   ├── home/             # Homepage sections
    │   ├── properties/       # Property cards, filters, catalog
    │   ├── property-details/ # Property gallery and booking
    │   ├── about/            # About page components
    │   └── contact/          # Contact interface
    │
    ├── contexts/             # Global React Context
    ├── hooks/                # Custom React hooks
    ├── pages/                # Application pages
    ├── services/              # API integration using Axios
    └── styles/                # Global CSS and Tailwind styles
```

---

## 📜 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Generate the production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint checks |

---

## 🌐 Deployment

**Production Deployment using Vercel**

1. Push the latest changes to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Set the root directory to `frontend`.
4. Configure `VITE_API_BASE_URL` with your deployed Spring Boot backend URL.
5. Configure other required frontend environment variables.
6. Deploy the application.

**Live Application:** https://Propvio.vercel.app

---

## 🔗 Associated Applications

- [Backend README](../backend/README.md)
- [Admin Panel README](../admin/README.md)
- [Main Project README](../README.md)

---

<div align="center">

**Propvio — Find Your Perfect Property with AI Precision**

Developed by **Ankush Sardiya**

</div>v
