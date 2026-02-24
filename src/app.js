require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { syncDatabase } = require('./models');

const app = express();
app.use(express.json());
app.disable('x-powered-by');

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/docs.json', (req, res) => res.json(swaggerSpec));

app.use('/auth', require('./routes/auth'));
app.use('/users', require('./routes/users'));
app.use('/tickets', require('./routes/tickets'));
app.use('/comments', require('./routes/comments'));

app.get('/', (req, res) => res.json({ message: 'Support Ticket Management API', docs: '/docs' }));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

syncDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger docs → http://localhost:${PORT}/docs`);
  });
}).catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});

module.exports = app;
