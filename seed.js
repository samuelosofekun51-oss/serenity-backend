require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, initDB } = require('./src/db');

const seed = async () => {
  await initDB();

  const email = process.env.ADMIN_EMAIL || 'admin@serenity.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@1234';
  const hash = await bcrypt.hash(password, 12);

  try {
    await pool.query(
      `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = $2`,
      [email, hash]
    );
    console.log(`✅ Admin seeded: ${email}`);
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await pool.end();
  }
};

seed();
