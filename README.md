# ScreenIQ — AI-Powered Candidate Screener 🚀

ScreenIQ is a lightweight internal tool designed for HR teams to screen job applicants using Google Gemini AI. It provides automated scoring, reasoning, and a secure dashboard to manage screenings.

---

## 🛠️ Tech Stack
- **Backend:** Django 4.2 + Django REST Framework
- **Frontend:** Next.js 14+ (App Router) + Tailwind CSS v4
- **AI:** Google Gemini 2.0 Flash (via `google-generativeai`)
- **Auth:** JWT (SimpleJWT)
- **Database:** SQLite (for local development)

---

## 🚀 Setup Instructions

### Backend Setup
1. Navigate to the backend folder: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate venv: `source venv/bin/activate` (Mac/Linux) or `venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Create `.env` file from `.env.example` and add your `GEMINI_API_KEY`.
6. Run migrations: `python manage.py migrate`
7. Start server: `python manage.py runserver`

### Frontend Setup
1. Navigate to the frontend folder: `cd screeniq-frontend`
2. Install dependencies: `npm install`
3. Create `.env.local` from `.env.example`.
4. Start development server: `npm run dev`
5. Access the app at `http://localhost:3000`

---

## 🐞 Bugs Fixed (Task A-1)
During the audit of the starter code, I identified and fixed the following issues:

1.  **KeyError on request.data:** Replaced direct key access with `.get()` to prevent server crashes on missing fields.
2.  **Deprecated OpenAI Call:** The starter code used an outdated library. I migrated to the modern Google Gemini SDK.
3.  **Missing Context in Prompt:** The original prompt only used the resume. I modified it to include the **Job Description** so the AI has a baseline for comparison.
4.  **Incorrect Status Code:** Changed the response code from `200` to `201 Created` for new screening records.
5.  **Lack of Authentication:** Added `IsAuthenticated` permission classes to protect sensitive API endpoints.
6.  **Unstructured AI Output:** Forced the AI to return structured JSON to ensure reliable parsing.
7.  **Data Type Mismatch:** Scores were being treated as strings; I implemented a normalisation utility to ensure they are stored as `Decimal` types.

---

## 🔒 Security Fix — IDOR Detection (Task A-3)
**Vulnerability:** The starter code used `Application.objects.all()` in the list view, allowing any logged-in user to see screenings created by other HR managers. This is an **Insecure Direct Object Reference (IDOR)** vulnerability.

**Fix:** I updated the queryset to `.filter(created_by=request.user)`. Now, the database query is scoped strictly to the authenticated user, ensuring data privacy across the organization.

---

## 🧠 Architecture Decisions

### 1. AI Prompt Design (Task A-2)
The prompt was designed to be **Structured & Objective**. 
- **Decision:** I used a "system instruction" format to tell the AI to act as a Senior Recruiter.
- **Decision:** I explicitly instructed the AI to ignore names, universities, and locations to focus purely on skills and experience, reducing inherent demographic bias.

### 2. Score Normalisation (Task B-3)
**Decision:** Handled on the **Backend**.
**Why?** By normalising "Seven" or "7.3" into a float (`7.0`) at the backend, we ensure that the database remains a "Source of Truth" with clean data. This prevents every consumer (Mobile app, Web, BI tools) from having to re-implement cleaning logic.

### 3. Streaming Response (Task C-1)
**Decision:** Used **Server-Sent Events (SSE)**.
**Why?** For one-way AI streaming (Server to Client), SSE is much lighter than WebSockets. It doesn't require extra infrastructure like Redis/Channels and works over standard HTTP, making it perfect for this lightweight tool.

### 4. Dashboard Scaling (Task B-2)
**Decision:** Implemented **Server-Side Pagination**.
**Why?** While Virtual Scrolling is great for UX, Server-Side Pagination is safer for scaling to 10,000+ records as it reduces the memory load on the browser and the initial payload size from the database.

---

## ⚖️ Bias & Fairness Answer (Task C-2)
**How would I detect bias?**
To detect bias, I would use **A/B Testing with Anonymized Data**. I would run the same job description through the screener with two versions of the same resume: one with demographic details (Name: "John Doe", University: "Harvard") and one anonymized (Name: "Candidate A", University: "Redacted"). If the scores differ by more than 5%, it indicates the model is weighing demographic tokens rather than skill tokens.

**Steps to reduce bias:**
1.  **Data Scrubbing:** Use a preprocessing layer to redact Names, Locations, and specific University names before the text reaches the AI.
2.  **Few-Shot Prompting:** Provide the AI with "Gold Standard" examples of how to score based on skills alone.
3.  **Logit Bias / Fine-Tuning:** If using OpenAI, adjust logit biases, or more generally, use "Chain of Thought" prompting to force the AI to list required skills before looking at the candidate's history.

---

## 🧪 Critical Tests
I implemented 3 critical tests using Django TestCase:
1.  **IDOR Protection Test:** Ensures that unauthorized users cannot access other users' screening data.
2.  **Normalization Test:** Validates that various AI output formats ("Seven", "8.5") are correctly converted to decimals.
3.  **API Flow Test:** Mocks the AI call to verify the full lifecycle of a screening request from POST to DB persistence.
