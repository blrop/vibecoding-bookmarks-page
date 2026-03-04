import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import path from 'path';

async function addSecondUser() {
  const dbPath = path.join(process.cwd(), 'database.db');
  const db = new Database(dbPath);

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('password456', 10);

    // Insert second test user
    const result = db.prepare(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
    ).run('seconduser', 'user2@example.com', hashedPassword);

    console.log('✅ Second test user created successfully!');
    console.log('Email: user2@example.com');
    console.log('Password: password456');
    console.log('Username: seconduser');
    console.log('User ID:', result.lastInsertRowid);
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      console.log('⚠️  User already exists');
    } else {
      console.error('❌ Error creating user:', error);
    }
  } finally {
    db.close();
  }
}

addSecondUser();
