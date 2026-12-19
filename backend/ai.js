import { Router } from "express";
import verifyToken from "./verifyToken.js";
import Enrollment from "./Enrollment.js";
import Course from "./Course.js";
import User from "./User.js";

const router = Router();

const MAX_QUESTION_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 12;

function extractResponseText(data) {
  return (data.candidates?.[0]?.content?.parts || [])
    .filter((part) => typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

async function callStudyAI({ systemPrompt, messages }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const error = new Error("VidyaOne AI is not configured. Add GEMINI_API_KEY to the backend .env file.");
    error.status = 503;
    throw error;
  }

  // Use a model available on Google's Gemini API free tier.
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 1200, temperature: 0.7 },
      }),
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerMessage = String(data.error?.message || "No provider error details returned").slice(0, 500);
    console.error("VidyaOne Gemini provider error:", response.status, providerMessage);
    const error = new Error(
      response.status === 429
        ? "Free AI limit reached. Check your Gemini AI Studio rate limits and try again later."
        : response.status === 400 || response.status === 404
          ? "Gemini model/request error (" + response.status + "): " + providerMessage
          : response.status === 401 || response.status === 403
            ? "Gemini access denied (" + response.status + "): " + providerMessage
            : "Gemini provider error (" + response.status + "): " + providerMessage
    );
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }

  const answer = extractResponseText(data);
  if (!answer) {
    const error = new Error("AI returned an empty response. Please try again.");
    error.status = 502;
    throw error;
  }
  return answer;
}

router.post("/ai/ask", verifyToken, async (req, res) => {
  try {
    const enrollmentId = String(req.body.enrollmentId || "");
    const question = String(req.body.question || "").trim();

    if (!enrollmentId || !question) {
      return res.status(400).json({ success: false, message: "Enrollment ID and question are required." });
    }
    if (question.length > 2000) {
      return res.status(400).json({ success: false, message: "Please keep your question under 2,000 characters." });
    }

    const enrollment = await Enrollment.findById(enrollmentId).populate("course");
    if (!enrollment || String(enrollment.user) !== String(req.userId)) {
      return res.status(404).json({ success: false, message: "Enrollment not found." });
    }
    if (enrollment.status !== "Active" || enrollment.paymentStatus !== "Paid") {
      return res.status(403).json({ success: false, message: "AI assistance is available after your course is activated." });
    }

    const course = enrollment.course;
    const context = {
      title: course?.title || enrollment.courseName,
      description: course?.description || "",
      subjects: course?.subjects || [],
      highlights: course?.highlights || [],
      materials: (course?.materials || []).map((material) => ({
        title: material.title,
        description: material.description,
      })),
    };

    const answer = await callStudyAI({
      systemPrompt: [
        "You are VidyaOne's course learning assistant.",
        "Explain concepts clearly, step by step, at the student's level.",
        "Use the supplied course context when relevant. Never claim a topic is in the course syllabus unless the context supports it.",
        "If a question is outside this course, say so briefly and still offer general educational help.",
        "Use examples, formulas, and short summaries when useful. Do not fabricate facts or exam notifications.",
        "For time-sensitive exam dates, vacancies, eligibility or official rules, tell the student to verify the latest official notification.",
      ].join("\n"),
      messages: [{
        role: "user",
        content: "Course context: " + JSON.stringify(context).slice(0, 12000) + "\n\nStudent question: " + question,
      }],
    });

    return res.json({ success: true, answer });
  } catch (error) {
    console.error("Course AI error:", error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "AI assistant is temporarily unavailable.",
    });
  }
});

// General tutor for signed-in students: exam, classroom, subject and concept doubts.
router.post("/ai/chat", verifyToken, async (req, res) => {
  try {
    const question = String(req.body.question || "").trim();
    const subject = String(req.body.subject || "General").trim().slice(0, 80);
    const exam = String(req.body.exam || "").trim().slice(0, 100);
    const level = String(req.body.level || "Beginner").trim().slice(0, 40);
    const requestedHistory = Array.isArray(req.body.history) ? req.body.history : [];

    if (!question) {
      return res.status(400).json({ success: false, message: "Please enter your doubt first." });
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      return res.status(400).json({ success: false, message: "Please keep your question under 4,000 characters." });
    }

    const user = await User.findById(req.userId).select("name");
    if (!user) {
      return res.status(401).json({ success: false, message: "Please login again to use VidyaOne AI." });
    }

    const history = requestedHistory
      .slice(-MAX_HISTORY_MESSAGES)
      .filter((message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        message.content.trim() &&
        message.content.length <= MAX_QUESTION_LENGTH
      )
      .map((message) => ({ role: message.role, content: message.content.trim() }))
      // The current question is added separately below.
      .filter((message, index, items) =>
        !(index === items.length - 1 && message.role === "user" && message.content === question)
      );

    const courses = await Enrollment.find({
      user: req.userId,
      status: "Active",
      paymentStatus: "Paid",
    }).populate("course", "title subjects").limit(8).lean();

    const enrolledContext = courses
      .filter((item) => item.course)
      .map((item) => ({
        title: item.course.title,
        subjects: (item.course.subjects || []).map((entry) => ({
          name: entry.name,
          topics: (entry.topics || []).slice(0, 20),
        })),
      }));

    const systemPrompt = [
      "You are VidyaOne AI Tutor, a patient and reliable academic learning assistant for Indian students.",
      "Help with classroom lessons, homework concepts, school/college subjects, competitive exam preparation and general academic doubts.",
      "First understand what the student is asking. Explain in simple language, then give a clear step-by-step explanation and a small example when useful.",
      "Adapt the difficulty to the student's selected level. If the student asks in Hindi or Hinglish, reply in the same language; otherwise reply in the language they use.",
      "For maths, show the working steps. For science, explain the concept and practical meaning. For commerce, explain with realistic examples. For programming, explain the logic and code safely.",
      "Do not pretend to know the student's exact classroom notes, teacher's explanation, exam paper, syllabus or official notification unless it is provided in the chat or course context.",
      "For current exam dates, vacancies, eligibility and official rules, clearly say these can change and recommend checking the latest official notification. Never invent dates or numbers.",
      "If a request is unclear, make a reasonable interpretation and state it briefly rather than refusing. Be supportive, concise and accurate.",
      "Student name: " + user.name,
      "Selected subject: " + subject,
      "Target exam/class: " + (exam || "Not specified"),
      "Learning level: " + level,
      "Enrolled course context (use only if relevant): " + JSON.stringify(enrolledContext).slice(0, 7000),
    ].join("\n");

    const messages = [
      ...history,
      { role: "user", content: question },
    ];

    const answer = await callStudyAI({ systemPrompt, messages });
    return res.json({ success: true, answer });
  } catch (error) {
    console.error("VidyaOne AI chat error:", error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "AI tutor is temporarily unavailable. Please try again.",
    });
  }
});

export default router;
