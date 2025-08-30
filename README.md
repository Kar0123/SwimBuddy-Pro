# SwimBuddy Pro

Professional Swimming Performance Analytics Platform

## 🏊‍♀️ Overview

SwimBuddy Pro is a React-based desktop application built with Electron that provides comprehensive swimming performance analytics. It features beautiful charts, performance tracking, and detailed swimming statistics.

## 🚀 Quick Start

### Development
```bash
cd frontend
npm install
npm run dev
```

### Desktop App
```bash
cd frontend
npm run build
npm run electron
```

## 📁 Project Structure

```
SwimBuddy Pro/
├── frontend/           # React + Vite + Electron app
│   ├── src/
│   │   ├── components/ # React components
│   │   └── ...
│   ├── public/         # Static assets including swimming data
│   ├── main.js         # Electron main process
│   └── package.json
├── backend/            # Python API (optional)
└── README.md
```

## 🛠️ Technologies

- **Frontend**: React + TypeScript + Vite
- **UI**: Chakra UI + Framer Motion
- **Charts**: Chart.js + React Chart.js 2
- **Desktop**: Electron
- **Backend**: Python FastAPI (optional)

## 📊 Features

- Real-time swimming performance analytics
- Interactive charts and visualizations
- Personal best tracking
- Race history and trends
- Beautiful responsive design
- Desktop app with native menu

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run electron` - Run desktop app
- `npm run electron-dev` - Run in development mode
- `npm run dist` - Build desktop app for distribution

## 📝 Notes

- Swimming data is stored in `public/swimming-data.json`
- The app works offline with local data
- Desktop app includes native menus and shortcuts
