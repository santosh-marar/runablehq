import { connectDB } from "@/lib/mongoose";
import { Component } from "@/models/component";
import { NextRequest, NextResponse } from "next/server";

// GET - List all components
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const components = await Component.find({})
      .select("_id name description createdAt updatedAt")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        data: components.map((comp) => ({
          id: comp._id,
          name: comp.name,
          description: comp.description,
          createdAt: comp.createdAt,
          updatedAt: comp.updatedAt,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching components:", error);
    return NextResponse.json(
      { error: "Failed to fetch components" },
      { status: 500 }
    );
  }
}
