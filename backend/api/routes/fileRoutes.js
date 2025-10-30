const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');

// Get all files
router.get('/:projectId', fileController.getFilesByProject);

// Update file
router.put('/:id', fileController.updateFile);

router.post('/:projectId',fileController.createDefaultFiles)

// Get single file by ID
//router.get('/:id', fileController.getFileById);


// Delete file
// router.delete('/:id', fileController.deleteFile);

module.exports = router;
