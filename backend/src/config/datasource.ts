import 'reflect-metadata';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';

import { User } from '../entities/user.entity';
import { Game } from '../entities/game.entity';
import { Move } from '../entities/move.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',

  host: process.env.DB_HOST,

  port: Number(process.env.DB_PORT),

  username: process.env.DB_USERNAME,

  password: process.env.DB_PASSWORD,

  database: process.env.DB_NAME,

  synchronize: true,

  logging: false,

  entities: [
    User,
    Game,
    Move
  ],

  migrations: [],

  subscribers: [],
});