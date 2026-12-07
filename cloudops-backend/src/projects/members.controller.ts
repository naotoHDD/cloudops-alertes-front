import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { IsInt, Min } from 'class-validator';
import { Role } from '../generated/prisma/enums';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ProjectsService } from './projects.service';

class MembershipDto {
  @IsInt()
  @Min(1)
  userId!: number;

  @IsInt()
  @Min(1)
  projectId!: number;
}

@Controller('members')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class MembersController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.members();
  }

  @Post()
  add(@Body() dto: MembershipDto) {
    return this.projects.addMember(dto.userId, dto.projectId);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.projects.removeMember(id);
  }
}
