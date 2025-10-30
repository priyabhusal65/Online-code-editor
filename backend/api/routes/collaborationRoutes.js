const express = require('express');
const router = express.Router();
const collaborationController = require('../controllers/collaborationController');
const { verifyToken , requireCollabRole} = require('../../middlewares/authMiddleware');

// Apply JWT middleware to all routes
//router.use(verifyToken);

// Add collaborator
router.post('/:projectId', verifyToken ,collaborationController.addCollaborator);

// Get all collaborators
router.get('/:projectId', verifyToken ,requireCollabRole('viewer','editor'),collaborationController.getCollaborators);

// Update collaborator role
router.put('/:projectId/:userId', verifyToken ,requireCollabRole('editor'),collaborationController.updateRole);

// Remove collaborator
router.delete('/:projectId/:userId', verifyToken, collaborationController.removeCollaborator);

module.exports = router;
