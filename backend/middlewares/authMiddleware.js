const jwt = require('jsonwebtoken');
const {Collaboration} = require("../models")

// Verify JWT
exports.verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');

    req.user = decoded; // contains id, email, and role
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired. Please log in again.' });
    }
    res.status(403).json({ message: 'Invalid token.' });
  }
};

// Restrict route to certain roles
exports.requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access forbidden: insufficient privileges.' });
    }
    next();
  };
};

exports.requireCollabRole = (...allowedRoles) => {
  return async (req, res, next) => {
    const { projectId } = req.params;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    // Check if user is owner
    const isOwner = await require('../models').Project.findOne({
      where: { id: projectId, userId }
    });
    if (isOwner) return next(); // owner can do everything

    // Check collaborator role
    const collab = await Collaboration.findOne({ where: { projectId, userId } });
    if (!collab) return res.status(403).json({ message: 'Not a collaborator' });

    if (!allowedRoles.includes(collab.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};
