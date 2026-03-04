import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'database.db');
const schemaPath = path.join(process.cwd(), 'schema.sql');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dbExists = fs.existsSync(dbPath);
    db = new Database(dbPath);

    // Initialize schema if database is new
    if (!dbExists) {
      console.log('Initializing database schema...');
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf-8');
        db.exec(schema);
        console.log('Database schema created successfully');
      } else {
        console.warn('schema.sql not found at:', schemaPath);
      }
    }
  }

  return db;
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
