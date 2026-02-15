import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationsService } from './organizations.service';
import { Organization } from '../../database/entities/organization.entity';

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let repository: Repository<Organization>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        {
          provide: getRepositoryToken(Organization),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
    repository = module.get<Repository<Organization>>(getRepositoryToken(Organization));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an organization', async () => {
      const dto = { name: 'Test Org', slug: 'test-org' };
      const org = { id: 'uuid-123', ...dto, isActive: true };

      mockRepository.create.mockReturnValue(org);
      mockRepository.save.mockResolvedValue(org);

      const result = await service.create(dto);

      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(org);
      expect(result).toEqual(org);
    });
  });

  describe('findBySlug', () => {
    it('should return organization by slug', async () => {
      const org = { id: 'uuid-123', slug: 'test-org', name: 'Test Org' };
      mockRepository.findOne.mockResolvedValue(org);

      const result = await service.findBySlug('test-org');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { slug: 'test-org' },
      });
      expect(result).toEqual(org);
    });

    it('should return null if not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findBySlug('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all active organizations', async () => {
      const orgs = [
        { id: 'uuid-1', name: 'Org 1', isActive: true },
        { id: 'uuid-2', name: 'Org 2', isActive: true },
      ];
      mockRepository.find.mockResolvedValue(orgs);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({ where: { isActive: true } });
      expect(result).toEqual(orgs);
    });
  });

  describe('update', () => {
    it('should update an organization', async () => {
      const dto = { name: 'Updated Org' };
      const org = { id: 'uuid-123', name: 'Updated Org', slug: 'test-org' };

      mockRepository.update.mockResolvedValue({ affected: 1 });
      mockRepository.findOne.mockResolvedValue(org);

      const result = await service.update('uuid-123', dto);

      expect(mockRepository.update).toHaveBeenCalledWith('uuid-123', dto);
      expect(result).toEqual(org);
    });
  });
});
