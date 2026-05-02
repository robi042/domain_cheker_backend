import { IsMongoId, IsString, MinLength } from 'class-validator';

export class CreateSubdomainDto {
  @IsMongoId()
  domainId: string;

  @IsString()
  @MinLength(1)
  name: string;
}
