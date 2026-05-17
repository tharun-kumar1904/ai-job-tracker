# Setup Guide — AI Job Application Tracker

Follow these steps in order. Each section tells you exactly what to click and where.

---

## What you need before starting

| Thing | Where to get it | Time |
|---|---|---|
| Docker Desktop | docker.com/get-docker | 5 min install |
| OpenAI account | platform.openai.com | Already have |
| Google account | Already have | — |
| Telegram app | Already on phone | — |
| Notion account | notion.so (free) | 2 min signup |

---

## Step 1 — Start n8n with Docker

Open a terminal in the project folder and run:

```bash
# Copy the env template
cp docker/.env.example docker/.env
```

Open `docker/.env` in any text editor and fill in:

```
N8N_USER=admin
N8N_PASSWORD=pick-any-password-you-want
N8N_ENCRYPTION_KEY=    ← run: openssl rand -hex 32   and paste result here
WEBHOOK_URL=http://localhost:5678
DB_USER=jobtracker_user
DB_PASSWORD=pick-any-db-password
```

Then start everything:
```bash
docker compose -f docker/docker-compose.yml up -d
```

Open **http://localhost:5678** → log in with the user/password above.

---

## Step 2 — Add credentials in n8n

Go to: **Settings (bottom left) → Credentials → Add Credential**

### A. OpenAI API
- Type: **OpenAI API**
- API Key: from platform.openai.com/api-keys → Create new secret key
- Name it: `OpenAI API`

### B. Google Sheets OAuth2
1. Go to console.cloud.google.com → Create new project (name it "n8n Job Tracker")
2. APIs & Services → Enable APIs → search **Google Sheets API** → Enable
3. Also enable **Google Drive API**
4. Credentials → Create Credentials → OAuth 2.0 Client ID
   - Application type: **Web application**
   - Name: n8n
   - Redirect URI: `http://localhost:5678/rest/oauth2-credential/callback`
5. Copy Client ID + Client Secret
6. In n8n → Add Credential → **Google Sheets OAuth2 API**
7. Paste Client ID + Secret → click **Connect** → sign in with Google → Allow
8. Name it: `Google Sheets OAuth2`

### C. Notion API
1. Go to **notion.so/my-integrations** → New integration
2. Name: "n8n Job Tracker", select your workspace
3. Capabilities: check Read, Update, Insert content
4. Copy the **Internal Integration Token** (starts with `secret_`)
5. In n8n → Add Credential → **Notion API**
6. Paste the token
7. Name it: `Notion API`

### D. Telegram Bot (for notifications)
1. Open Telegram → search for **@BotFather** → start chat
2. Send: `/newbot`
3. Name your bot: `Job Tracker Bot`
4. Username: `yourname_jobtracker_bot` (must end in "bot")
5. BotFather gives you a **token** — copy it
6. In n8n → Add Credential → **Telegram API**
7. Paste the token
8. Name it: `Telegram API`

**Get your Chat ID:**
1. Search for **@userinfobot** on Telegram → send `/start`
2. It replies with your Chat ID (a number like `123456789`)
3. Save this number — you'll need it when testing

---

## Step 3 — Create Google Sheets

1. Go to sheets.google.com → New spreadsheet
2. Name it: **AI Job Tracker**
3. Rename Sheet1 to: `Job Tracker`
4. Add these headers in Row 1 (one per column, A through R):

```
Date Submitted | Company | Job Title | Location | Job Type | Salary Range | Experience Required | Fit Score | Fit Label | Recommendation | Top Skills Required | My Skill Gaps | Keywords to Use | Why Good Fit | Job URL | Status | Notes | Applied Date
```

5. Copy the Spreadsheet ID from the URL bar:
```
https://docs.google.com/spreadsheets/d/  THIS_LONG_ID_HERE  /edit
```
Save it — you'll paste it into n8n.

---

## Step 4 — Create Notion Database

