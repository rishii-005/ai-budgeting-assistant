# AI Budgeting Assistant

A modern React + Vite fintech demo with a Python backend that handles expense logic, insights generation, and AI chat requests without using a database.

## Architecture

- Frontend: React + Vite + Tailwind + Framer Motion + Three.js
- Backend: Python (`server/app.py`)
- Storage: JSON file at `server/data/budget_store.json`
- Database: none

## Complete Folder Structure

```text
ai-budgeting-assistant/
├─ .env
├─ .env.example
├─ .gitignore
├─ index.html
├─ package.json
├─ package-lock.json
├─ postcss.config.js
├─ tailwind.config.js
├─ vite.config.js
├─ eslint.config.js
├─ README.md
├─ server/
│  ├─ app.py
│  └─ data/
│     └─ budget_store.json
└─ src/
   ├─ App.jsx
   ├─ main.jsx
   ├─ styles/
   │  └─ index.css
   ├─ context/
   │  ├─ BudgetContext.jsx
   │  └─ ThemeContext.jsx
   ├─ components/
   │  ├─ BudgetAlert.jsx
   │  ├─ BudgetGoal.jsx
   │  ├─ ChartPanel.jsx
   │  ├─ ExpenseForm.jsx
   │  ├─ ExpenseList.jsx
   │  ├─ MetricCard.jsx
   │  ├─ Navbar.jsx
   │  ├─ PageTransition.jsx
   │  ├─ ThreeBackground.jsx
   │  └─ TypingDots.jsx
   ├─ pages/
   │  ├─ Chatbot.jsx
   │  ├─ Dashboard.jsx
   │  ├─ Insights.jsx
   │  └─ Landing.jsx
   └─ utils/
      ├─ chartData.js
      ├─ chatbot.js
      └─ formatters.js
```

## Installation Steps

1. Install Node.js LTS from `https://nodejs.org`.
2. Open terminal in this project folder.
3. Install packages:

```bash
npm.cmd install
```

## Run Project

Start frontend and backend together:

```bash
npm.cmd run dev
```

Open:

```text
http://localhost:5173
```

Run only backend:

```bash
npm.cmd run server
```

Run only frontend:

```bash
npm.cmd run client
```

Build:

```bash
npm.cmd run build
```

## AI API Setup

The frontend never stores the budget logic anymore. Expenses, totals, and insights are managed by Python in `server/app.py`, and saved in `server/data/budget_store.json`.

Copy `.env.example` to `.env`, then choose one provider.

### Gemini

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_real_key_here
GEMINI_MODEL=gemini-2.5-flash
```

### OpenAI

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_real_key_here
OPENAI_MODEL=gpt-4o-mini
```

### OpenRouter

```env
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=qwen/qwen3-235b-a22b:free
AI_BASE_URL=https://openrouter.ai/api/v1/chat/completions
```

### Mock mode

```env
AI_PROVIDER=mock
```

## How It Works

1. Frontend sends user actions to Python API endpoints.
2. Python saves expenses and budget goal in `server/data/budget_store.json`.
3. Python calculates totals, category splits, weekly data, and cumulative trend.
4. Frontend only renders the returned data.
5. Chatbot sends just the message to `/api/chat`.
6. Python reads the latest stored expenses and uses them in the AI prompt.
7. No database is used.

## Python Logic Endpoints

- `GET /api/health`
- `GET /api/budget`
- `POST /api/expenses`
- `DELETE /api/expenses/:id`
- `PUT /api/budget-goal`
- `POST /api/reset-sample`
- `POST /api/chat`

## Sample Data

Sample data is stored in:

`server/data/budget_store.json`

Use the `Load sample data` button to restore it anytime.

## Error Fix Guide

### `npm is not recognized`

Use:

```bash
npm.cmd run dev
```

### Frontend opens but no data loads

Check backend:

```text
http://localhost:5000/api/health
```

If it does not open, restart:

```bash
npm.cmd run dev
```

### Chatbot does not answer

Check `.env` and confirm the provider key exists, then restart the server.

### Budget data looks wrong

Reset sample data from the dashboard, or inspect:

`server/data/budget_store.json`

### Port already in use

Change `PORT=5001` in `.env`, then update Vite proxy in `vite.config.js`.

## Important Note

This project is now a **React frontend + Python backend** app. UI behavior stays the same, but the main budgeting logic and AI request handling run on Python.
