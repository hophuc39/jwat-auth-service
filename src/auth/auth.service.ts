import { Injectable } from '@nestjs/common';
import {
  AuthResponse,
  GetUserInfoInput,
  GetUserInfoResponse,
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from 'jwat-protobuf/auth';
import { AuthRepository } from './auth.repository';
@Injectable()
export class AuthService {
  constructor(private authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    return await this.authRepository.register(input);
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    return await this.authRepository.login(input);
  }

  async refreshToken(input: RefreshTokenInput): Promise<AuthResponse> {
    return await this.authRepository.refreshToken(input);
  }

  async getUserInfo(input: GetUserInfoInput): Promise<GetUserInfoResponse> {
    return await this.authRepository.getUserInfo(input);
  }
}
