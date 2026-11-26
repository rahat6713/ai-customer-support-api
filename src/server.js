import 'dotenv/config';
import express from 'express';
import { createChatRoutes } from './routes/chatRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '100kb' }));
app.use(createChatRoutes());
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Customer Support Intelligence API listening on http://localhost:${port}`);
  });
}

export { app };
