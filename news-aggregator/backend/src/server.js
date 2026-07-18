const app = require('./app');
const config = require('./config');
const { seedAdmin } = require('./services/seedService');

async function start() {
  if (config.nodeEnv === 'production' && config.jwtSecret === 'newsreader-development-secret-change-me') {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  await seedAdmin();
  const server = app.listen(config.port, () => {
    console.log(`NewsReader API listening on port ${config.port}`);
  });
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${config.port} is already in use. Stop the existing NewsReader API process and try again.`);
    } else {
      console.error(error);
    }
    process.exitCode = 1;
  });
}

start().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
