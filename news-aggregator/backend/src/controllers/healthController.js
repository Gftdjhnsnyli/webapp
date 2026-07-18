const config = require('../config');

function health(req, res) {
  res.json({
    success: true,
    status: 'ok',
    service: 'newsreader-api',
    time: new Date().toISOString(),
    gnewsConfigured: Boolean(config.gnewsApiKey),
  });
}

module.exports = { health };
