import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { BaseAgent, AgentResponse } from '../../common/interfaces/agent.interface';

@Injectable()
export class NpsAgentService implements BaseAgent {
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
      const npsData = await this.getNpsData(clientId);
      const analysis = await this.analyzeNps(npsData, clientId);
      return this.generateResponse(analysis);
    } catch (error) {
      return {
        sentiment: 'neutral',
        permeability: 50,
        confidence: 0,
        insights: ['Error al analizar NPS del cliente']
      };
    }
  }

  private async getNpsData(clientId: string): Promise<any[]> {
    const useMockData = this.configService.get('USE_MOCK_DATA', 'true') === 'true';
    
    if (useMockData) {
      return this.getMockNpsData(clientId);
    } else {
      return this.getS3NpsData(clientId);
    }
  }

  private async getMockNpsData(clientId: string): Promise<any[]> {
    try {
      const fs = require('fs');
      const path = require('path');
      const mockPath = path.join(process.cwd(), 'mocks/nps/nps-results.json');
      const data = fs.readFileSync(mockPath, 'utf8');
      const allNps = JSON.parse(data);
      
      return allNps.filter((nps: any) => nps.dni.toString() === clientId);
    } catch (error) {
      console.error('Error loading mock NPS data:', error);
      return [];
    }
  }

  private async getS3NpsData(clientId: string): Promise<any[]> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: 'nps/nps-results.json'
      });
      
      const response = await this.s3Client.send(command);
      const data = await response.Body?.transformToString();
      const allNps = JSON.parse(data || '[]');
      
      return allNps.filter((nps: any) => nps.dni.toString() === clientId);
    } catch (error) {
      console.error('Error loading S3 NPS data:', error);
      return [];
    }
  }

  private async analyzeNps(npsData: any[], clientId: string): Promise<string> {
    const useMockData = this.configService.get('USE_MOCK_DATA', 'true') === 'true';
    
    if (useMockData) {
      return this.analyzeMockNps(npsData, clientId);
    } else {
      return this.analyzeBedrockNps(npsData, clientId);
    }
  }

  private async analyzeMockNps(npsData: any[], clientId: string): Promise<string> {
    if (npsData.length === 0) {
      return JSON.stringify({
        clientId,
        sentiment: 'neutral',
        permeability: 70,
        insights: [
          'Cliente sin encuestas NPS registradas',
          'Perfil: Sin feedback de satisfacción',
          'Recomendación: Solicitar feedback para mejorar perfilado'
        ],
        timestamp: new Date().toISOString()
      });
    }

    const avgNps = npsData.reduce((sum, n) => sum + n.puntuacion_nps, 0) / npsData.length;
    const detractors = npsData.filter(n => n.categoria_nps === 'Detractor').length;
    const promoters = npsData.filter(n => n.categoria_nps === 'Promotor').length;
    const passives = npsData.filter(n => n.categoria_nps === 'Pasivo').length;
    const recentNps = npsData.filter(n => new Date(n.fecha_encuesta) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000));
    
    let sentiment = 'neutral';
    let permeability = 50;
    const insights = [];

    // Análisis por categoría NPS
    if (detractors > promoters) {
      sentiment = 'negative';
      permeability = Math.max(10, 30 - (detractors * 10));
      insights.push(`Cliente principalmente detractor (${detractors} detractores vs ${promoters} promotores)`);
    } else if (promoters > detractors) {
      sentiment = 'positive';
      permeability = Math.min(90, 70 + (promoters * 10));
      insights.push(`Cliente principalmente promotor (${promoters} promotores vs ${detractors} detractores)`);
    } else {
      sentiment = 'neutral';
      permeability = 50 + (passives * 5);
      insights.push(`Cliente con perfil mixto (${promoters} promotores, ${detractors} detractores, ${passives} pasivos)`);
    }

    // Análisis por puntuación promedio
    if (avgNps <= 3) {
      sentiment = 'negative';
      permeability = Math.min(permeability, 25);
      insights.push(`NPS promedio muy bajo: ${avgNps.toFixed(1)}/10`);
    } else if (avgNps >= 8) {
      sentiment = 'positive';
      permeability = Math.max(permeability, 75);
      insights.push(`NPS promedio alto: ${avgNps.toFixed(1)}/10`);
    }

    // Análisis de tendencia reciente
    if (recentNps.length > 0) {
      const recentAvg = recentNps.reduce((sum, n) => sum + n.puntuacion_nps, 0) / recentNps.length;
      if (recentAvg > avgNps) {
        permeability += 10;
        insights.push('Tendencia positiva en NPS reciente');
      } else if (recentAvg < avgNps) {
        permeability -= 10;
        insights.push('Tendencia negativa en NPS reciente');
      }
    }

    // Análisis de recomendación
    const wouldRecommend = npsData.filter(n => n.recomendaria_empresa === 'Sí').length;
    const wouldNotRecommend = npsData.filter(n => n.recomendaria_empresa === 'No').length;
    
    if (wouldNotRecommend > wouldRecommend) {
      permeability = Math.max(10, permeability - 15);
      insights.push('Cliente indica que no recomendaría la empresa');
    } else if (wouldRecommend > wouldNotRecommend) {
      permeability = Math.min(90, permeability + 10);
      insights.push('Cliente indica que recomendaría la empresa');
    }

    insights.push(`Total encuestas NPS: ${npsData.length}`);
    insights.push(`Puntuación NPS promedio: ${avgNps.toFixed(1)}/10`);

    permeability = Math.max(0, Math.min(100, permeability));

    return JSON.stringify({ 
      clientId, 
      sentiment, 
      permeability, 
      insights, 
      timestamp: new Date().toISOString() 
    });
  }

  private async analyzeBedrockNps(npsData: any[], clientId: string): Promise<string> {
    const prompt = `Analiza las siguientes encuestas NPS del cliente y determina:
1. Sentimiento general (positive/neutral/negative)
2. Nivel de permeabilidad a comunicaciones (0-100)
3. Insights clave sobre satisfacción y lealtad

Datos NPS: ${JSON.stringify(npsData)}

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
      console.error('Error with Bedrock NPS analysis:', error);
      return JSON.stringify({
        clientId,
        sentiment: 'neutral',
        permeability: 50,
        insights: ['Error en análisis NPS con Bedrock'],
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
    return responseBody.content[0].text;
  }

  private cleanJsonResponse(text: string): string {
    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    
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
        insights: ['Error al procesar análisis NPS']
      };
    }
  }
}