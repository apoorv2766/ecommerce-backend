import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cookieParser from 'cookie-parser';
import  connectDB  from './src/config/db.js';
import routes from './src/routes/index.js';
import errorHandler from './src/middlewares/errorHandler.js';
import { startWorker } from './src/services/worker.js';

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api', routes);
app.get('/', (req, res) => res.send('E-commerce API up'));
app.use(errorHandler);
const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
    startWorker();
  } catch (err) {
    console.error('Startup error', err);
    process.exit(1);
  }
}

start();
