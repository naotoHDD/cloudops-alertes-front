import { IsString, MinLength, IsInt, Min } from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateEnvironmentsDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsInt()
  @Min(1)
  projectId!: number;
}

export class UpdateEnvironmentsDto extends PartialType(CreateEnvironmentsDto) {}
