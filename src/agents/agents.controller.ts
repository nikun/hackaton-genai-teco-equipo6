import { Controller, Get, Query } from '@nestjs/common';
import { OrchestratorService } from './orchestrator/orchestrator.service';
import { ComplaintsAgentService } from './complaints/complaints-agent.service';

@Controller('agents')
export class AgentsController {
  constructor(
    private orchestratorService: OrchestratorService,
    private complaintsAgent: ComplaintsAgentService,
  ) {}

  @Get('analyze')
  async analyzeClient(@Query('clientId') clientId: string) {
    return this.orchestratorService.analyzeClientPermeability(clientId);
  }

  @Get('complaints')
  async analyzeComplaints(@Query('clientId') clientId: string) {
    return this.complaintsAgent.analyzeClient(clientId);
  }
}