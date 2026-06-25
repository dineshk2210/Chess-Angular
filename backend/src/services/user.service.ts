import { Repository } from 'typeorm';

import { AppDataSource } from '../config/datasource';

import { User } from '../entities/user.entity';

import { AppError } from '../exceptions/AppError';

export class UserService {

    private readonly userRepository: Repository<User>;

    constructor() {

        this.userRepository =
            AppDataSource.getRepository(User);

    }

    async getProfile(userId: string) {

        const user = await this.userRepository.findOne({

            where: {
                id: userId,
            },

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

            avatar: user.avatar,

            rating: user.rating,

            isOnline: user.isOnline,

            createdAt: user.createdAt,

        };

    }

    async getAllUsers(currentUserId: string) {

        const users = await this.userRepository.find({
            order: {
                username: 'ASC',
            },
        });

        return users
            .filter(user => user.id !== currentUserId)
            .map(user => ({
                id: user.id,
                username: user.username,
                avatar: user.avatar,
                rating: user.rating,
                isOnline: user.isOnline,
            }));
    }

    async getUserById(userId: string) {

        const user = await this.userRepository.findOne({
            where: {
                id: userId,
            },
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
            avatar: user.avatar,
            rating: user.rating,
            isOnline: user.isOnline,
            createdAt: user.createdAt,
        };
    }

}