const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { insertFeedback, getAllFeedbacks, migrateJSONData } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const feedbackFile = path.join(__dirname, 'feedbacks.json');

// Function to initialize database and migrate data
async function initializeApp() {
  try {
    // Read existing JSON data
    const existingFeedbacks = (() => {
      try {
        if (!fs.existsSync(feedbackFile)) {
          fs.writeFileSync(feedbackFile, JSON.stringify([]));
        }
        const data = fs.readFileSync(feedbackFile);
        return JSON.parse(data);
      } catch (err) {
        console.error('Error reading feedbacks:', err);
        return [];
      }
    })();

    // Wait for database to be ready, then migrate data
    await new Promise((resolve, reject) => {
      migrateJSONData(existingFeedbacks, (err) => {
        if (err) {
          console.error('Migration failed:', err);
          reject(err);
        } else {
          console.log('Migration completed.');
          resolve();
        }
      });
    });

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Failed to initialize application:', error);
    process.exit(1);
  }
}

// Initialize the application
initializeApp();

// API endpoint to submit feedback
app.post('/api/feedback', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const newFeedback = {
    id: Date.now(),
    name,
    email,
    message,
    date: new Date().toISOString()
  };
  insertFeedback(newFeedback, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to save feedback.' });
    }
    res.status(201).json({ message: 'Feedback submitted successfully.' });
  });
});

// API endpoint to get all feedbacks
app.get('/api/feedback', (req, res) => {
  getAllFeedbacks((err, feedbacks) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve feedbacks.' });
    }
    res.json(feedbacks);
  });
});
