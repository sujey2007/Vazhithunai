const express = require('express'); // 1. Import Express
const dotenv = require('dotenv');

dotenv.config(); // Load environment variables from .env

const app = express(); // 2. Initialize the 'app' variable
const PORT = process.env.PORT || 5000;

// Middleware to parse JSON (crucial for receiving GPS pulses)
app.use(express.json());

// Basic Route for testing
app.get('/', (req, res) => {
    res.send('PulseMTC Backend is Live!');
});

// 3. Now you can call app.listen
app.listen(PORT, () => {
    console.log(`PulseMTC Server running on port ${PORT}`);
});