import { Injectable } from '@nestjs/common';
import { ComplaintsAgentService } from '../complaints/complaints-agent.service';
import { AgentResponse } from '../../common/interfaces/agent.interface';

@Injectable()
export class OrchestratorService {
  constructor(
    private complaintsAgent: ComplaintsAgentService,
  ) {}

  async analyzeClientPermeability(clientId: string): Promise<{
    clientId: string;
    overallSentiment: string;
    permeability: number;
    recommendations: string[];
    complaintsAnalysis: AgentResponse;
    timestamp: string;
  }> {
    const complaintsAnalysis = await this.complaintsAgent.analyzeClient(clientId);
    
    return {
      clientId,
      overallSentiment: complaintsAnalysis.sentiment,
      permeability: complaintsAnalysis.permeability,
      recommendations: this.generateRecommendations(complaintsAnalysis),
      complaintsAnalysis,
      timestamp: new Date().toISOString()
    };
  }

  private generateRecommendations(analysis: AgentResponse): string[] {
    const recommendations = [];
    
    if (analysis.permeability >= 80) {
      recommendations.push('✅ Cliente ideal para campañas promocionales');
      recommendations.push('📧 Apto para newsletters y ofertas');
    } else if (analysis.permeability >= 50) {
      recommendations.push('⚠️ Comunicaciones moderadas recomendadas');
      recommendations.push('🎯 Enfocar en contenido relevante');
    } else {
      recommendations.push('🚫 Evitar comunicaciones no esenciales');
      recommendations.push('📞 Solo contactos de soporte crítico');
    }
    
    if (analysis.sentiment === 'negative') {
      recommendations.push('🔧 Priorizar resolución de problemas pendientes');
    } else if (analysis.sentiment === 'positive') {
      recommendations.push('⭐ Cliente satisfecho - oportunidad de upselling');
    }
    
    return recommendations;
  }
}