import { connectDB } from "@/lib/mongoose";
import { Component } from "@/models/component";
import { NextRequest, NextResponse } from "next/server";

// POST - Create a new component
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { name, code, description } = await req.json();

    if (!name || !code) {
      return NextResponse.json(
        { error: "Name and code are required" },
        { status: 400 }
      );
    }

    const component = new Component({
      name,
      code,
      description,
    });

    await component.save();

    return NextResponse.json(
      {
        success: true,
        id: component._id,
        message: "Component created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating component:", error);
    return NextResponse.json(
      { error: "Failed to create component" },
      { status: 500 }
    );
  }
}
