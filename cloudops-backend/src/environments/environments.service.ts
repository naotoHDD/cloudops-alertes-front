import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnvironmentsDto, UpdateEnvironmentsDto } from './environments.dto';

@Injectable()
export class EnvironmentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.environment.findMany({ orderBy: { name: 'asc' } });
  }

  create(dto: CreateEnvironmentsDto) {
    return this.prisma.environment.create({ data: dto });
  }

  async update(id: number, dto: UpdateEnvironmentsDto) {
    const actuel = await this.prisma.environment.findUniqueOrThrow({ where: { id } });
    if (dto.projectId !== undefined && dto.projectId !== actuel.projectId) {
      const applications = await this.prisma.application.count({ where: { environmentId: id } });
      if (applications) throw new ConflictException('Déplace les applications avant de changer de projet.');
    }
    return this.prisma.environment.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.environment.delete({ where: { id } });
  }
}
