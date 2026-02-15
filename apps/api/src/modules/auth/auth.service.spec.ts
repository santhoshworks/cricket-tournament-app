import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { RefreshToken } from '../../database/entities/refresh-token.entity';
import { User, UserRole } from '../../database/entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let organizationsService: OrganizationsService;
  let jwtService: JwtService;

  const mockUser: Partial<User> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    orgId: '123e4567-e89b-12d3-a456-426614174001',
    email: 'test@example.com',
    passwordHash: 'hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.PLAYER,
    isActive: true,
  };

  const mockOrg = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    name: 'Test Org',
    slug: 'test-org',
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    verifyPassword: jest.fn(),
    updateLastLogin: jest.fn(),
  };

  const mockOrganizationsService = {
    findBySlug: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key: string, defaultValue?: string) => {
      const config: Record<string, string> = {
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '15m',
        JWT_REFRESH_EXPIRES_IN: '7d',
      };
      return config[key] || defaultValue;
    }),
  };

  const mockRefreshTokenRepository = {
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: OrganizationsService, useValue: mockOrganizationsService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: getRepositoryToken(RefreshToken), useValue: mockRefreshTokenRepository },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    organizationsService = module.get<OrganizationsService>(OrganizationsService);
    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      orgSlug: 'test-org',
      email: 'new@example.com',
      password: 'password123',
      firstName: 'Jane',
      lastName: 'Doe',
    };

    it('should register a new user', async () => {
      mockOrganizationsService.findBySlug.mockResolvedValue(mockOrg);
      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(result.user).toBeDefined();
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
      expect(mockUsersService.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if org not found', async () => {
      mockOrganizationsService.findBySlug.mockResolvedValue(null);

      await expect(service.register(registerDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if email exists', async () => {
      mockOrganizationsService.findBySlug.mockResolvedValue(mockOrg);
      mockUsersService.findByEmail.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    const loginDto = { email: 'test@example.com', password: 'password123' };

    it('should login and return tokens', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.verifyPassword.mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result.user).toBeDefined();
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
      expect(mockUsersService.updateLastLogin).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for invalid email', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.verifyPassword.mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for deactivated user', async () => {
      mockUsersService.findByEmail.mockResolvedValue({ ...mockUser, isActive: false });

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('validateJwtPayload', () => {
    it('should return user for valid payload', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await service.validateJwtPayload({
        sub: mockUser.id!,
        email: mockUser.email!,
        orgId: mockUser.orgId!,
        role: mockUser.role!,
      });

      expect(result).toEqual(mockUser);
    });

    it('should return null for invalid user', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      const result = await service.validateJwtPayload({
        sub: 'invalid-id',
        email: 'test@example.com',
        orgId: 'org-id',
        role: UserRole.PLAYER,
      });

      expect(result).toBeNull();
    });
  });
});
