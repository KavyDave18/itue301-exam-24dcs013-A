const express = require('express');
const { listHubs, toggleHub } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', listHubs);
router.patch('/:id', authGuard, authorize('agent'), toggleHub);

module.exports = router;
