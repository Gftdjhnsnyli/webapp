const express = require('express');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../utils/http');
const { adminPayloadSchema, paginationSchema } = require('../utils/schemas');
const controller = require('../controllers/adminController');
const articleController = require('../controllers/articleController');

const router = express.Router();
router.use(requireAdmin);

router.get('/stats', controller.stats);
router.get('/settings', controller.getSettings);
router.patch('/settings', validate(adminPayloadSchema), controller.updateSettings);

const resources = ['categories', 'users', 'comments', 'sources', 'newsletter', 'reports', 'advertisements'];
for (const resource of resources) {
  router.get(`/${resource}`, validate(paginationSchema, 'query'), (req, res) => controller.list(req, res, resource));
  router.post(`/${resource}`, validate(adminPayloadSchema), asyncHandler((req, res) => controller.create(req, res, resource)));
  router.get(`/${resource}/:id`, (req, res) => controller.get(req, res, resource));
  router.patch(`/${resource}/:id`, validate(adminPayloadSchema), asyncHandler((req, res) => controller.update(req, res, resource)));
  router.delete(`/${resource}/:id`, (req, res) => controller.remove(req, res, resource));
}

router.get('/articles', validate(paginationSchema, 'query'), (req, res) => controller.list(req, res, 'articles'));
router.post('/articles', validate(adminPayloadSchema), articleController.createAdminArticle);
router.get('/articles/:id', (req, res) => controller.get(req, res, 'articles'));
router.patch('/articles/:id', validate(adminPayloadSchema), articleController.updateAdminArticle);
router.delete('/articles/:id', articleController.deleteAdminArticle);

module.exports = router;
