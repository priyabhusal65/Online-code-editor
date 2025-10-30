const { Collaboration, User, Project } = require('../../models');

// Add collaborator
exports.addCollaborator = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { projectId } = req.params;
    const { email, role } = req.body;
    const currentUserId = req.user.id;

    console.log('Add collaborator request:', { projectId, email, role, currentUserId });

    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.userId !== currentUserId) return res.status(403).json({ error: 'Not authorized' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const existing = await Collaboration.findOne({ where: { projectId, userId: user.id } });
    if (existing) return res.status(400).json({ error: 'Already a collaborator' });

    const validRoles = ['editor', 'viewer'];
    if (!validRoles.includes(role)) return res.status(400).json({ error: 'Invalid role' });

    const collaboration = await Collaboration.create({ projectId, userId: user.id, role });

    res.status(201).json({
      message: 'Collaborator added',
      collaborator: { id: user.id, email: user.email, username: user.username, role: collaboration.role }
    });
  } catch (err) {
    console.error('❌ Error adding collaborator:', err);
    res.status(500).json({ error: err.message });
  }
};



// Get collaborators
exports.getCollaborators = async (req, res) => {
  try {
    const { projectId } = req.params;
    const collaborators = await Collaboration.findAll({
      where: { projectId },
      include: [{ model: User, attributes: ['id', 'username', 'email'] }],
    });
    res.json(collaborators.map(c => ({ id: c.User.id, username: c.User.username, email: c.User.email, role: c.role })));
  } catch (err) {
    console.error('❌ Error fetching collaborators:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update collaborator role
exports.updateRole = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    const collab = await Collaboration.findOne({ where: { projectId, userId } });
    if (!collab) return res.status(404).json({ error: 'Collaboration not found' });

    collab.role = role;
    await collab.save();
    res.json({ message: 'Role updated', collaboration: collab });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Remove collaborator
// ❌ Remove collaborator
exports.removeCollaborator = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const currentUserId = req.user.id;

    // Find the project
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Only the project owner can remove collaborators
    if (project.userId !== currentUserId)
      return res.status(403).json({ error: 'Not authorized to remove collaborators' });

    // Check if the collaboration exists
    const collaboration = await Collaboration.findOne({ where: { projectId, userId } });
    if (!collaboration) return res.status(404).json({ error: 'Collaboration not found' });

    // Remove the collaborator
    await collaboration.destroy();

    res.json({ message: 'Collaborator removed successfully' });
  } catch (err) {
    console.error('❌ Error removing collaborator:', err);
    res.status(500).json({ error: err.message });
  }
};
