import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly relations = { server: { select: { id: true, name: true } }, environment: true };

  findAll() {
    return this.prisma.application.findMany({ include: this.relations, orderBy: { createdAt: 'desc' } });
  }

  private async verifierProjet(serverId: number, environmentId: number) {
    const serveur = await this.prisma.server.findUniqueOrThrow({ where: { id: serverId } });
    const environnement = await this.prisma.environment.findUniqueOrThrow({ where: { id: environmentId } });
    if (serveur.projectId !== environnement.projectId) {
      throw new BadRequestException('Le serveur et l’environnement doivent appartenir au même projet.');
    }
  }

  async create(dto: CreateApplicationDto) {
    await this.verifierProjet(dto.serverId, dto.environmentId);
    return this.prisma.application.create({ data: dto, include: this.relations });
  }

  async update(id: number, dto: UpdateApplicationDto) {
    const app = await this.prisma.application.findUniqueOrThrow({ where: { id } });
    await this.verifierProjet(dto.serverId ?? app.serverId, dto.environmentId ?? app.environmentId);
    return this.prisma.application.update({ where: { id }, data: dto, include: this.relations });
  }

  async remove(id: number) {
    await this.prisma.application.delete({ where: { id } });
    return { id, message: 'Application supprimée avec succès' };
  }
}
