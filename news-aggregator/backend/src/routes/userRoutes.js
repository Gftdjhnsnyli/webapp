const express = require('express');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../utils/http');
const { paginationSchema, profileSchema } = require('../utils/schemas');
const controller = require('../controllers/userController');
const reportController = require('../controllers/reportController');

const router = express.Router();
router.use(authenticate);

router.get('/bookmarks', validate(paginationSchema, 'query'), controller.getBookmarks);
router.post('/bookmarks', asyncHandler(controller.addBookmark));
router.delete('/bookmarks/:id', asyncHandler(controller.removeBookmark));
router.get('/history', validate(paginationSchema, 'query'), controller.getHistory);
router.post('/history', asyncHandler(controller.addHistory));
router.delete('/history', controller.clearHistory);
router.delete('/history/:id', asyncHandler(controller.deleteHistoryItem));
router.get('/profile', controller.getProfile);
router.patch('/profile', validate(profileSchema), controller.updateProfile);
router.post('/reports', asyncHandler(reportController.create));

module.exports = router;
