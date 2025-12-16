import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  database: process.env.DATABASE_NAME || 'sitealike',
  user: process.env.DATABASE_USER || 'dev',
  password: process.env.DATABASE_PASSWORD || 'devpassword',
});

async function migrate() {
  console.log('Starting database migration...');
  
  const client = await pool.connect();
  
  try {
    // Read and execute the schema SQL
    const schemaPath = path.join(__dirname, '../init-db.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    await client.query(schema);
    
    console.log('✅ Database migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch(() => process.exit(1));
