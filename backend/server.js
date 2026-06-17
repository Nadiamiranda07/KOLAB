const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const { sequelize, AssignmentMember, User, StudyGroup } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : '*';

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());

// Password Hashing Helper (SHA256)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Check Database Connection
sequelize.authenticate()
  .then(() => {
    console.log('Database connection has been established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });

// API Endpoints

// 1. Server Status
app.get('/api/server-status', (req, res) => {
  res.json({ serverId: process.env.SERVER_ID || 'Unknown' });
});

// 2. Assignment Members
app.get('/api/assignment-members', async (req, res) => {
  try {
    const members = await AssignmentMember.findAll();
    res.json(members);
  } catch (error) {
    console.error('Error fetching assignment members:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const hashedPassword = hashPassword(password);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Simple session token by encoding user id + timestamp in base64
    const tokenPayload = {
      id: user.id,
      email: user.email,
      timestamp: Date.now()
    };
    const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. Get Groups
app.get('/api/groups', async (req, res) => {
  try {
    const groups = await StudyGroup.findAll({
      order: [['id', 'DESC']]
    });
    res.json(groups);
  } catch (error) {
    console.error('Error fetching study groups:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 6. Create Group
app.post('/api/groups', async (req, res) => {
  try {
    const { course_name, topic, creator_name } = req.body;
    if (!course_name || !topic || !creator_name) {
      return res.status(400).json({ error: 'Course name, topic, and creator name are required' });
    }

    const newGroup = await StudyGroup.create({
      course_name,
      topic,
      creator_name
    });

    res.status(201).json(newGroup);
  } catch (error) {
    console.error('Error creating study group:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Serve static files from the React frontend app
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

// Fallback to index.html for React Router (must be placed after all API endpoints)
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
