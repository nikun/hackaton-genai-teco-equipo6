import { Injectable } from '@nestjs/common';
import { ComplaintsAgentService } from '../complaints/complaints-agent.service';
import { NpsAgentService } from '../nps/nps-agent.service';
import { AgentResponse } from '../../common/interfaces/agent.interface';

@Injectable()
export class OrchestratorService {
  constructor(
    private complaintsAgent: ComplaintsAgentService,
    private npsAgent: NpsAgentService,
  ) {}

  async analyzeClientPermeability(clientId: string): Promise<{
    clientId: string;
    overallSentiment: string;
    permeability: number;
    recommendations: string[];
    complaintsAnalysis: AgentResponse;
    npsAnalysis: AgentResponse;
    timestamp: string;
  }> {
    // Ejecutar ambos agentes en paralelo
    const [complaintsAnalysis, npsAnalysis] = await Promise.all([
      this.complaintsAgent.analyzeClient(clientId),
      this.npsAgent.analyzeClient(clientId)
    ]);
    
    // Combinar resultados
    const combinedPermeability = Math.round((complaintsAnalysis.permeability + npsAnalysis.permeability) / 2);
    const overallSentiment = this.determineCombinedSentiment(complaintsAnalysis.sentiment, npsAnalysis.sentiment);
    
    return {
      clientId,
      overallSentiment,
      permeability: combinedPermeability,
      recommendations: this.generateRecommendations(complaintsAnalysis, npsAnalysis, combinedPermeability, overallSentiment),
      complaintsAnalysis,
      npsAnalysis,
      timestamp: new Date().toISOString()
    };
  }

  private determineCombinedSentiment(complaintsSentiment: string, npsSentiment: string): string {
    if (complaintsSentiment === 'negative' || npsSentiment === 'negative') {
      return 'negative';
    } else if (complaintsSentiment === 'positive' && npsSentiment === 'positive') {
      return 'positive';
    }
    return 'neutral';
  }

  private generateRecommendations(
    complaintsAnalysis: AgentResponse, 
    npsAnalysis: AgentResponse, 
    combinedPermeability: number, 
    overallSentiment: string
  ): string[] {
    const recommendations = [];
    
    // Recomendaciones basadas en permeabilidad combinada
    if (combinedPermeability >= 80) {
      recommendations.push('✅ Cliente ideal para campañas promocionales');
      recommendations.push('📧 Apto para newsletters y ofertas');
      recommendations.push('🎯 Excelente candidato para programas de fidelización');
    } else if (combinedPermeability >= 50) {
      recommendations.push('⚠️ Comunicaciones moderadas recomendadas');
      recommendations.push('🎯 Enfocar en contenido relevante y personalizado');
      recommendations.push('📊 Monitorear respuesta antes de aumentar frecuencia');
    } else {
      recommendations.push('🚫 Evitar comunicaciones no esenciales');
      recommendations.push('📞 Solo contactos de soporte crítico');
      recommendations.push('🔄 Revisar estrategia de recuperación de cliente');
    }
    
    // Recomendaciones basadas en sentimiento general
    if (overallSentiment === 'negative') {
      recommendations.push('🔧 URGENTE: Priorizar resolución de problemas pendientes');
      recommendations.push('🤝 Asignar gestor de cuenta dedicado');
      recommendations.push('📈 Implementar plan de recuperación de satisfacción');
    } else if (overallSentiment === 'positive') {
      recommendations.push('⭐ Cliente satisfecho - oportunidad de upselling');
      recommendations.push('💎 Candidato para programa VIP');
      recommendations.push('📣 Potencial embajador de marca');
    }
    
    // Recomendaciones específicas por fuente
    if (complaintsAnalysis.permeability < 30) {
      recommendations.push('⚠️ Historial de reclamos crítico - manejar con cuidado');
    }
    
    if (npsAnalysis.permeability < 30) {
      recommendations.push('📉 NPS bajo - enfocar en mejora de experiencia');
    }
    
    return recommendations;
  }
}