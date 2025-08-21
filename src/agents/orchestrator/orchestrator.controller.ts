import { Controller, Post, Body } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { ClientAnalysisDto } from '../../common/dto/client-analysis.dto';

@Controller('analysis')
export class OrchestratorController {
  constructor(private orchestratorService: OrchestratorService) {}

  @Post('client')
  async analyzeClient(@Body() dto: ClientAnalysisDto) {
    return this.orchestratorService.analyzeClientPermeability(dto.clientId);
  }
}