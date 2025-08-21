import { Module } from '@nestjs/common';
import { ComplaintsAgentService } from './complaints/complaints-agent.service';
import { OrchestratorService } from './orchestrator/orchestrator.service';
import { AgentsController } from './agents.controller';

@Module({
  controllers: [AgentsController],
  providers: [ComplaintsAgentService, OrchestratorService],
  exports: [ComplaintsAgentService, OrchestratorService],
})
export class AgentsModule {}