const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'feedbacks.db');
const db = new sqlite3.Database(dbPath);

console.log('=== FEEDBACK DATABASE CONTENTS ===\n');

db.all('SELECT * FROM feedbacks ORDER BY date DESC', [], (err, rows) => {
  if (err) {
    console.error('Error reading database:', err.message);
  } else {
    if (rows.length === 0) {
      console.log('No feedback entries found.');
    } else {
      console.log(`Total feedbacks: ${rows.length}\n`);
      rows.forEach((row, index) => {
        console.log(`--- Feedback #${index + 1} ---`);
        console.log(`ID: ${row.id}`);
        console.log(`Name: ${row.name}`);
        console.log(`Email: ${row.email}`);
        console.log(`Message: ${row.message}`);
        console.log(`Date: ${new Date(row.date).toLocaleString()}`);
        console.log('');
      });
    }
  }
  db.close();
});
