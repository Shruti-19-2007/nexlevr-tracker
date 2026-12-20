import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { error } = await supabase
      .from("connection_test")
      .select("*")
      .limit(1);

    if (error && error.code !== "42P01") {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: "Supabase connected successfully!",
    });
  } catch (error) {
    console.error("Supabase connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Supabase connection failed.",
      },
      { status: 500 }
    );
  }
}
