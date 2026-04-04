import { db } from '../db/surreal';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, AuthResponse } from '../models/types';
import { RegisterDto, LoginDto } from '../controllers/auth.controller';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export class AuthService {
    public async register(dto: RegisterDto): Promise<AuthResponse> {
        const existingUser = await db.query<User[][]>(
            'SELECT * FROM user WHERE email = $email LIMIT 1',
            { email: dto.email }
        );
        
        if (existingUser[0] && existingUser[0].length > 0) {
            throw new Error('Email already in use');
        }

        const password_hash = await bcrypt.hash(dto.password, 10);
        
        const [createdUser] = await db.query<any[][]>(
            'CREATE user SET email = $email, name = $name, password_hash = $password_hash',
            { email: dto.email, name: dto.name, password_hash }
        );

        const user = createdUser[0] as unknown as User;

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                created_at: user.created_at
            }
        };
    }

    public async login(dto: LoginDto): Promise<AuthResponse> {
        const users = await db.query<any[][]>(
            'SELECT * FROM user WHERE email = $email LIMIT 1',
            { email: dto.email }
        );
        
        if (!users[0] || users[0].length === 0) {
            throw new Error('Invalid credentials');
        }

        const user = users[0][0];
        
        const isMatch = await bcrypt.compare(dto.password, user.password_hash);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                created_at: user.created_at
            }
        };
    }

    public async getProfile(userId: string): Promise<User> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const usersResult = await db.query<any[][]>(
            "SELECT * FROM type::thing('user', $uId)",
            { uId }
        );
        
        const users = usersResult[0]?.[0];
        if (!users) {
            throw new Error('User not found');
        }
        
        // Remove password hash
        const { password_hash, ...profile } = users;
        return profile as User;
    }
}
