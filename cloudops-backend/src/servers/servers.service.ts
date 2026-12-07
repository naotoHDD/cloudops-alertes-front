import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServerDto } from './dto/create-server.dto';
import { UpdateServerDto } from './dto/update-server.dto';

@Injectable()
export class ServersService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly relations = { project: { select: { id: true, name: true } } };

  findAll() {
    return this.prisma.server.findMany({ include: this.relations, orderBy: { createdAt: 'desc' } });
  }

  create(dto: CreateServerDto) {
    return this.prisma.server.create({ data: dto, include: this.relations });
  }

  async update(id: number, dto: UpdateServerDto) {
    const actuel = await this.prisma.server.findUniqueOrThrow({ where: { id } });
    if (dto.projectId !== undefined && dto.projectId !== actuel.projectId) {
      const applications = await this.prisma.application.count({ where: { serverId: id } });
      if (applications) throw new ConflictException('Déplace les applications avant de changer de projet.');
    }
    return this.prisma.server.update({ where: { id }, data: dto, include: this.relations });
  }

  async remove(id: number) {
    await this.prisma.server.delete({ where: { id } });
    return { id, message: 'Serveur supprimé avec succès' };
  }
}
