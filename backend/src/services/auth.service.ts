import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { AppDataSource } from '../config/datasource';
import { User } from '../entities/user.entity';

import { SignupDto } from '../dto/auth/signup.dto';
import { LoginDto } from '../dto/auth/login.dto';

import { generateToken } from '../utils/jwt';
import { AppError } from '../exceptions/AppError';

export class AuthService {
  private readonly userRepository: Repository<User>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  async signup(signupDto: SignupDto) {
    const username = signupDto.username.trim();
    const email = signupDto.email.trim().toLowerCase();
    const password = signupDto.password.trim();

    const existingUser = await this.userRepository.findOne({
      where: [
        { email },
        { username }
      ]
    });

    if (existingUser) {
      throw new AppError(
            409,
            'User already exists'
        );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      username,
      email,
      password: hashedPassword
    });

    await this.userRepository.save(user);

    const token = generateToken(user.id);

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        rating: user.rating,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    };
  }

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    const password = loginDto.password.trim();

    const user = await this.userRepository.findOne({
      where: {
        email
      }
    });

    if (!user) {
      throw new AppError(
            401,
            'Invalid email or password'
        );
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      throw new AppError(
            401,
            'Invalid email or password'
        );
    }
    

    const token = generateToken(user.id);

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        rating: user.rating,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    };
  }

  async getCurrentUser(userId: string) {

        const user = await this.userRepository.findOne({
            where: {
                id: userId
            }
        });

        if (!user) {
            throw new AppError(
                404,
                'User not found'
            );
        }

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            rating: user.rating,
            avatar: user.avatar,
            createdAt: user.createdAt
        };

    }
}
