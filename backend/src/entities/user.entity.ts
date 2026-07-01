import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { Game } from './game.entity';
import { AuthProvider } from '../enums/auth-provider.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    unique: true,
  })
  username!: string;

  @Column({
    unique: true,
  })
  email!: string;

  @Column()
  password!: string;

  // @Column({
  //   type: 'enum',
  //   enum: AuthProvider,
  //   default: AuthProvider.LOCAL,
  // })
  // provider!: AuthProvider;

  @Column({
    nullable: true,
  })
  avatar?: string;

  @Column({
    default: 1200,
  })
  rating!: number;

  @Column({
    default: false,
  })
  isOnline!: boolean;

  @OneToMany(() => Game, game => game.whitePlayer)
  whiteGames!: Game[];

  @OneToMany(() => Game, game => game.blackPlayer)
  blackGames!: Game[];

  @OneToMany(() => Game, game => game.winner)
  wonGames!: Game[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}