const express = require('express');
const validate = require('../middleware/validate');
const { asyncHandler } = require('../utils/http');
const { authenticate } = require('../middleware/auth');
const comments = require('../controllers/commentController');
const { articleListSchema } = require('../utils/schemas');
const controller = require('../controllers/articleController');

const router = express.Router();

router.get('/', validate(articleListSchema, 'query'), controller.publicArticles);
router.get('/:slug/comments', comments.list);
router.post('/:slug/comments', authenticate, asyncHandler(comments.create));
router.get('/:slug', asyncHandler(controller.publicArticle));

module.exports = router;
