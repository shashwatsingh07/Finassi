import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { ensureUserExists } from "@/lib/user-utils";
import { DEFAULT_CATEGORIES, SUCCESS_MESSAGES } from "@/constants";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists in our database
    await ensureUserExists();

    // Check if user already has categories
    const existingCategories = await db.category.findMany({
      where: { userId },
    });

    if (existingCategories.length > 0) {
      return NextResponse.json({
        message: "User already has categories",
        categories: existingCategories,
      });
    }

    // Create default categories for the user
    await db.category.createMany({
      data: DEFAULT_CATEGORIES.map((category) => ({
        ...category,
        userId,
      })),
    });

    const createdCategories = await db.category.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(
      {
        message: SUCCESS_MESSAGES.DEFAULT_CATEGORIES_CREATED,
        categories: createdCategories,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating default categories:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
