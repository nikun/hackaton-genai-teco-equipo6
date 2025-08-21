const fs = require('fs');
const path = require('path');

// Simular el análisis del agente de reclamos
function testComplaintsAgent(clientId) {
  try {
    // Cargar datos mock
    const mockPath = path.join(__dirname, 'mocks/complaints/clients-complaints.json');
    const data = fs.readFileSync(mockPath, 'utf8');
    const allComplaints = JSON.parse(data);
    
    // Filtrar por cliente
    const clientComplaints = allComplaints.filter(complaint => 
      complaint.dni.toString() === clientId
    );
    
    console.log(`\n=== Análisis para Cliente ${clientId} ===`);
    console.log(`Reclamos encontrados: ${clientComplaints.length}`);
    
    if (clientComplaints.length === 0) {
      console.log('Sin historial de reclamos');
      return {
        sentiment: 'neutral',
        permeability: 70,
        insights: ['Cliente sin historial de reclamos']
      };
    }
    
    // Análisis básico
    const avgSatisfaction = clientComplaints.reduce((sum, c) => sum + c.satisfaccion_resolucion, 0) / clientComplaints.length;
    const criticalComplaints = clientComplaints.filter(c => c.prioridad === 'Crítica').length;
    const openComplaints = clientComplaints.filter(c => ['Abierto', 'En Proceso', 'Escalado'].includes(c.estado_reclamo)).length;
    
    console.log(`Satisfacción promedio: ${avgSatisfaction.toFixed(1)}/5`);
    console.log(`Reclamos críticos: ${criticalComplaints}`);
    console.log(`Reclamos abiertos: ${openComplaints}`);
    
    // Determinar sentimiento y permeabilidad
    let sentiment = 'neutral';
    let permeability = 50;
    
    if (avgSatisfaction <= 2) {
      sentiment = 'negative';
      permeability = 20;
    } else if (avgSatisfaction >= 4) {
      sentiment = 'positive';
      permeability = 80;
    }
    
    if (criticalComplaints > 2) {
      permeability = Math.max(10, permeability - 30);
    }
    
    if (openComplaints > 0) {
      permeability = Math.max(10, permeability - 20);
    }
    
    const result = {
      sentiment,
      permeability,
      insights: [
        `Total de reclamos: ${clientComplaints.length}`,
        `Satisfacción promedio: ${avgSatisfaction.toFixed(1)}/5`,
        `Reclamos críticos: ${criticalComplaints}`,
        `Reclamos pendientes: ${openComplaints}`
      ]
    };
    
    console.log('\n--- Resultado del Análisis ---');
    console.log(`Sentimiento: ${result.sentiment}`);
    console.log(`Permeabilidad: ${result.permeability}%`);
    console.log('Insights:', result.insights);
    
    return result;
    
  } catch (error) {
    console.error('Error:', error.message);
    return null;
  }
}

// Probar con algunos clientes de ejemplo
const testClients = ['23399939', '37140515', '34469587'];

testClients.forEach(clientId => {
  testComplaintsAgent(clientId);
});

console.log('\n=== Configuración ===');
console.log('Para usar datos reales de S3, cambiar USE_MOCK_DATA=false en .env');
console.log('Para usar datos mock locales, mantener USE_MOCK_DATA=true en .env');