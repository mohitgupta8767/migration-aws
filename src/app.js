import express from 'express';
import itemsRouter from './routes/items.js';
import filesRouter from './routes/files.js';

const app = express();

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'aws-crud-api' });
});

// Items CRUD routes
app.use('/items', itemsRouter);

// File routes (S3 - presigned URLs)
app.use('/files', filesRouter);

export default app;
