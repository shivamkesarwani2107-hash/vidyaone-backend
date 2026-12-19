# VidyaOne Backend

Express 5 + MongoDB API for the VidyaOne React frontend.

## Run locally (Windows PowerShell)

Use Node.js 20 or later. From the repository root:

```powershell
npm install
Copy-Item .env.example .env
# Edit .env and set MONGO_URI and a long random JWT_SECRET
npm run dev
```

The API runs on port 5000 by default. Verify it at `http://localhost:5000/api/health`.

In the React frontend .env:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Restart the React development server after changing its .env file.

## Environment variables

See [.env.example](.env.example). Never commit the real `.env`, database credentials, Razorpay secrets or API keys.

- `MONGO_URI`, `JWT_SECRET`, `PORT`: server and database configuration.
- `CLIENT_ORIGIN`: comma-separated allowed browser origins.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`: server-side payment order creation and verification.
- `GEMINI_API_KEY`, `GEMINI_MODEL`: optional Gemini-powered AI tutor (free-tier model availability and quotas depend on your Google AI Studio project).
- `CONTACT_EMAIL`, `CONTACT_PHONE`, `CONTACT_ADDRESS`, `CONTACT_WHATSAPP`: contact page details.
- `RESEND_API_KEY`, `EMAIL_FROM`: optional enquiry email notifications.

## API routes

All routes are available under `/api`. Root aliases are retained for older clients.

- Public: `GET /site/home`, `GET /site/about`, `GET /site/settings`, `GET /courses`, `GET /courses/:slug`, `GET /faculty`, `GET /results`, `POST /contact`.
- Authentication: `POST /signup`, `POST /login`, `GET /profile`, `PUT /profile`.
- Enrolment and payment: `POST /enrollment/create-order`, `GET /enrollment/my-enrollments`, `GET /enrollment/:enrollmentId`, `GET /enrollment/:enrollmentId/content`, `POST /payment/verify`, `POST /payment/failure`.
- AI: `POST /ai/ask` (active paid-course context) and `POST /ai/chat` (general signed-in student tutor).

## VidyaOne AI Tutor

The dashboard includes a general AI Tutor at `/ai-tutor`. Students can ask classroom, homework, subject and competitive-exam questions in Hindi, Hinglish or English. The route requires a valid login token.

Set these backend-only values in the root `.env` file:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash-lite
```

Create a key at [Google AI Studio](https://aistudio.google.com/apikey). The backend calls the Gemini API directly; the key must stay on the server and must never be prefixed with `REACT_APP_` or committed to Git. The frontend sends authenticated requests to `POST /api/ai/chat`; the backend returns `{ success: true, answer }`.

The configured model is intended for Google's Gemini API free tier, subject to project eligibility, current model availability and per-project rate limits. Free access is not unlimited; requests may be rejected when quotas are exhausted. Google states that free-tier content may be used to improve its products, so do not send sensitive personal information. See [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [billing and tiers](https://ai.google.dev/gemini-api/docs/billing).


## Add course data

Courses are stored in the MongoDB `courses` collection. A course is public unless `isPublished` is explicitly false. Set `price` in rupees; a zero price disables checkout.

Example course document:

```json
{
  "title": "Banking Exam Preparation",
  "slug": "banking-exam-preparation",
  "category": "Banking",
  "tagline": "Prepare with a structured study plan",
  "description": "Course description",
  "duration": "6 months",
  "mode": "Online",
  "level": "Beginner",
  "price": 4999,
  "highlights": ["Concept classes", "Practice questions"],
  "subjects": [{"name": "Quantitative Aptitude", "topics": ["Number System", "Percentage"]}],
  "examPattern": [{"stage": "Preliminary", "description": "Objective examination"}],
  "eligibility": "Refer to the current official examination notification.",
  "faqs": [{"question": "How do I access the course?", "answer": "After payment, open it from your dashboard."}],
  "materials": [{"title": "Getting started", "description": "Orientation", "fileUrl": "https://example.com/material.pdf"}],
  "featured": true,
  "isPublished": true
}
```

Faculty profiles live in the `faculties` collection. Student results live in `results` and appear only when both `isPublished` and `publicationConsent` are true.

## Seed the initial course catalogue

After pulling the backend changes and setting `MONGO_URI`, run:

```powershell
npm run seed:courses
```

The script inserts or refreshes the current course catalogue: Banking, UPSC, UPPSC, SSC, Other Government Exams, plus ten separate Railway, Defence and Teaching-Eligibility exam programmes. It preserves an already saved fee unless the matching `COURSE_PRICE_...` variable is set in your root `.env`. New courses default to ₹0 until you configure their actual fees. A zero fee is shown as “Fee to be announced” and checkout remains disabled; no course price is guessed.

For example, once you have decided the actual fee, edit the corresponding `COURSE_PRICE_BANKING=...` value in `.env` (amount in rupees) and run `npm run seed:courses` again.

## Payment safety

The server calculates the fee from the course record, creates the Razorpay order, verifies the HMAC signature, then confirms the payment is captured before activating the enrolment. The Razorpay secret must never be added to the React app.

## Checks

Run `npm run check` to verify backend JavaScript syntax. GitHub Actions runs this check on pushes and pull requests.