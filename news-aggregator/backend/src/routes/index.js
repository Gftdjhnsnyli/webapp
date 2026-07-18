const express = require('express');
const validate = require('../middleware/validate');
const { asyncHandler } = require('../utils/http');
const { newsletterSchema } = require('../utils/schemas');
const { health } = require('../controllers/healthController');
const { subscribe } = require('../controllers/newsletterController');
const authRoutes = require('./authRoutes');
const newsRoutes = require('./newsRoutes');
const articleRoutes = require('./articleRoutes');
const userRoutes = require('./userRoutes');
const adminRoutes = require('./adminRoutes');
const { store } = require('../models/store');
const { sendSuccess } = require('../utils/http');

const router = express.Router();

router.get('/health', health);
router.use('/news', newsRoutes);
router.use('/auth', authRoutes);
router.use('/articles', articleRoutes);
router.get('/categories', (req, res) => {
  const categories = store.read('categories').filter((category) => category.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  return sendSuccess(res, { categories });
});
router.post('/newsletter', validate(newsletterSchema), asyncHandler(subscribe));
router.use(userRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
