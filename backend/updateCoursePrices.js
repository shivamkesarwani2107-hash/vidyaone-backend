import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./mongoose.js";
import Course from "./Course.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Initial VidyaOne course fees in INR. After this runs, the source of truth is MongoDB.
const coursePrices = [
  { slug: "banking", price: 5000 },
  { slug: "upsc", price: 9999 },
  { slug: "uppsc", price: 6999 },
  { slug: "ssc", price: 4999 },
  { slug: "other", price: 2999 },
  { slug: "rrb-ntpc", price: 2999 },
  { slug: "rrb-group-d", price: 2999 },
  { slug: "rrb-alp-technician", price: 2999 },
  { slug: "rrb-je", price: 2999 },
  { slug: "rpf-constable-si", price: 2999 },
  { slug: "nda-na", price: 2999 },
  { slug: "cds", price: 2999 },
  { slug: "afcat", price: 2999 },
  { slug: "upsc-capf-ac", price: 2999 },
  { slug: "ctet-state-tet", price: 2999 },
];

async function updateCoursePrices() {
  try {
    await connectDB();

    const missingCourses = [];

    for (const item of coursePrices) {
      const course = await Course.findOneAndUpdate(
        { slug: item.slug },
        { $set: { price: item.price } },
        { new: true, runValidators: true }
      );

      if (!course) {
        missingCourses.push(item.slug);
        continue;
      }

      console.log(`Updated ${course.title}: ₹${Number(course.price).toLocaleString("en-IN")}`);
    }

    if (missingCourses.length) {
      throw new Error(
        "These courses were not found in MongoDB: " + missingCourses.join(", ") +
        ". Run npm run seed:courses first, then run this command again."
      );
    }

    console.log("All course fees have been saved in MongoDB.");
  } catch (error) {
    console.error("Course fee update failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

updateCoursePrices();