1. In Notion → New page → select **Table** (full page)
2. Name the database: **Job Applications**
3. Add these columns (click + to add each):

| Column Name | Type | Options |
|---|---|---|
| Name | Title | (auto) |
| Company | Text | — |
| Job URL | URL | — |
| Fit Score | Number | Format: Number |
| Fit Label | Select | Strong Fit, Good Fit, Partial Fit, Weak Fit |
| Recommendation | Select | Apply now, Worth applying, Apply if no better options, Skip |
| Location | Text | — |
| Status | Select | Not Applied, Applied, Interview, Offer, Rejected, Withdrawn |
| Date Added | Date | — |
| Salary Range | Text | — |
| Experience Required | Text | — |
| Top Skills | Text | — |
| Skill Gaps | Text | — |
| Keywords | Text | — |

4. **Connect n8n to the database:**
   - Click the ••• menu on your Notion database → **Connections** → search for your integration → **Confirm**
   
5. Copy the Database ID from the URL:
```
https://notion.so/YOUR_WORKSPACE/  THIS_32_CHAR_ID  ?v=...
```
(Just the 32 characters before `?v=`)

---

## Step 5 — Import and configure the workflow

1. In n8n → Workflows → **Import from file**
2. Select `workflows/job-tracker.json`
3. Import `workflows/error-handler.json` separately

4. Open **AI Job Application Tracker** workflow

5. Click each node and fix credentials:

| Node | Fix |
|---|---|
| GPT-4o Analyze Job | Select `OpenAI API` |
| Generate Cover Letter Opener | Select `OpenAI API` |
| Save to Google Sheets | Select `Google Sheets OAuth2` + paste Spreadsheet ID |
| Save to Notion | Select `Notion API` + paste Database ID |
| Telegram Notification | Select `Telegram API` + replace `REPLACE_WITH_YOUR_CHAT_ID` |
| Error Handler → Telegram | Same as above |

6. **Update your resume** in the GPT-4o Analyze Job node:
   - Click the node → find the User Message
   - Replace the `=== CANDIDATE RESUME ===` section with YOUR actual resume text

7. In workflow Settings (gear icon) → Error Workflow → select `Error Handler — Job Tracker`

---

## Step 6 — Get your webhook URL

1. Click the **Webhook — Job Submit** node
2. Copy the webhook URL shown (e.g. `http://localhost:5678/webhook/submit-job`)
3. Note the header auth token shown in the node params

---

## Step 7 — Test it

In your terminal:
```bash
curl -X POST http://localhost:5678/webhook/submit-job \
  -H "Content-Type: application/json" \
  -H "X-Auth-Token: your-secret-token" \
  -d '{
    "job_url": "https://www.linkedin.com/jobs/view/3900000000",
    "your_name": "Your Name",
    "telegram_chat_id": "123456789"
  }'
```

Replace:
- The job URL with any real LinkedIn/Indeed job URL
- `your-secret-token` with the token from the webhook node
- `123456789` with your Telegram Chat ID

Within ~30 seconds you should:
- See a Telegram message with the analysis
- See a new row in Google Sheets
- See a new page in Notion

---

## Step 8 — Activate

Toggle the workflow to **Active**. The webhook is always listening now.

---

## Troubleshooting

**Scraping returns empty text:**
Some job boards (especially LinkedIn when not logged in) block scrapers.
Try the job URL in incognito first — if you see the content, n8n should too.
If LinkedIn still blocks, use Indeed or the company's careers page directly.

**Notion page not created:**
Make sure you connected your integration to the database (Step 4 → Connections).
The integration must have Insert access.

**Telegram not receiving messages:**
1. Make sure you started a chat with your bot first (search bot username → /start)
2. Verify your Chat ID is correct via @userinfobot
3. Check the Telegram credential is saved

**OpenAI returns 429 (rate limit):**
Your account may be on a free tier. Add $5 credit at platform.openai.com/billing.
