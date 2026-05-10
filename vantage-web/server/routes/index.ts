import { Express, Router } from 'express';
import { logMealController } from '../controllers/log-meal.controller';

export const setupRoutes = (app: Express) => {
  const apiRouter = Router();

  // POST /api/log-meal
  apiRouter.post('/log-meal', logMealController);

  app.use('/api', apiRouter);
};
