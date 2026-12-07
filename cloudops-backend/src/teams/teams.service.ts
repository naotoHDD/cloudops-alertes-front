import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamsDto, UpdateTeamsDto } from './teams.dto';

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.team.findMany({ orderBy: { name: 'asc' } });
  }

  create(dto: CreateTeamsDto) {
    return this.prisma.team.create({ data: dto });
  }

  update(id: number, dto: UpdateTeamsDto) {
    return this.prisma.team.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.team.delete({ where: { id } });
  }
}
