import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '../generated/prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaErrorFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    switch (error.code) {
      case 'P2002':
        return response.status(409).json({ message: 'Cette valeur existe déjà.' });
      case 'P2003':
        return response.status(409).json({ message: 'Vérifie les ressources liées à cet élément.' });
      case 'P2025':
        return response.status(404).json({ message: 'Élément introuvable.' });
      default:
        return response.status(500).json({ message: 'Erreur de base de données.' });
    }
  }
}
