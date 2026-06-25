import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import { Game } from './game.entity';

@Entity('moves')
export class Move {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(
    () => Game,
    game => game.moves,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({
    name: 'game_id',
  })
  game!: Game;

  @Column()
  moveNumber!: number;

  @Column()
  from!: string;

  @Column()
  to!: string;

  @Column()
  san!: string;

  @Column('text')
  fenAfterMove!: string;

  @Column()
  player!: string;

  @CreateDateColumn()
  createdAt!: Date;
}