import { currentUser } from "@clerk/nextjs/server";
import { db } from "./db";

export async function ensureUserExists() {
  const user = await currentUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  // Check if user exists in our database
  const existingUser = await db.user.findUnique({
    where: { id: user.id },
  });

  if (!existingUser) {
    // Create user in our database
    await db.user.create({
      data: {
        id: user.id,
        email: user.emailAddresses[0]?.emailAddress || "",
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || null,
        image: user.imageUrl || null,
      },
    });
  }

  return user.id;
}
