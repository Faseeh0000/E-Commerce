import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes/index.js';
import errorHandler from './middleware/error.middleware.js';
import paymentController from './controllers/payment.controller.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);

  app.use(morgan('dev'));


app.post('/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.webhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Ecom API is running' });
});

app.use('/api', routes);

app.use(errorHandler);

export default app;
