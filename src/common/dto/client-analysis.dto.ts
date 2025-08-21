import { IsString, IsNotEmpty } from 'class-validator';

export class ClientAnalysisDto {
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  channel?: string;
}