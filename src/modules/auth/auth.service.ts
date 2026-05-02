import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const user = await this.users.create(dto.email, dto.password, dto.companyName);
    return this.buildTokenResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await this.users.validatePassword(user, dto.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.buildTokenResponse(user);
  }

  private buildTokenResponse(user: {
    _id: { toString: () => string };
    email: string;
    companyName?: string | null;
  }) {
    const access_token = this.jwt.sign({
      sub: user._id.toString(),
      email: user.email,
    });
    return {
      access_token,
      user: {
        id: user._id.toString(),
        email: user.email,
        companyName: user.companyName?.trim() || null,
      },
    };
  }
}
