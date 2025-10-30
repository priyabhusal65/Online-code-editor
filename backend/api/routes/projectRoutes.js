const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { verifyToken } = require('../../middlewares/authMiddleware');

// Create a new project
router.post('/',verifyToken, projectController.createProject);

// Get all projects
router.get('/',verifyToken, projectController.getProjects);

// Update a project by ID
router.put('/:id',verifyToken, projectController.updateProject);

// Delete a project by ID
router.delete('/:id',verifyToken, projectController.deleteProject);

module.exports = router;
