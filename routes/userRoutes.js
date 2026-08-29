const express = require('express');
const { register, login, getDetails, updateProfile } = require('../controllers/userController');

// ✅ Extract the FUNCTION from the OBJECT
const { authenticate } = require('../middleware/authMiddleware'); 

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/getDetails', authenticate, getDetails);
router.put('/updateProfile/:userId', authenticate, updateProfile);

module.exports = router;