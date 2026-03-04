import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { linkIds, userId } = body;

    if (!Array.isArray(linkIds)) {
      return NextResponse.json(
        { error: "linkIds must be an array" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required. Please log in." },
        { status: 401 }
      );
    }

    const db = getDb();

    // Update positions for each link
    const updateStmt = db.prepare('UPDATE links SET position = ? WHERE id = ? AND user_id = ?');

    const transaction = db.transaction((ids: number[], uid: number) => {
      ids.forEach((linkId, index) => {
        updateStmt.run(index, linkId, uid);
      });
    });

    transaction(linkIds, userId);

    return NextResponse.json(
      {
        success: true,
        message: "Links reordered successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error reordering links:', error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
