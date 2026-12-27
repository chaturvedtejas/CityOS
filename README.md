# CityOS – report and fix city problems

A demo app for a city. Citizens report problems such as potholes, workers repair them, and the city office keeps the overview.

![Dashboard](docs/dashboard.png)

## What it does

- **Citizens:** send a report with photo and place, follow it by ticket number, see problems nearby, read alerts
- **Workers:** see their tasks, start work, add notes and a photo of the repair
- **City office:** set status and priority, assign workers, merge duplicates, send alerts, ask questions in plain English
- Main texts in six languages (English, Hindi, Kannada, Telugu, Tamil, Marathi)

![Map](docs/map.png)

With a [Gemini API key](https://aistudio.google.com/apikey), AI suggests category and priority (also from the photo), checks for duplicates, and answers questions. Without a key, or when AI fails, simple rules do the job, and the app says which one was used.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY
npm run dev
```

Open http://127.0.0.1:3000 and switch between the three roles at the top. The first start uses made-up sample reports.

## How it works

| Part | Job |
|---|---|
| `src/` | React page |
| `src/lib/city.ts` | Rules and numbers: categories, duplicates, statistics, questions |
| `server/app.ts` | Express API and input checks |
| `server/ai.ts` | Gemini prompts, with rules as a fallback |
| `server/store.ts` | Data in one file (`data/city.json`) and the sample data |

Every number on the dashboard is counted from the reports.

Main routes: `GET/POST /api/reports`, `GET/PATCH /api/reports/:id`, `POST /api/reports/:id/merge`, `POST /api/reports/:id/upvote`, `GET/POST /api/alerts`, `GET /api/stats`, `POST /api/ai/{triage,duplicate-check,query,assistant}`.

## Tests

```bash
npm test
npm run lint
```

The tests use a stand-in for Gemini, so they need no key.

## Limits

- **There is no login.** Anyone who opens the app can switch roles. It listens on your own computer only. Add real accounts before you put it online.
- One JSON file is fine for a demo, not for a real city.
- The map is a simple drawing of central Bangalore, not a street map. Places are chosen from a list.
- Sample photos come from Unsplash and need internet.
- Phone numbers are stored on the server but never sent to the page.
- The real Gemini service is not part of the tests.
