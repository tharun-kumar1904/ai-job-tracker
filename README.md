# AI Job Application Tracker 🎯

> Paste a job URL → n8n scrapes it → GPT-4o scores your fit → logged to Google Sheets + Notion automatically.

![n8n](https://img.shields.io/badge/n8n-workflow-orange)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-green)
![Sheets](https://img.shields.io/badge/Google-Sheets-brightgreen)
![Notion](https://img.shields.io/badge/Notion-DB-black)

---

## What it does

1. You submit a job URL via a simple web form (n8n webhook)
2. n8n scrapes the job page and extracts the description
3. GPT-4o reads the job + your resume and scores your fit (0–100)
4. It generates a tailored cover letter opening paragraph
5. Everything is logged to Google Sheets (quick view) and Notion (full detail)
6. You get a Telegram message with the score and next steps

## Why this is useful
Instead of manually copy-pasting job descriptions and guessing if you're a fit,
this system tells you in seconds — and keeps a searchable history of every job
you've looked at, with AI analysis for each.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Workflow engine | n8n (self-hosted, Docker) |
| AI analysis | OpenAI GPT-4o |
| Job scraping | n8n HTTP Request node |
| Storage (quick view) | Google Sheets |
| Storage (full detail) | Notion database |
| Notifications | Telegram Bot |
| Trigger | n8n Webhook (web form) |

---

## Quickstart

```bash
git clone https://github.com/yourname/ai-job-tracker
cd ai-job-tracker
cp docker/.env.example docker/.env
# Fill in docker/.env (see docs/setup-guide.md)
docker compose -f docker/docker-compose.yml up -d
# Open http://localhost:5678
# Import workflows/job-tracker.json
```

---

## Folder Structure

```
ai-job-tracker/
├── README.md
├── .gitignore
├── workflows/
│   ├── job-tracker.json          # Main n8n workflow
│   └── error-handler.json        # Error alerts
├── docker/
│   ├── docker-compose.yml
│   └── .env.example
├── scripts/
│   ├── extract-job-data.js       # Parse scraped HTML → clean text
│   ├── parse-ai-response.js      # Safe JSON parser for GPT output
│   └── build-notion-page.js      # Format data for Notion API
├── prompts/
│   ├── job-analyzer.md           # GPT-4o fit scoring prompt
│   └── cover-letter.md           # Cover letter generator prompt
├── tests/
│   └── sample-jobs.json          # 4 test job payloads
└── docs/
    └── setup-guide.md
```

---

## What I learned

- Webhook-based triggers and how to secure them with header auth
- Web scraping inside n8n using HTTP Request + HTML Extract nodes
- Prompt engineering for consistent JSON scoring output
- Writing to Notion API via n8n (pages, properties, rich text blocks)
- Keeping Google Sheets and Notion in sync from the same workflow

---

## Author
Your Name — [LinkedIn](https://linkedin.com) | [Portfolio](https://yoursite.com)
