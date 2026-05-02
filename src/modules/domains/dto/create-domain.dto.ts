import { Transform } from 'class-transformer';
import { IsFQDN, IsString } from 'class-validator';

function normalizeDomainInput(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/^www\./, '');
}

export class CreateDomainDto {
  @Transform(({ value }) => normalizeDomainInput(value))
  @IsString()
  @IsFQDN()
  name: string;
}
