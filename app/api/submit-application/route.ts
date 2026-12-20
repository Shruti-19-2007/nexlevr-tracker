
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const tracks = [
  "AI Adoption",
  "AI Systems Analyst",
  "Agentic AI Developer",
  "AI Integration",
  "AI Knowledge Systems",
  "AI Application Security",
  "AI Red Team",
  "Al-Native Full Stack",
  "AI product",
  "AI Critical Review",
  "AI Filmmaking & Video Editing",
  "AI Policy Research",
  "Prompt Engineering",
  "Social Engineering Research",
  "SOC & Threat Hunting",
  "Security Awareness",
  "Quantum Readiness Research",
  "OSINT Investigator",
  "Cloud Security",
  "Misinformation Research",
  "Deepfake Verification Analyst",
  "Fraud Intelligence",
  "Digital Forensics",
  "Tech Ethics Research",
  "Cyber Law & DPDP",
  "Privacy Engineering",
  "Human Factors",
  "Behavioural Research",
  "Digital Wellbeing Program",
  "Victim Support & Outreach",
  "UX Design",
  "Data Analyst",
  "Strategy & Operations",
  "Learning Design",
  "Content & Story Telling",
  "Partnership & Outreach",
  "Global Communications",
  "AI Digital Marketing",
];

const requiredFields = [
  "full_name",
  "phone_number",
  "email",
  "department",
  "college_name",
  "roll_number",
  "year",
  "track",
  "discovery_source",
  "pitch",
] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    for (const field of requiredFields) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim()
      ) {
        return NextResponse.json(
          { success: false, message: `Please provide ${field}.` },
          { status: 400 }
        );
      }
    }

    const values = Object.fromEntries(
      requiredFields.map((field) => [
        field,
        body[field].trim(),
      ])
    );

    if (!tracks.includes(values.track)) {
      return NextResponse.json(
        { success: false, message: "Invalid internship track." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("internship_applications")
      .insert({
        ...values,
        linkedin_id: body.linkedin_id?.trim() || "NA",
        instagram_id: body.instagram_id?.trim() || "NA",
        referral_code: body.referral_code?.trim() || "NA",
      });

    if (error) {
      console.error("Application submission error:", error);

      return NextResponse.json(
        { success: false, message: "Could not save your application." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your application has been submitted successfully!",
    });
  } catch (error) {
    console.error("Submission API error:", error);

    return NextResponse.json(
      { success: false, message: "Invalid application request." },
      { status: 400 }
    );
  }
}
