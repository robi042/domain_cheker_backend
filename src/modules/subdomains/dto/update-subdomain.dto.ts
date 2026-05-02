import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateSubdomainDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;
}
