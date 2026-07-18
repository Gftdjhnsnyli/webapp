const express = require('express');
const validate = require('../middleware/validate');
const { asyncHandler } = require('../utils/http');
const { newsSearchSchema, newsTopHeadlinesSchema } = require('../utils/schemas');
const controller = require('../controllers/newsController');

const router = express.Router();

router.get('/top-headlines', validate(newsTopHeadlinesSchema, 'query'), asyncHandler(controller.topHeadlines));
router.get('/search', validate(newsSearchSchema, 'query'), asyncHandler(controller.search));

module.exports = router;
