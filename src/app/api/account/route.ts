import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";

/**
 * Deletes the signed-in user. Their Google account link, sessions, games and
 * questions go with them (onDelete: Cascade in the schema).
 */
export async function DELETE() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      await prisma.user.delete({ where: { id: session.user.id } });
    } catch (error) {
      // Already gone: nothing left to delete.
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== "P2025"
      ) {
        throw error;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("/api/account error:", error);
    return NextResponse.json(
      { error: "Could not delete your account. Please try again." },
      { status: 500 }
    );
  }
}
