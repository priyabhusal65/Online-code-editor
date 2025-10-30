const bcrypt = require('bcrypt');
const { User } = require('../../models');

// Create User (admin use)
exports.createUser = async (req, res) => {
  try {
    const { username, email, password, isAdmin, active } = req.body;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      // Ensure boolean handling for admin and active status
      isAdmin: Boolean(isAdmin),
      active: active === undefined ? true : Boolean(active),
    });

    res.status(201).json({ message: 'User created successfully', user });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get All Users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get User by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update User
exports.updateUser = async (req, res) => {
  try {
    const { username, email, password, isAdmin, active } = req.body;

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const updatedFields = {};

    if (username !== undefined) updatedFields.username = username;
    if (email !== undefined) updatedFields.email = email;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updatedFields.password = await bcrypt.hash(password, salt);
    }

    // ✅ Safely handle boolean values from frontend
    if (isAdmin !== undefined) updatedFields.isAdmin = Boolean(isAdmin);
    if (active !== undefined) updatedFields.active = Boolean(active);

    console.log('Updating user →', updatedFields); // Debug log

    await user.update(updatedFields);
    res.json({ message: 'User updated successfully', user });
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ error: err.message });
  }
};


// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
