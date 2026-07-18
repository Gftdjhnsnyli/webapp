const gnewsService = require('../services/gnewsService');

async function topHeadlines(req, res) {
  const result = await gnewsService.topHeadlines(req.query);
  res.json({
    success: true,
    articles: result.articles,
    totalArticles: result.totalArticles,
    cached: result.cached,
  });
}

async function search(req, res) {
  const result = await gnewsService.search(req.query);
  res.json({
    success: true,
    articles: result.articles,
    totalArticles: result.totalArticles,
    cached: result.cached,
  });
}

module.exports = { search, topHeadlines };
