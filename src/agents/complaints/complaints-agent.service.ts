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
    const useMockData = this.configService.get('USE_MOCK_DATA', 'true') === 'true';
    
    if (useMockData) {
      return this.analyzeMockComplaints(complaintsData, clientId);
    } else {
      return this.analyzeBedrockComplaints(complaintsData, clientId);
    }
  }

  private async analyzeMockComplaints(complaintsData: any[], clientId: string): Promise<string> {
    if (complaintsData.length === 0) {
      return JSON.stringify({
        clientId,
        sentiment: 'neutral',
        permeability: 85,
        insights: [
          'Cliente sin historial de reclamos',
          'Perfil: Cliente nuevo o sin incidencias',
          'Recomendación: Apto para todas las comunicaciones'
        ],
        timestamp: new Date().toISOString()
      });
    }

    const avgSatisfaction = complaintsData.reduce((sum, c) => sum + c.satisfaccion_resolucion, 0) / complaintsData.length;
    const criticalComplaints = complaintsData.filter(c => c.prioridad === 'Crítica').length;
    const openComplaints = complaintsData.filter(c => ['Abierto', 'En Proceso', 'Escalado'].includes(c.estado_reclamo)).length;
    
    let sentiment = 'neutral';
    let permeability = 50;
    const insights = [];

    if (avgSatisfaction <= 2) {
      sentiment = 'negative';
      permeability = 20;
      insights.push('Cliente con baja satisfacción en resoluciones');
    } else if (avgSatisfaction >= 4) {
      sentiment = 'positive';
      permeability = 80;
      insights.push('Cliente satisfecho con las resoluciones');
    }

    if (criticalComplaints > 2) {
      permeability = Math.max(10, permeability - 30);
      insights.push(`${criticalComplaints} reclamos críticos registrados`);
    }

    if (openComplaints > 0) {
      permeability = Math.max(10, permeability - 20);
      insights.push(`${openComplaints} reclamos pendientes de resolución`);
    }

    insights.push(`Total de reclamos: ${complaintsData.length}`);
    insights.push(`Satisfacción promedio: ${avgSatisfaction.toFixed(1)}/5`);

    return JSON.stringify({ clientId, sentiment, permeability, insights, timestamp: new Date().toISOString() });
  }

  private async analyzeBedrockComplaints(complaintsData: any[], clientId: string): Promise<string> {
    const prompt = `Analiza los siguientes reclamos del cliente y determina:
1. Sentimiento general (positive/neutral/negative)
2. Nivel de permeabilidad a comunicaciones (0-100)
3. Insights clave

Datos: ${JSON.stringify(complaintsData)}

Responde en formato JSON con: sentiment, permeability, insights`;

    try {
      const modelId = this.configService.get('BEDROCK_MODEL_ID');
      const requestBody = this.buildRequestBody(modelId, prompt);
      
      const command = new InvokeModelCommand({
        modelId,
        body: JSON.stringify(requestBody)
      });

      const response = await this.bedrockClient.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      const analysisText = this.extractTextFromResponse(modelId, responseBody);
      const cleanedText = this.cleanJsonResponse(analysisText);
      const analysis = JSON.parse(cleanedText);
      
      return JSON.stringify({
        clientId,
        sentiment: analysis.sentiment,
        permeability: analysis.permeability,
        insights: analysis.insights,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error with Bedrock analysis:', error);
      return JSON.stringify({
        clientId,
        sentiment: 'neutral',
        permeability: 50,
        insights: ['Error en análisis con Bedrock'],
        timestamp: new Date().toISOString()
      });
    }
  }

  private buildRequestBody(modelId: string, prompt: string): any {
    if (modelId.includes('anthropic.claude')) {
      return {
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      };
    } else if (modelId.includes('amazon.titan')) {
      return {
        inputText: prompt,
        textGenerationConfig: {
          maxTokenCount: 1000,
          temperature: 0.7
        }
      };
    } else if (modelId.includes('ai21.j2')) {
      return {
        prompt,
        maxTokens: 1000,
        temperature: 0.7
      };
    }
    // Default para Claude
    return {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    };
  }

  private extractTextFromResponse(modelId: string, responseBody: any): string {
    if (modelId.includes('anthropic.claude')) {
      return responseBody.content[0].text;
    } else if (modelId.includes('amazon.titan')) {
      return responseBody.results[0].outputText;
    } else if (modelId.includes('ai21.j2')) {
      return responseBody.completions[0].data.text;
    }
    // Default para Claude
    return responseBody.content[0].text;
  }

  private cleanJsonResponse(text: string): string {
    // Remover markdown code blocks
    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    
    // Buscar el primer { y el último }
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }
    
    return cleaned.trim();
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