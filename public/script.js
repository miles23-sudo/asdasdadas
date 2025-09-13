document.addEventListener('DOMContentLoaded', () => {
  const feedbackForm = document.getElementById('feedbackForm');
  const feedbackList = document.getElementById('feedbackList');
  const sortSelect = document.getElementById('sortSelect');
  const adminToggleBtn = document.getElementById('adminToggleBtn');

  let isAdmin = false;
  let feedbacks = [];

  // Fetch and display feedbacks
  async function fetchFeedbacks() {
    try {
      const response = await fetch('/api/feedback');
      feedbacks = await response.json();
      displayFeedbacks();
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
    }
  }

  // Display feedbacks
  function displayFeedbacks() {
    feedbackList.innerHTML = '';
    const sortedFeedbacks = sortFeedbacks(feedbacks);
    sortedFeedbacks.forEach(feedback => {
      const li = document.createElement('li');
      li.innerHTML = `
        <strong>${feedback.name}</strong> (${feedback.email})<br>
        <em>${new Date(feedback.date).toLocaleString()}</em><br>
        ${feedback.message}
      `;
      feedbackList.appendChild(li);
    });
  }

  // Sort feedbacks
  function sortFeedbacks(feedbacks) {
    const sortBy = sortSelect.value;
    return [...feedbacks].sort((a, b) => {
      switch (sortBy) {
        case 'date_desc':
          return new Date(b.date) - new Date(a.date);
        case 'date_asc':
          return new Date(a.date) - new Date(b.date);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });
  }

  // Submit feedback
  feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(feedbackForm);
    const feedback = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message')
    };

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(feedback)
      });

      if (response.ok) {
        alert('Feedback submitted successfully!');
        feedbackForm.reset();
        fetchFeedbacks();
      } else {
        alert('Error submitting feedback. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error submitting feedback. Please try again.');
    }
  });

  // Sort change
  sortSelect.addEventListener('change', displayFeedbacks);

  // Admin toggle
  adminToggleBtn.addEventListener('click', () => {
    const password = prompt('Enter admin password:');
    if (password === 'admin123') { // Simple password for demo
      isAdmin = !isAdmin;
      adminToggleBtn.textContent = isAdmin ? 'Exit Admin View' : 'Admin View';
      // In admin view, show all feedbacks; otherwise, limit to recent ones
      if (isAdmin) {
        displayFeedbacks();
      } else {
        displayFeedbacks();
      }
    } else {
      alert('Incorrect password.');
    }
  });

  // Initial load
  fetchFeedbacks();
});
