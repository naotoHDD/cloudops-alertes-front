
import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

import { MembersController } from './members.controller';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ProjectsController, MembersController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}

