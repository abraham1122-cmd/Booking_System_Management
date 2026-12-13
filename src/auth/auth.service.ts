
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';

import { users } from '../users/users.store.js';

import {
  User,
  UserRole,
} from '../users/entities/user.entity.js';

import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { LogoutDto } from './dto/logout.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  // REGISTER
  async register(dto: RegisterDto) {
    const existingUser = users.find(
      (user) =>
        user.email.toLowerCase() === dto.email.toLowerCase(),
    );

    if (existingUser) {
      throw new ConflictException(
        'Email is already registered',
      );
    }

    const hashedPassword = await bcrypt.hash(
      dto.password,
      10,
    );

    const nextId =
      users.length > 0
        ? Math.max(...users.map((user) => user.id)) + 1
        : 1;

    const newUser: User = {
      id: nextId,
      name: dto.name,
      email: dto.email.toLowerCase(),
      password: hashedPassword,
      role: dto.role ?? UserRole.RENTER,
    };

    users.push(newUser);

    // const tokens = await this.generateTokens(newUser);

    return {
      message: 'Registration successful',
      user: this.getSafeUser(newUser),
      // ...tokens,
    };
  }

  // LOGIN
  async login(dto: LoginDto) {
    const user = users.find(
      (item) => item.email === dto.email.toLowerCase(),
    );

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const tokens = await this.generateTokens(user);

    return {
      message: 'Login successful',
      user: this.getSafeUser(user),
      ...tokens,
    };
  }

  // REFRESH TOKEN
  async refreshTokens(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException(
        'Refresh token is required',
      );
    }

    let payload: {
      sub: number;
      email: string;
      role: UserRole;
    };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken);
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired refresh token',
      );
    }

    const user = users.find(
      (item) => item.id === payload.sub,
    );

    if (!user || user.refreshToken !== refreshToken) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const tokens = await this.generateTokens(user);

    return {
      message: 'Tokens refreshed successfully',
      ...tokens,
    };
  }


 

  //////////logout

  async logout(refreshToken: string) {
  let payload;

  try {
    payload = await this.jwtService.verifyAsync(refreshToken);
  } catch {
    throw new UnauthorizedException(
      'Invalid or expired refresh token',
    );
  }

  const user = users.find(
    (item) => item.id === payload.sub,
  );

  if (!user || user.refreshToken !== refreshToken) {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  user.refreshToken = undefined;

  return {
    message: 'Logout successful',
  };
}

  // // LOGOUT
  // async logout(userId: number) {
  //   const user = users.find(
  //     (item) => item.id === userId,
  //   );

  //   if (!user) {
  //     throw new UnauthorizedException('User not found');
  //   }

  //   user.refreshToken = undefined;

  //   return {
  //     message: 'Logout successful',
  //   };
  // }

  // GENERATE BOTH TOKENS
  private async generateTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(
      payload,
      { expiresIn: '15m' },
    );

    const refreshToken = await this.jwtService.signAsync(
      payload,
      { expiresIn: '7d' },
    );

    user.refreshToken = refreshToken;

    return {
      accessToken,
      refreshToken,
    };
  }

  // RETURN USER WITHOUT PASSWORD OR REFRESH TOKEN
  private getSafeUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
