import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupRoutes } from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[Server] ${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

setupRoutes(app);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('--- GLOBAL BACKEND ERROR ---');
  console.error(`[Time] ${new Date().toISOString()}`);
  console.error(`[Method] ${req.method}`);
  console.error(`[URL] ${req.url}`);
  console.error(`[Body]`, req.body);
  console.error(`[Stack]`, err.stack || err);
  console.error('-----------------------------');

  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error occurred.',
      code: 'INTERNAL_SERVER_ERROR'
    }
  });
});

app.listen(Number(PORT), '127.0.0.1', () => {
  console.log(`[Server] Vantage Backend listening on http://127.0.0.1:${PORT}`);
});
