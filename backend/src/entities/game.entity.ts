import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from './user.entity';
import { Move } from './move.entity';

import { PlayerColor } from '../enums/player-color.enum';
import { GameStatus } from '../enums/game-status.enum';

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'user_id',
    type: 'uuid',
    nullable: true,
  })
  userId?: string;

  @ManyToOne(() => User, user => user.wonGames, {
    nullable: true,
    eager: true,
  })
  @JoinColumn({
    name: 'winner_id',
  })
  winner?: User;

  @Column({
    type: 'enum',
    enum: PlayerColor,
    default: PlayerColor.WHITE,
  })
  winnerColorPiece!: PlayerColor;

  @Column({
    type: 'enum',
    enum: GameStatus,
    default: GameStatus.ACTIVE,
  })
  status!: GameStatus;

  @Column('text')
  fen!: string;

  @Column({
    default: 10,
  })
  initialTime!: number;

  @Column({
    default: 600,
  })
  whiteRemainingTime!: number;

  @Column({
    default: 600,
  })
  blackRemainingTime!: number;

  @Column({
    default: false,
  })
  isLocalGame!: boolean;

  // @Column({
  //   nullable: true,
  // })
  // localHistoryId?: string;

  @Column({
    nullable: true,
  })
  whitePlayerName?: string;

  @Column({
    nullable: true,
  })
  blackPlayerName?: string;

  @Column({
    nullable: true,
  })
  winnerName?: string;

  @Column({
    nullable: true,
  })
  resultType?: string;

  @Column({
    default: 0,
  })
  duration!: number;

  @Column({
    default: 0,
  })
  ratingChange!: number;

  @OneToMany(
    () => Move,
    move => move.game,
    {
      cascade: true,
    }
  )
  moves!: Move[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
