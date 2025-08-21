import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { BaseAgent, AgentResponse } from '../../common/interfaces/agent.interface';

@Injectable()
export class ComplaintsAgentService implements BaseAgent {
  private s3Client: S3Client;
  private bedrockClient: BedrockRuntimeClient;
  private bucketName: string;

  constructor(private configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.get('AWS_REGION'),
    });
    this.bedrockClient = new BedrockRuntimeClient({
      region: this.configService.get('AWS_REGION'),
    });
    this.bucketName = this.configService.get('S3_BUCKET_NAME');
  }

  async analyzeClient(clientId: string): Promise<AgentResponse> {
    try {
      const complaintsData = await this.getComplaintsData(clientId);
      const analysis = await this.analyzeComplaints(complaintsData, clientId);
      return this.generateResponse(analysis);
    } catch (error) {
      return {
        sentiment: 'neutral',
        permeability: 50,
        confidence: 0,
        insights: ['Error al analizar reclamos del cliente']
      };
    }
  }

  private async getComplaintsData(clientId: string): Promise<any[]> {
    const useMockData = this.configService.get('USE_MOCK_DATA', 'true') === 'true';
    
    if (useMockData) {
      return this.getMockComplaintsData(clientId);
    } else {
      return this.getS3ComplaintsData(clientId);
    }
  }

  private async getMockComplaintsData(clientId: string): Promise<any[]> {
    try {
      const fs = require('fs');
      const path = require('path');
      const mockPath = path.join(process.cwd(), 'mocks/complaints/clients-complaints.json');
      const data = fs.readFileSync(mockPath, 'utf8');
      const allComplaints = JSON.parse(data);
      
      // Filtrar reclamos por DNI del cliente
      return allComplaints.filter((complaint: any) => complaint.dni.toString() === clientId);
    } catch (error) {
      console.error('Error loading mock complaints data:', error);
      return [];
    }
  }

  private async getS3ComplaintsData(clientId: string): Promise<any[]> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: 'complaints/clients-complaints.json'
      });
      
      const response = await this.s3Client.send(command);
      const data = await response.Body?.transformToString();
      const allComplaints = JSON.parse(data || '[]');
      
      // Filtrar reclamos por DNI del cliente
      return allComplaints.filter((complaint: any) => complaint.dni.toString() === clientId);
    } catch (error) {
      console.error('Error loading S3 complaints data:', error);
      return [];
    }
  }

  private async analyzeComplaints(complaintsData: any[], clientId: string): Promise<string> {
    // Análisis simplificado para demo (sin Bedrock por ahora)
    if (complaintsData.length === 0) {
      return JSON.stringify({
        clientId,
        sentiment: 'neutral',
        permeability: 85, // Alta permeabilidad para clientes nuevos
        insights: [
          'Cliente sin historial de reclamos',
          'Perfil: Cliente nuevo o sin incidencias',
          'Recomendación: Apto para todas las comunicaciones'
        ],
        timestamp: new Date().toISOString()
      });
    }

    // Calcular métricas basadas en los datos
    const avgSatisfaction = complaintsData.reduce((sum, c) => sum + c.satisfaccion_resolucion, 0) / complaintsData.length;
    const criticalComplaints = complaintsData.filter(c => c.prioridad === 'Crítica').length;
    const openComplaints = complaintsData.filter(c => ['Abierto', 'En Proceso', 'Escalado'].includes(c.estado_reclamo)).length;
    
    let sentiment = 'neutral';
    let permeability = 50;
    const insights = [];

    // Determinar sentimiento
    if (avgSatisfaction <= 2) {
      sentiment = 'negative';
      permeability = 20;
      insights.push('Cliente con baja satisfacción en resoluciones');
    } else if (avgSatisfaction >= 4) {
      sentiment = 'positive';
      permeability = 80;
      insights.push('Cliente satisfecho con las resoluciones');
    } else {
      sentiment = 'neutral';
      permeability = 50;
    }

    // Ajustar permeabilidad por reclamos críticos
    if (criticalComplaints > 2) {
      permeability = Math.max(10, permeability - 30);
      insights.push(`${criticalComplaints} reclamos críticos registrados`);
    }

    // Ajustar por reclamos abiertos
    if (openComplaints > 0) {
      permeability = Math.max(10, permeability - 20);
      insights.push(`${openComplaints} reclamos pendientes de resolución`);
    }

    insights.push(`Total de reclamos: ${complaintsData.length}`);
    insights.push(`Satisfacción promedio: ${avgSatisfaction.toFixed(1)}/5`);
    
    // Agregar recomendación basada en permeabilidad
    if (permeability >= 70) {
      insights.push('Recomendación: Cliente apto para comunicaciones promocionales');
    } else if (permeability >= 40) {
      insights.push('Recomendación: Comunicaciones moderadas, evitar spam');
    } else {
      insights.push('Recomendación: Solo comunicaciones esenciales');
    }

    return JSON.stringify({ 
      clientId,
      sentiment, 
      permeability, 
      insights,
      timestamp: new Date().toISOString()
    });
  }

  private generateResponse(analysis: string): AgentResponse {
    try {
      const parsed = JSON.parse(analysis);
      return {
        sentiment: parsed.sentiment || 'neutral',
        permeability: parsed.permeability || 50,
        confidence: 85,
        insights: parsed.insights || []
      };
    } catch {
      return {
        sentiment: 'neutral',
        permeability: 50,
        confidence: 0,
        insights: ['Error al procesar análisis']
      };
    }
  }
}