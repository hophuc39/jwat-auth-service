import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  verifyToken(type: 'access' | 'refresh', token: string) {
    return this.jwtService.verify(token, {
      secret: Buffer.from(
        type == 'access'
          ? (this.configService.get<string>('jwt.accessTokenSecret') as string)
          : (this.configService.get<string>(
              'jwt.refreshTokenSecret',
            ) as string),
        'base64url',
      ),
    });
  }

  generateAccessToken(payload: any) {
    return this.jwtService.sign(payload, {
      expiresIn: '30m',
      algorithm: 'HS256',
      secret: Buffer.from(
        this.configService.get<string>('jwt.accessTokenSecret') as string,
        'base64url',
      ),
    });
  }

  generateRefreshToken(payload: any) {
    return this.jwtService.sign(payload, {
      expiresIn: '1d',
      algorithm: 'HS256',
      secret: Buffer.from(
        this.configService.get<string>('jwt.refreshTokenSecret') as string,
        'base64url',
      ),
    });
  }
}
