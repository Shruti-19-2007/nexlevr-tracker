
import { NextResponse } from "next/server";
import certificates from "@/data/certificates.json";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const certificateId = String(body.certificateId || "")
      .trim()
      .toUpperCase();

    if (!certificateId) {
      return NextResponse.json(
        { success: false, message: "Please enter a certificate ID." },
        { status: 400 }
      );
    }

    const certificate = certificates.find(
      (item) => item.certificateId.toUpperCase() === certificateId
    );

    if (!certificate) {
      return NextResponse.json(
        {
          success: true,
          valid: false,
          message: "Invalid certificate ID. No record found."
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      success: true,
      valid: true,
      message: "Certificate verified successfully!",
      certificate
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
