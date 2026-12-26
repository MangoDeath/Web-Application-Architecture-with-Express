const app = require('./app');

const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port, error => {
  if (error) {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`API listening at http://localhost:${server.address().port}`);
});
