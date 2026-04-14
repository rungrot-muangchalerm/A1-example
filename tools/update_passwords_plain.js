require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'restaurant_order_system',
    multipleStatements: true,
  });

  const updates = [
    { username: 'admin', password: 'admin' },
    { username: 'staff', password: 'staff' },
    { username: 'cashier', password: 'cashier' },
    { username: 'kitchen', password: 'kitchen' },
    { username: 'customer', password: 'customer' },
  ];

  for (const u of updates) {
    await connection.execute(
      'UPDATE users SET password_hash = ? WHERE username = ?',
      [u.password, u.username]
    );
    console.log(`Updated ${u.username} password to plain text.`);
  }

  await connection.end();
  console.log('All existing user passwords updated to plain text.');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
