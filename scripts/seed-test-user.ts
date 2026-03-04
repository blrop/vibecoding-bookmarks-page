import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

async function seedTestUser() {
  const dbPath = path.join(process.cwd(), 'database.db');
  const schemaPath = path.join(process.cwd(), 'schema.sql');
  const db = new Database(dbPath);

  // Initialize schema if tables don't exist
  try {
    db.prepare('SELECT 1 FROM users LIMIT 1').get();
  } catch {
    console.log('Initializing database schema...');
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      db.exec(schema);
      console.log('✅ Database schema created');
    } else {
      console.error('❌ schema.sql not found at:', schemaPath);
      db.close();
      return;
    }
  }

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Insert test user
    const result = db.prepare(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
    ).run('testuser', 'user@example.com', hashedPassword);

    console.log('✅ Test user created successfully!');
    console.log('Email: user@example.com');
    console.log('Password: password123');
    console.log('User ID:', result.lastInsertRowid);
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      console.log('⚠️  Test user already exists');
    } else {
      console.error('❌ Error creating test user:', error);
    }
  } finally {
    db.close();
  }
}

seedTestUser();
