import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  members() {
    return this.prisma.projectMember.findMany({ orderBy: { joinedAt: 'desc' } });
  }

  addMember(userId: number, projectId: number) {
    return this.prisma.projectMember.create({ data: { userId, projectId } });
  }

  removeMember(id: number) {
    return this.prisma.projectMember.delete({ where: { id } });
  }

  findAll() {
    return this.prisma.project.findMany({ include: { team: true }, orderBy: { createdAt: 'desc' } });
  }

  create(dto: CreateProjectDto) {
    return this.prisma.project.create({ data: dto, include: { team: true } });
  }

  update(id: number, dto: UpdateProjectDto) {
    return this.prisma.project.update({ where: { id }, data: dto, include: { team: true } });
  }

  async remove(id: number) {
    await this.prisma.project.delete({ where: { id } });
    return { id, message: 'Projet supprimé avec succès' };
  }
}
