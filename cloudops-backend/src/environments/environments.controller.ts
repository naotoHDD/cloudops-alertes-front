import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../generated/prisma/enums';
import { EnvironmentsService } from './environments.service';
import { CreateEnvironmentsDto, UpdateEnvironmentsDto } from './environments.dto';

@Controller('environments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnvironmentsController {
  constructor(private readonly service: EnvironmentsService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Post()
  @Roles(Role.ADMIN, Role.DEVOPS)
  create(@Body() dto: CreateEnvironmentsDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DEVOPS)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEnvironmentsDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
