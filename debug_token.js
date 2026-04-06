const jwt = require('jsonwebtoken');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzc1NDkxMTc2LCJleHAiOjE3NzU1Nzc1NzZ9.yvSWOwgqXsd1f640FcnDJ4FoOqUdDV8kLkpgK-loGfU';

try {
  const decoded = jwt.verify(token, 'default_secret');
  console.log('Decoded token:', decoded);
} catch (e) {
  console.log('Error:', e.message);
}