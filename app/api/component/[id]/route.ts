import { connectDB } from "@/lib/mongoose";
import { Component } from "@/models/component";
import { NextRequest, NextResponse } from "next/server";

// GET - Retrieve a component by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const component = await Component.findById(id);

    if (!component) {
      return NextResponse.json(
        { error: "Component not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: component._id,
          name: component.name,
          code: component.code,
          description: component.description,
          createdAt: component.createdAt,
          updatedAt: component.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching component:", error);
    return NextResponse.json(
      { error: "Failed to fetch component" },
      { status: 500 }
    );
  }
}

// PUT - Update a component
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const { name, code, description } = await req.json();

    if (!name || !code) {
      return NextResponse.json(
        { error: "Name and code are required" },
        { status: 400 }
      );
    }

    const component = await Component.findByIdAndUpdate(
      id,
      {
        name,
        code,
        description,
      },
      { new: true }
    );

    if (!component) {
      return NextResponse.json(
        { error: "Component not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Component updated successfully",
        data: {
          id: component._id,
          name: component.name,
          code: component.code,
          description: component.description,
          updatedAt: component.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating component:", error);
    return NextResponse.json(
      { error: "Failed to update component" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a component
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const component = await Component.findByIdAndDelete(id);

    if (!component) {
      return NextResponse.json(
        { error: "Component not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Component deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting component:", error);
    return NextResponse.json(
      { error: "Failed to delete component" },
      { status: 500 }
    );
  }
}
