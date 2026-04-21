const jwt = require('jsonwebtoken');

async function authenticate(request, reply) {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      return reply.code(401).send({ 
        error: 'Authentication required',
        message: 'No authorization header provided' 
      });
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return reply.code(401).send({ 
        error: 'Authentication required',
        message: 'No token provided' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    request.user = decoded;
    
  } catch (error) {
    console.error('Auth Error:', error.message);
    return reply.code(401).send({ 
      error: 'Invalid token',
      message: error.message || 'Authentication failed' 
    });
  }
}

function authorize(...roles) {
  return async (request, reply) => {
    if (!roles.includes(request.user.role)) {
      return reply.code(403).send({ 
        error: 'Forbidden',
        message: 'Insufficient permissions' 
      });
    }
  };
}

module.exports = { authenticate, authorize };
