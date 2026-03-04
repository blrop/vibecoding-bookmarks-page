import Database from 'better-sqlite3';
import path from 'path';

async function addPositionColumn() {
  const dbPath = path.join(process.cwd(), 'database.db');
  const db = new Database(dbPath);

  try {
    // Check if position column exists
    const tableInfo = db.prepare('PRAGMA table_info(links)').all() as any[];
    const hasPosition = tableInfo.some((col: any) => col.name === 'position');

    if (hasPosition) {
      console.log('✅ Position column already exists');
      db.close();
      return;
    }

    console.log('Adding position column to links table...');

    // Add position column with default value
    db.prepare('ALTER TABLE links ADD COLUMN position INTEGER NOT NULL DEFAULT 0').run();

    // Update existing links with sequential positions per user
    const users = db.prepare('SELECT DISTINCT user_id FROM links').all() as { user_id: number }[];

    for (const { user_id } of users) {
      const links = db.prepare('SELECT id FROM links WHERE user_id = ? ORDER BY created_at').all(user_id) as { id: number }[];

      links.forEach((link, index) => {
        db.prepare('UPDATE links SET position = ? WHERE id = ?').run(index, link.id);
      });
    }

    // Create index for better performance
    db.prepare('CREATE INDEX IF NOT EXISTS idx_links_position ON links(user_id, position)').run();

    console.log('✅ Position column added successfully');
    console.log('✅ Existing links updated with positions');
  } catch (error) {
    console.error('❌ Error adding position column:', error);
  } finally {
    db.close();
  }
}

addPositionColumn();
