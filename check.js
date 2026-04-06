const { get, all } = require('./models/db');

async function check() {
  await require('./models/db').getDb();
  console.log('Checking admin user...');
  const user = get('SELECT * FROM users WHERE email = ?', ['admin@demo.com']);
  console.log('Admin user result:', user);
  console.log('User type:', typeof user);
  if (user) {
    console.log('User properties:', Object.keys(user));
    console.log('User status:', user.status);
  }

  const allUsers = all('SELECT id, name, email, role, status FROM users');
  console.log('All users:', allUsers);
}

check().catch(console.error);