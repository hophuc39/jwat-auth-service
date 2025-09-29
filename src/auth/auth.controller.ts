import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { GrpcMethod } from '@nestjs/microservices';
import {
  GetUserInfoInput,
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from 'jwat-protobuf/auth';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @GrpcMethod('AuthService', 'Login')
  async login(data: LoginInput) {
    return await this.authService.login(data);
  }

  @GrpcMethod('AuthService', 'Register')
  async register(data: RegisterInput) {
    return await this.authService.register(data);
  }

  @GrpcMethod('AuthService', 'RefreshToken')
  async refreshToken(data: RefreshTokenInput) {
    return await this.authService.refreshToken(data);
  }

  @GrpcMethod('AuthService', 'GetUserInfo')
  async getUserInfo(data: GetUserInfoInput) {
    return await this.authService.getUserInfo(data);
  }
}
