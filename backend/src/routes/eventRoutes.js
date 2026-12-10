const express = require('express');
const eventController = require('../controllers/eventController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All event endpoints require a valid JWT
router.use(authenticate);

router.get('/', eventController.listEvents);
router.get('/search', eventController.searchEvents);
router.post('/', authorize('admin'), eventController.createEvent);
router.put('/:id', authorize('admin'), eventController.updateEvent);
router.delete('/:id', authorize('admin'), eventController.deleteEvent);

module.exports = router;
