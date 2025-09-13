const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const dbPath = path.join(__dirname, 'feedbacks.db');

// Create database connection
const db = new sqlite3.Database(dbPath);

// Initialize database tables
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS feedbacks (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        date TEXT NOT NULL
      )
    `;

    db.run(createTableQuery, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
        reject(err);
      } else {
        console.log('Feedbacks table created or already exists.');
        resolve();
      }
    });
  });
}

// Initialize database on module load
let dbReady = false;
const dbPromise = new Promise((resolve, reject) => {
  db.on('open', () => {
    console.log('Connected to SQLite database.');
    initializeDatabase()
      .then(() => {
        dbReady = true;
        resolve();
      })
      .catch(reject);
  });

  db.on('error', (err) => {
    console.error('Database connection error:', err.message);
    reject(err);
  });
});

// Insert feedback into database
function insertFeedback(feedback, callback) {
  const { id, name, email, message, date } = feedback;
  const insertQuery = `
    INSERT INTO feedbacks (id, name, email, message, date)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(insertQuery, [id, name, email, message, date], function(err) {
    if (err) {
      console.error('Error inserting feedback:', err.message);
      callback(err, null);
    } else {
      console.log(`Feedback inserted with ID: ${this.lastID}`);
      callback(null, this.lastID);
    }
  });
}

// Get all feedbacks from database
function getAllFeedbacks(callback) {
  const selectQuery = 'SELECT * FROM feedbacks ORDER BY date DESC';

  db.all(selectQuery, [], (err, rows) => {
    if (err) {
      console.error('Error retrieving feedbacks:', err.message);
      callback(err, null);
    } else {
      callback(null, rows);
    }
  });
}

// Migrate existing JSON data to database
function migrateJSONData(jsonData, callback) {
  if (!jsonData || jsonData.length === 0) {
    console.log('No data to migrate.');
    return callback(null);
  }

  const insertPromises = jsonData.map(feedback => {
    return new Promise((resolve, reject) => {
      insertFeedback(feedback, (err, id) => {
        if (err) reject(err);
        else resolve(id);
      });
    });
  });

  Promise.all(insertPromises)
    .then(() => {
      console.log(`Migrated ${jsonData.length} feedbacks to database.`);
      callback(null);
    })
    .catch(err => {
      console.error('Error migrating data:', err);
      callback(err);
    });
}

// Close database connection
function closeDatabase() {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
  });
}

module.exports = {
  insertFeedback,
  getAllFeedbacks,
  migrateJSONData,
  closeDatabase
};
