import app from './app';
import dotenv from 'dotenv';

import { AppDataSource } from './config/datasource';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

AppDataSource.initialize()
  .then(() => {

    console.log('✅ Database Connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on ${PORT}`);
    });

  })
  .catch((error) => {
    console.error(error);
  });