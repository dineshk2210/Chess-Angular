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

  @ManyToOne(() => User, user => user.whiteGames, {
    eager: true
  })
  @JoinColumn({
    name: 'white_player_id',
  })
  whitePlayer!: User;

  @ManyToOne(() => User, user => user.blackGames, {
    eager: true
  })
  @JoinColumn({
    name: 'black_player_id',
  })
  blackPlayer!: User;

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
  currentTurn!: PlayerColor;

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

  @Column({
    nullable: true,
  })
  localHistoryId?: string;

  @Column({
    nullable: true,
  })
  localWhitePlayerName?: string;

  @Column({
    nullable: true,
  })
  localBlackPlayerName?: string;

  @Column({
    nullable: true,
  })
  localWinnerName?: string;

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
