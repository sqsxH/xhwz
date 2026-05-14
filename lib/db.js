import { sql } from '@vercel/postgres';

export async function initDB() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email VARCHAR(100),
      role VARCHAR(20) DEFAULT 'user',
      ip VARCHAR(50),
      device_info TEXT,
      location_info TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS candidates (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      photo_data TEXT,
      submitted_by INTEGER REFERENCES users(id),
      submitter_username VARCHAR(50),
      status VARCHAR(20) DEFAULT 'pending',
      consent_confirmed BOOLEAN DEFAULT false,
      submission_ip VARCHAR(50),
      submission_device TEXT,
      submission_location TEXT,
      admin_note TEXT,
      vote_count INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      reviewed_at TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS votes (
      id SERIAL PRIMARY KEY,
      candidate_id INTEGER REFERENCES candidates(id),
      user_id INTEGER REFERENCES users(id),
      vote_ip VARCHAR(50),
      vote_device TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(candidate_id, user_id)
    )
  `;
}

export { sql };
