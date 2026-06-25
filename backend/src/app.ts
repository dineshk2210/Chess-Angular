// const express = require('express');
// const cors = require('cors');

// const gameRoutes = require('./routes/game.routes');

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.use('/api/games', gameRoutes);

// module.exports = app;

import express from 'express';
import cors from 'cors';
import { errorMiddleware } from './middleware/error.middleware';

import authRoutes from './routes/auth.routes';
import gameRoutes from './routes/game.routes';
import userRoutes from './routes/user.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/users', userRoutes);

app.use(errorMiddleware);

export default app;