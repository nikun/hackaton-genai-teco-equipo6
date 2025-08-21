import { Controller, Get, Query } from '@nestjs/common';
import { OrchestratorService } from './orchestrator/orchestrator.service';
import { ComplaintsAgentService } from './complaints/complaints-agent.service';
import { NpsAgentService } from './nps/nps-agent.service';

@Controller('agents')
export class AgentsController {
  constructor(
    private orchestratorService: OrchestratorService,
    private complaintsAgent: ComplaintsAgentService,
    private npsAgent: NpsAgentService,
  ) {}

  @Get('analyze')
  async analyzeClient(@Query('clientId') clientId: string) {
    return this.orchestratorService.analyzeClientPermeability(clientId);
  }

  @Get('complaints')
  async analyzeComplaints(@Query('clientId') clientId: string) {
    return this.complaintsAgent.analyzeClient(clientId);
  }

  @Get('nps')
  async analyzeNps(@Query('clientId') clientId: string) {
    return this.npsAgent.analyzeClient(clientId);
  }

  @Get('combined')
  async analyzeCombined(@Query('clientId') clientId: string) {
    const [complaintsResult, npsResult] = await Promise.all([
      this.complaintsAgent.analyzeClient(clientId),
      this.npsAgent.analyzeClient(clientId)
    ]);

    // Combinar insights de ambos agentes
    const combinedPermeability = Math.round((complaintsResult.permeability + npsResult.permeability) / 2);
    
    // Determinar sentimiento combinado
    let combinedSentiment = 'neutral';
    if (complaintsResult.sentiment === 'negative' || npsResult.sentiment === 'negative') {
      combinedSentiment = 'negative';
    } else if (complaintsResult.sentiment === 'positive' && npsResult.sentiment === 'positive') {
      combinedSentiment = 'positive';
    }

    return {
      clientId,
      combinedAnalysis: {
        sentiment: combinedSentiment,
        permeability: combinedPermeability,
        confidence: Math.round((complaintsResult.confidence + npsResult.confidence) / 2),
        insights: [
          '=== ANÁLISIS COMBINADO COMPLAINTS + NPS ===',
          ...complaintsResult.insights.map(i => `[COMPLAINTS] ${i}`),
          ...npsResult.insights.map(i => `[NPS] ${i}`),
          `Permeabilidad combinada: ${combinedPermeability}%`,
          `Sentimiento combinado: ${combinedSentiment}`
        ]
      },
      individual: {
        complaints: complaintsResult,
        nps: npsResult
      }
    };
  }
}