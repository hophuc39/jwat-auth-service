import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { AuthResponse, LoginInput, RegisterInput } from 'proto/auth';
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const existingUser = await this.userRepository.findOne({
      where: { username: input.username },
    });
    if (existingUser) {
      throw new RpcException({
        code: 6,
        message: 'Username already exists',
      });
    }

    const hashed = await bcrypt.hash(input.password, 10);
    const user = this.userRepository.create({
      username: input.username,
      password: hashed,
      fullName: input.fullName,
    });

    await this.userRepository.save(user);

    const token = this.jwtService.sign({ sub: user.id });
    return { userId: user.id, token };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({
      where: { username: input.username },
    });

    if (!user) {
      throw new RpcException('Invalid credentials');
    }

    const match = await bcrypt.compare(input.password, user.password);
    if (!match) {
      throw new RpcException({
        code: 16,
        message: 'Invalid credentials',
      });
    }

    const token = this.jwtService.sign({ sub: user.id });
    return { userId: user.id, token };
  }
}
