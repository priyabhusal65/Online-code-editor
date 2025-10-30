const { File } = require('../../models');

// Get all files for a project
exports.getFilesByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const files = await File.findAll({ 
      where: { projectId },
      attributes: ['id', 'type', 'code'] // only return needed fields
    });
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Update file content (when user types in editor)
exports.updateFile = async (req, res) => {
  try {
    const { id } = req.params; // file ID
    const { code } = req.body;

    const file = await File.findByPk(id);
    if (!file) return res.status(404).json({ error: 'File not found' });

    file.code = code;
    await file.save();

    res.json({ message: 'File saved successfully', file });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createDefaultFiles = async (req, res) => {
  try {
    const { projectId } = req.params;
    const defaultFiles = [
      { projectId, filename: 'index.html', type: 'html', code: '<!-- Start coding here -->' },
      { projectId, filename: 'style.css', type: 'css', code: '/* Add styles here */' },
      { projectId, filename: 'script.js', type: 'js', code: '// Write JavaScript here' }
    ];

    // Remove old files
    await File.destroy({ where: { projectId } });

    // Create new files
    const files = await File.bulkCreate(defaultFiles, { returning: true });

    // Return the created files with IDs
    res.status(201).json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

