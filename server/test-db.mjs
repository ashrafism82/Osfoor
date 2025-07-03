
import { db } from './db.js';
console.log('Testing database connection...');
try {
  const result = await db.execute('SELECT 1 as test');
  console.log('Database connection successful:', result);
} catch (error) {
  console.error('Database connection failed:', error.message);
}

