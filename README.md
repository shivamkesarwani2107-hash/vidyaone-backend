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
- `OPENAI_API_KEY`, `OPENAI_MODEL`: optional course AI assistant.
- `CONTACT_EMAIL`, `CONTACT_PHONE`, `CONTACT_ADDRESS`, `CONTACT_WHATSAPP`: contact page details.
- `RESEND_API_KEY`, `EMAIL_FROM`: optional enquiry email notifications.

## API routes

All routes are available under `/api`. Root aliases are retained for older clients.

- Public: `GET /site/home`, `GET /site/about`, `GET /site/settings`, `GET /courses`, `GET /courses/:slug`, `GET /faculty`, `GET /results`, `POST /contact`.
- Authentication: `POST /signup`, `POST /login`, `GET /profile`, `PUT /profile`.
- Enrolment and payment: `POST /enrollment/create-order`, `GET /enrollment/my-enrollments`, `GET /enrollment/:enrollmentId`, `GET /enrollment/:enrollmentId/content`, `POST /payment/verify`, `POST /payment/failure`.
- AI: `POST /ai/ask`.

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

## Payment safety

The server calculates the fee from the course record, creates the Razorpay order, verifies the HMAC signature, then confirms the payment is captured before activating the enrolment. The Razorpay secret must never be added to the React app.

## Checks

Run `npm run check` to verify backend JavaScript syntax. GitHub Actions runs this check on pushes and pull requests.