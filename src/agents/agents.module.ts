import { Module } from '@nestjs/common';
import { ComplaintsAgentService } from './complaints/complaints-agent.service';
import { NpsAgentService } from './nps/nps-agent.service';
import { OrchestratorService } from './orchestrator/orchestrator.service';
import { AgentsController } from './agents.controller';

@Module({
  controllers: [AgentsController],
  providers: [ComplaintsAgentService, NpsAgentService, OrchestratorService],
  exports: [ComplaintsAgentService, NpsAgentService, OrchestratorService],
})
export class AgentsModule {}