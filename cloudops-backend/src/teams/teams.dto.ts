import { IsString, MinLength } from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateTeamsDto {
  @IsString()
  @MinLength(2)
  name!: string;
}

export class UpdateTeamsDto extends PartialType(CreateTeamsDto) {}
