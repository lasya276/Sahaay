# SAHAAY – Your Caring Companion

**A voice-first daily living companion designed for senior citizens.**

SAHAAY is a healthcare and emotional well-being companion that helps elderly people manage their daily routines, stay emotionally connected, and feel safer while living independently.

Our mission is to make everyday care simpler, more accessible, and more human.

---

## The Problem

Many senior citizens, especially those living alone or whose children live in different cities, face challenges such as:

- Forgetting daily medicines and doctor appointments.
- Feeling lonely and lacking regular companionship.
- Difficulty using complicated digital applications.
- Family members being unable to regularly check on their well-being.

## Our Solution

SAHAAY brings daily healthcare management, emotional companionship, and family care together in one simple application.

With a voice-first interface, friendly virtual companions, and easy navigation, SAHAAY helps seniors manage everyday activities with greater independence.

---
## Live Demo

**Click** https://sahaay-lemon.vercel.app/appointments

---
## Key Features

### 1. Daily Care 💊
- Add medicine reminders using voice or manual input.
- Confirm medicine details before saving.
- Track medicines as upcoming, taken, or missed.
- Add and manage doctor appointments.
- View upcoming reminders on the home screen.

### 2. Emotional Companionship ❤️
- Friendly virtual companions: Dada and Dadi.
- Simple conversations in English, Hindi, and Telugu.
- Voice input and speech output when supported by the browser.
- Local JavaScript conversation engine for everyday companionship.

### 3. Family Care 👨‍👩‍👧
- Separate Guardian Dashboard demonstration.
- Overview of sample medicine and appointment information.
- Sample daily check-in status.
- Simulated SOS alert monitoring.

**Note:** The Guardian Dashboard currently uses demonstration data. It is not connected to real users or devices.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend framework |
| JavaScript | Application logic |
| Vite | Build tool |
| CSS | UI styling |
| React Router | Navigation |
| LocalStorage | Local data persistence |
| Web Speech API | Voice recognition |
| SpeechSynthesis API | Text-to-speech |
| Docker | Containerization |
| Nginx | Production web server |

---

## Offline-First Architecture & Dependencies

SAHAAY is designed with an offline-first core.

- Medicine and appointment workflows use local JavaScript logic.
- Emotional companionship uses a local rule-based conversation engine, not a generative AI model.
- User preferences and records are stored in browser LocalStorage.
- No external AI API, API key, or backend is required for the core application.
- Voice recognition and speech output depend on browser support and available speech services.
- Text interaction remains available when voice features are unavailable.

### Current Limitations
- Data is stored locally in the browser and does not automatically sync across devices.
- Reminders work most reliably while the application is open.
- Browser-closed reminders are not guaranteed.
- Guardian Dashboard information and SOS alerts are simulated for demonstration.

---

## Getting Started

### Prerequisites
- Node.js 22 or compatible version
- npm
- Docker Desktop (optional)

### Run Locally

Clone the repository:

```bash
git clone https://github.com/lasya276/Sahaay.git
cd Sahaay
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in your terminal.

### Run with Docker

Build and start the application:

```bash
docker compose up --build -d
```

Open the application:

**http://localhost:8080**

Stop the container:

```bash
docker compose down
```

---

## Project Structure

```text
sahaay/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── layouts/
│   ├── pages/
│   ├── routes/
│   ├── styles/
│   └── utils/
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
└── README.md
```

---

## Our Vision

We believe growing older should never mean losing independence, connection, or dignity.

SAHAAY aims to make everyday healthcare simpler, companionship more accessible, and family care more reassuring.

**SAHAAY – Care, Connection, and Companionship.**

---

## Project Information

**GitHub Repository:** https://github.com/lasya276/Sahaay

**Built for:** Hackathon – Round 2

