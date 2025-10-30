const { Project, File, Collaboration, User } = require('../../models');

// Create Project with default files
exports.createProject = async (req, res) => {
  try {
    const { title } = req.body;
    const userId = req.user.id;

    if (!title) return res.status(400).json({ error: 'Project title is required' });

    const project = await Project.create({ title, userId });

    const defaultFiles = [
      { projectId: project.id, filename: 'index.html', type: 'html', code: '<!-- Start coding here -->' },
      { projectId: project.id, filename: 'style.css', type: 'css', code: '/* CSS styles here */' },
      { projectId: project.id, filename: 'script.js', type: 'js', code: '// JavaScript code here' },
    ];

    await File.bulkCreate(defaultFiles);

    res.status(201).json({ message: 'Project created', project });
  } catch (err) {
    console.error('❌ Error creating project:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all projects (owned + collaborated)
exports.getProjects = async (req, res) => {
  try {
    const userId = req.user.id;

    // Owned projects
    const ownedProjects = await Project.findAll({ where: { userId } });

    // Collaborated projects
    const collaborations = await Collaboration.findAll({
      where: { userId },
      include: [{ model: Project }],
    });

    const collabProjects = collaborations.map(c => c.Project);

    // Combine and remove duplicates
    const projects = [...ownedProjects, ...collabProjects];

    res.json(projects);
  } catch (err) {
    console.error('❌ Error fetching projects:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update project
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    const project = await Project.findByPk(id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    project.title = title || project.title;
    await project.save();

    res.json({ message: 'Project updated', project });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByPk(id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    await project.destroy();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
