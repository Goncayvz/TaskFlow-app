# ⚡ TaskFlow  
### Smart Productivity & Focus Management Dashboard

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)

Modern React tabanlı üretkenlik platformu.  
TaskFlow; görev yönetimi, odaklanma sistemi, Pomodoro zamanlayıcısı, üretkenlik analitiği ve kullanıcı motivasyon araçlarını tek bir modern dashboard deneyiminde birleştirir.

---

# 🚀 Features

## 📋 Task Management
- Create, edit and delete tasks
- Task completion tracking
- Dashboard-based task workflow
- Fast and responsive task interactions

---

## 🎯 Focus Mode & Pomodoro
- Pomodoro timer system
- Focus session tracking
- Ambient background sounds
- Productivity-focused workspace
- Custom audio support
- Direct MP3/AAC audio URLs play as hidden background audio when the timer starts
- YouTube links are not accepted as hidden audio sources

## 🌐 Languages
- Turkish and English interface
- Language preference is saved in localStorage

---

## 📊 Productivity Analytics
- Daily productivity statistics
- Task completion insights
- Recharts-based visual analytics
- Productivity tracking dashboard

---

## 🏆 Badge & Achievement System
- Achievement-based motivation system
- Badge progression tracking
- Gamified productivity experience

---

## ⚙️ User Experience
- Responsive mobile-first layout
- Persistent localStorage data
- Modern dark dashboard UI
- Toast notification system
- Smooth page navigation

---

# 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| State Management | Context API |
| Charts | Recharts |
| Testing | Vitest |
| Code Quality | ESLint |
| Data Persistence | localStorage |

---

# 🧠 Technical Highlights

### Component-Based Architecture
Reusable and scalable React component structure.

### Centralized State Management
Global application state managed with Context API.

### Testable Logic Structure
Helper functions separated into testable modules.

### Responsive Dashboard Experience
Optimized layout for desktop and mobile devices.

### Productivity-Oriented UX
Designed to support focus, organization and user motivation.

---

# 📂 Project Structure

```bash
taskflow/
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── layouts/
│   ├── pages/
│   ├── styles/
│   ├── utils/
│   └── services/
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

# ⚙️ Installation

## 1. Clone Repository

```bash
git clone https://github.com/Goncayvz/React-dashboard-app.git
cd taskflow
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Start Development Server

```bash
npm run dev
```

Application runs on:

```bash
http://localhost:5173
```

---

# 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest tests |

---

# 🧪 Testing

TaskFlow includes basic unit testing infrastructure.

## Tested Areas

- Badge logic helpers
- Notification helper utilities
- Focus Mode helper functions
- Context API logic

## Test Files

```bash
src/context/BadgeContext.test.tsx
src/context/LanguageContext.test.ts
src/context/NotificationContext.test.tsx
src/utils/focusHelpers.test.ts
```

---

# 🖥️ Main Screens

- Dashboard
- Tasks
- Focus Mode
- Analytics
- Profile
- Badges

---

# 🎨 UI / UX Design

TaskFlow follows a modern SaaS dashboard design philosophy.

## Design Goals

- Clean visual hierarchy
- Minimal dark interface
- Mobile responsive experience
- Productivity-focused interactions
- Smooth and modern user flow

---

# 🚀 Future Improvements

- Backend integration
- Cloud synchronization
- Authentication system
- Team collaboration features
- Real-time task updates
- User statistics export system

---

# 📸 Screenshots

# Dashboard
<img width="1600" height="710" alt="image" src="https://github.com/user-attachments/assets/bb6755e7-39cd-4f3e-896f-853403b35c26" />

# Tasks
<img width="1600" height="618" alt="image" src="https://github.com/user-attachments/assets/718546a2-614c-45e7-92e1-c6a14572ed33" />

# Focus Mode
<img width="723" height="671" alt="image" src="https://github.com/user-attachments/assets/1c2e24e8-7330-4038-8346-f7e8db71dc7f" />

# Analytics
<img width="1600" height="702" alt="image" src="https://github.com/user-attachments/assets/c138ed89-700d-4d9d-a143-67c6dde5fc91" />

# Badges 
<img width="1600" height="725" alt="image" src="https://github.com/user-attachments/assets/b63c6aae-c5e3-4b0a-b3bd-259f7dcd8f4a" />

# User profile Edit
<img width="1600" height="732" alt="image" src="https://github.com/user-attachments/assets/63ce79e8-7604-4f76-903e-a0f2ad308f1f" />



Recommended screenshots:

- Dashboard Overview
- Focus Mode
- Analytics Page
- Mobile Responsive View
- Task Management
- Badge System

---

# 📦 Project Status

Final project checks:

```bash
npm run build
npm run lint
npm test
```

Project is configured for production-ready builds.

---

# 🇹🇷 Türkçe Özet

TaskFlow, kullanıcıların günlük görevlerini organize etmesine, odak süresini yönetmesine ve üretkenlik alışkanlıklarını takip etmesine yardımcı olmak amacıyla geliştirilmiş modern React tabanlı bir üretkenlik ve görev yönetimi uygulamasıdır.

Uygulama içerisinde:

- görev oluşturma ve yönetimi,
- Pomodoro tabanlı odaklanma sistemi,
- ambient arka plan sesleri,
- üretkenlik analitikleri,
- rozet ve başarı sistemi,
- kullanıcı profil yönetimi
gibi birçok modern dashboard özelliği bulunmaktadır.

Proje geliştirilirken:

- component tabanlı React mimarisi,
- Context API ile state yönetimi,
- responsive UI geliştirme,
- test edilebilir helper yapıları,
- modern dashboard tasarım yaklaşımı,
- kullanıcı deneyimi odaklı arayüz geliştirme
gibi güncel frontend geliştirme pratikleri uygulanmıştır.

TaskFlow, modern frontend geliştirme süreçlerini ve gerçek dünya dashboard uygulama mimarisini göstermek amacıyla hazırlanmış kapsamlı bir portföy projesidir.
