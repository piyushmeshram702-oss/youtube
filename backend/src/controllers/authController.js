const { getUserByEmail, createUser, getUserById, getUserWithPassword } = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}

// Register new user
async function register(request, reply) {
  try {
    const { name, email, password } = request.body;

    // Check if user exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return reply.code(400).send({ 
        error: 'Email already registered' 
      });
    }

    // Create user
    const user = createUser(name, email, password);

    // Generate token
    const token = generateToken(user);

    reply.code(201).send({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    reply.code(500).send({ error: 'Registration failed', message: error.message });
  }
}

// Login user
async function login(request, reply) {
  try {
    const { email, password } = request.body;

    // Find user
    const user = getUserByEmail(email);
    if (!user) {
      return reply.code(401).send({ 
        error: 'Invalid credentials' 
      });
    }

    // Check password
    const userWithPassword = getUserWithPassword(user.id);
    const isMatch = bcrypt.compareSync(password, userWithPassword.password);
    if (!isMatch) {
      return reply.code(401).send({ 
        error: 'Invalid credentials' 
      });
    }

    // Generate token
    const token = generateToken(user);

    reply.send({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    reply.code(500).send({ error: 'Login failed', message: error.message });
  }
}

// Get current user
async function getCurrentUser(request, reply) {
  try {
    const user = getUserById(request.user.userId);
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }
    reply.send({ user });
  } catch (error) {
    reply.code(500).send({ error: 'Failed to fetch user', message: error.message });
  }
}

module.exports = { register, login, getCurrentUser };
