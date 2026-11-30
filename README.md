# SAHAAY

SAHAAY is an AI-powered, voice-first elderly care companion built with React, Vite, JavaScript, and CSS.

## Prerequisites

- Node.js (v18 or later recommended)
- npm

## Installation

```bash
npm install
```

## Running the Development Server

```bash
npm run dev
```

The application runs on **http://localhost:3000** by default.

## Available Scripts

- `npm run dev` — Start the Vite development server on port 3000
- `npm run build` — Build the production bundle
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run the linter (`oxlint`)

## Project Structure

```text
src/
├── components/   # Reusable UI components (e.g., BottomNav)
├── layouts/      # Shared page layouts (AppLayout)
├── pages/        # Route-level page components (Home, Medicines, Appointments, Settings)
├── routes/       # React Router configuration
├── styles/       # Global styles and CSS variables
├── App.jsx       # Root application component
└── main.jsx      # Application entry point
```
