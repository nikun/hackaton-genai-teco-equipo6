const fs = require('fs');
const path = require('path');

// Simular ConfigService
class MockConfigService {
  get(key, defaultValue = undefined) {
    const config = {
      'USE_MOCK_DATA': 'true',
      'AWS_REGION': 'us-east-1',
      'S3_BUCKET_NAME': 'test-bucket',
      'BEDROCK_MODEL_ID': 'anthropic.claude-3-sonnet-20240229-v1:0'
    };
    return config[key] || defaultValue;
  }
}

// Simular NpsAgentService
class MockNpsAgentService {
  constructor() {
    this.configService = new MockConfigService();
  }

  async getMockNpsData(clientId) {
    try {
      const mockPath = path.join(process.cwd(), 'mocks/nps/nps-results.json');
      const data = fs.readFileSync(mockPath, 'utf8');
      const allNps = JSON.parse(data);
      
      return allNps.filter((nps) => nps.dni.toString() === clientId);
    } catch (error) {
      console.error('Error loading mock NPS data:', error);
      return [];
    }
  }

  async analyzeMockNps(npsData, clientId) {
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

  async analyzeClient(clientId) {
    try {
      const npsData = await this.getMockNpsData(clientId);
      const analysis = await this.analyzeMockNps(npsData, clientId);
      const parsed = JSON.parse(analysis);
      
      return {
        sentiment: parsed.sentiment || 'neutral',
        permeability: parsed.permeability || 50,
        confidence: 85,
        insights: parsed.insights || []
      };
    } catch (error) {
      return {
        sentiment: 'neutral',
        permeability: 50,
        confidence: 0,
        insights: ['Error al analizar NPS del cliente']
      };
    }
  }
}

// Función de prueba
async function testNpsAgent() {
  console.log('🧪 PROBANDO AGENTE NPS\n');
  
  const npsAgent = new MockNpsAgentService();
  
  // Clientes de prueba
  const testClients = ['23399939', '37140515', '34469587', '99999999']; // El último no existe
  
  for (const clientId of testClients) {
    console.log(`\n📊 === ANÁLISIS NPS CLIENTE ${clientId} ===`);
    
    try {
      const result = await npsAgent.analyzeClient(clientId);
      
      console.log(`Sentimiento: ${result.sentiment}`);
      console.log(`Permeabilidad: ${result.permeability}%`);
      console.log(`Confianza: ${result.confidence}%`);
      console.log('Insights:');
      result.insights.forEach(insight => console.log(`  • ${insight}`));
      
    } catch (error) {
      console.error(`❌ Error analizando cliente ${clientId}:`, error.message);
    }
  }
  
  console.log('\n✅ Pruebas del agente NPS completadas');
}

// Ejecutar pruebas
testNpsAgent().catch(console.error);