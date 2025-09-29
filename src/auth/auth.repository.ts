import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RolePermission } from './entities/role-permission.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './entities/role.entity';
import { TokenService } from './token.service';
import {
  AuthResponse,
  GetUserInfoInput,
  GetUserInfoResponse,
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from 'jwat-protobuf/auth';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { Permission } from './entities/permission.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(RolePermission)
    private rolePermissionRepository: Repository<RolePermission>,
    private tokenService: TokenService,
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

    const role = await this.roleRepository.findOne({
      where: {
        name: 'VIEWER',
      },
    });

    const hashed = await bcrypt.hash(input.password, 10);
    const user = this.userRepository.create({
      username: input.username,
      password: hashed,
      fullName: input.fullName,
      roleIds: role?.id ? [role.id] : [],
    });

    await this.userRepository.save(user);

    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      username: user.username,
    });

    const refreshToken = this.tokenService.generateRefreshToken({
      sub: user.id,
    });

    return { accessToken, refreshToken };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({
      where: { username: input.username },
    });

    if (!user) {
      throw new RpcException({
        code: status.UNAUTHENTICATED,
        message: 'Username or password is incorrect',
      });
    }

    const match = await bcrypt.compare(input.password, user.password);
    if (!match) {
      throw new RpcException({
        code: 16,
        message: 'Invalid credentials',
      });
    }

    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      username: user.username,
    });

    const refreshToken = this.tokenService.generateRefreshToken({
      sub: user.id,
    });

    return { accessToken, refreshToken };
  }

  async refreshToken(input: RefreshTokenInput): Promise<AuthResponse> {
    try {
      const payload = this.tokenService.verifyToken(
        'refresh',
        input.refreshToken,
      );

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user) throw new RpcException('User not found');

      const accessToken = this.tokenService.generateAccessToken({
        sub: user.id,
        username: user.username,
      });

      const refreshToken = this.tokenService.generateRefreshToken({
        sub: user.id,
      });

      return { accessToken, refreshToken };
    } catch (e) {
      throw new RpcException('Invalid or expired refresh token');
    }
  }

  async getUserInfo(input: GetUserInfoInput): Promise<GetUserInfoResponse> {
    const user = await this.userRepository.findOne({
      where: {
        id: input.id,
      },
    });

    if (!user) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'User not found',
      });
    }

    let roles: Role[] = [];
    let permissions: Permission[] = [];

    if (user.roleIds?.length) {
      roles = await this.roleRepository.find({
        where: {
          id: In(user.roleIds),
        },
      });

      const rolePermissions = await this.rolePermissionRepository.find({
        where: { roleId: In(user.roleIds) },
        relations: ['permission'],
      });

      permissions = rolePermissions.map((rp) => rp.permission);
    }

    return {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      roles: roles.map((role) => role.name) ?? [],
      permissions: permissions.map((permission) => permission.code) ?? [],
    };
  }
}
