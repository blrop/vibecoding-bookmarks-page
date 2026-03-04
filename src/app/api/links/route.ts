import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, link, userId } = body;

    // Validate input
    if (!title || !link) {
      return NextResponse.json(
        { error: "Title and link are required" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required. Please log in." },
        { status: 401 }
      );
    }

    // Insert link into database
    const db = getDb();

    try {
      // Get the max position for this user and add 1
      const maxPositionResult = db.prepare(
        'SELECT COALESCE(MAX(position), -1) as maxPos FROM links WHERE user_id = ?'
      ).get(userId) as { maxPos: number };

      const newPosition = maxPositionResult.maxPos + 1;

      const result = db.prepare(
        'INSERT INTO links (title, link, user_id, position) VALUES (?, ?, ?, ?)'
      ).run(title, link, userId, newPosition);

      return NextResponse.json(
        {
          success: true,
          message: "Link added successfully",
          link: {
            id: result.lastInsertRowid,
            title,
            link,
            user_id: userId,
            position: newPosition,
          },
        },
        { status: 201 }
      );
    } catch (dbError: any) {
      console.error('Database error:', dbError);
      return NextResponse.json(
        { error: "Failed to save link to database" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error adding link:', error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const links = db.prepare(
      'SELECT id, title, link, position, created_at FROM links WHERE user_id = ? ORDER BY position ASC'
    ).all(userId);

    return NextResponse.json(
      {
        success: true,
        links,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching links:', error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const linkId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!linkId) {
      return NextResponse.json(
        { error: "Link ID is required" },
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

    // Verify the link belongs to the user before deleting
    const link = db.prepare(
      'SELECT id FROM links WHERE id = ? AND user_id = ?'
    ).get(linkId, userId);

    if (!link) {
      return NextResponse.json(
        { error: "Link not found or you don't have permission to delete it" },
        { status: 404 }
      );
    }

    // Delete the link
    db.prepare('DELETE FROM links WHERE id = ?').run(linkId);

    return NextResponse.json(
      {
        success: true,
        message: "Link deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting link:', error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
