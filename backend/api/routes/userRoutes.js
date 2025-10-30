const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
//const {createUser} = require('../controllers/userController')
const validate = require('../../middlewares/validate')
const userSchema = require('../../validations/userValidation')
const updateUserSchema = require('../../validations/updateUserValidation')
const {verifyToken,requireRole} = require('../../middlewares/authMiddleware')

router.post('/', validate(userSchema),userController.createUser);
router.get('/', verifyToken,requireRole('admin'),userController.getUsers);
router.get('/:id',verifyToken,requireRole('admin'),userController.getUserById);
router.put('/:id',verifyToken,requireRole('admin'),validate(updateUserSchema),userController.updateUser);
router.delete('/:id',verifyToken,requireRole('admin'),userController.deleteUser);

module.exports = router;
