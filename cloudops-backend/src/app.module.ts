import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TeamsModule } from './teams/teams.module';
import { ProjectsModule } from './projects/projects.module';
import { EnvironmentsModule } from './environments/environments.module';
import { ServersModule } from './servers/servers.module';
import { ApplicationsModule } from './applications/applications.module';
import { MetricsModule } from './metrics/metrics.module';
import { AlertsModule } from './alerts/alerts.module';
import { IncidentHistoryModule } from './incident-history/incident-history.module';
import { AccountsController } from './users/accounts.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), PrismaModule, AuthModule, UsersModule,
    TeamsModule, ProjectsModule, EnvironmentsModule, ServersModule, ApplicationsModule,
    MetricsModule, AlertsModule, IncidentHistoryModule,
  ],
  controllers: [AppController, AccountsController],
  providers: [AppService],
})
export class AppModule {}
