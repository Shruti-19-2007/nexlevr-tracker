
import { NextResponse } from "next/server";
import faq from "@/data/internship-faq.json";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = String(body.question || "").trim().toLowerCase();

    if (!question) {
      return NextResponse.json(
        { success: false, message: "Please enter a question." },
        { status: 400 }
      );
    }

    const stopWords = new Set([
      "what", "is", "the", "a", "an", "how", "can",
      "i", "do", "does", "for", "of", "in", "on",
      "and", "are", "you", "about", "today"
    ]);

    const words = question
      .replace(/[^\w\s-]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word));

    let bestMatch: (typeof faq)[number] | null = null;
    let highestScore = 0;

    for (const item of faq) {
      const faqQuestion = item.question.toLowerCase();

      const score = words.filter((word) =>
        faqQuestion.includes(word)
      ).length;

      if (score > highestScore) {
        highestScore = score;
        bestMatch = item;
      }
    }

    if (!bestMatch || highestScore === 0) {
      return NextResponse.json({
        success: true,
        answer:
          "Sorry, I couldn't find an answer in the internship FAQ. Please contact the NEXLEVR team for more information.",
        found: false,
      });
    }

    return NextResponse.json({
      success: true,
      answer: bestMatch.answer,
      found: true,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to process your question." },
      { status: 400 }
    );
  }
}
