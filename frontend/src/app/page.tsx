'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ClientForm from '@/components/ClientForm';
import ResultDisplay from '@/components/ResultDisplay';
import QuickResponse from '@/components/QuickResponse';
import TabNavigation from '@/components/TabNavigation';
import AudienceGenerator from '@/components/AudienceGenerator';
import AudienceResults from '@/components/AudienceResults';
import { ClientAnalysisRequest, ClientAnalysisResponse } from '@/types';

// Mock API call usando el archivo mock
const analyzeClient = async (request: ClientAnalysisRequest): Promise<any> => {
  // Simular delay de API
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Si el clientId coincide con el mock, devolver datos del mock
  if (request.identifier === '37140515') {
    return {
      clientId: '37140515',
      overallSentiment: 'neutral',
      permeability: 30,
      recommendations: [
        '🚫 Evitar comunicaciones no esenciales',
        '📞 Solo contactos de soporte crítico'
      ],
      complaintsAnalysis: {
        sentiment: 'neutral',
        permeability: 30,
        confidence: 85,
        insights: [
          '2 reclamos pendientes de resolución',
          'Total de reclamos: 2',
          'Satisfacción promedio: 2.5/5',
          'Recomendación: Solo comunicaciones esenciales'
        ]
      },
      timestamp: new Date().toISOString()
    };
  }
  
  // Para otros IDs, devolver respuesta genérica
  return {
    clientId: request.identifier,
    overallSentiment: 'unknown',
    permeability: 0,
    recommendations: ['Cliente no encontrado en el sistema'],
    timestamp: new Date().toISOString()
  };
};

export default function Home() {
  const [isDark, setIsDark] = useState(false);

  // Cargar tema desde localStorage al inicializar
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
    }
  }, []);
  const [activeTab, setActiveTab] = useState<'analysis' | 'audience'>('analysis');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isAudienceLoading, setIsAudienceLoading] = useState(false);
  const [audienceResults, setAudienceResults] = useState<any>(null);

  useEffect(() => {
    // Aplicar tema al documento
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleThemeToggle = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const handleAnalyzeClient = async (request: ClientAnalysisRequest) => {
    setIsLoading(true);
    try {
      const data = await analyzeClient(request);
      setResult(data);
    } catch (error) {
      console.error('Error analyzing client:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAudience = async (filters: any) => {
    setIsAudienceLoading(true);
    try {
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock data para audiencia
      const mockResults = Array.from({ length: 250 }, (_, i) => ({
        clientId: `CLI-${(Math.random() * 100000).toFixed(0).padStart(6, '0')}`,
        name: `Cliente ${i + 1}`,
        email: `cliente${i + 1}@email.com`,
        phone: `+54 9 11 ${Math.random().toString().slice(2, 6)}-${Math.random().toString().slice(2, 6)}`,
        segment: filters.segment || 'Standard',
        province: filters.province || 'Buenos Aires',
        locality: filters.locality || 'CABA',
        score: Math.floor(Math.random() * 100)
      }));
      
      setAudienceResults({
        records: mockResults,
        totalRecords: Math.floor(Math.random() * 50000) + 10000,
        filters
      });
    } catch (error) {
      console.error('Error generating audience:', error);
    } finally {
      setIsAudienceLoading(false);
    }
  };

  const handleExportAudience = () => {
    if (!audienceResults) return;
    
    // Crear CSV
    const headers = ['Cliente ID', 'Nombre', 'Email', 'Teléfono', 'Segmento', 'Provincia', 'Localidad', 'Score'];
    const csvContent = [
      headers.join(','),
      ...audienceResults.records.map((record: any) => 
        [record.clientId, record.name, record.email, record.phone, record.segment, record.province, record.locality, record.score].join(',')
      )
    ].join('\n');
    
    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `audiencia_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header onThemeToggle={handleThemeToggle} isDark={isDark} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        {activeTab === 'analysis' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Panel Izquierdo - Formulario */}
            <div>
              <ClientForm onSubmit={handleAnalyzeClient} isLoading={isLoading} />
              <QuickResponse result={result} />
            </div>
            
            {/* Panel Derecho - Resultados */}
            <div>
              <ResultDisplay result={result} />
            </div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div>
                <AudienceGenerator onGenerate={handleGenerateAudience} isLoading={isAudienceLoading} />
              </div>
              
              <div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Resumen de Audiencia
                  </h2>
                  {audienceResults ? (
                    <div className="space-y-4">
                      <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
                        <h3 className="font-medium text-primary-800 dark:text-primary-300 mb-2">
                          Total de Registros
                        </h3>
                        <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                          {audienceResults.totalRecords.toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <h3 className="font-medium text-gray-800 dark:text-gray-300 mb-3">
                          Filtros Aplicados
                        </h3>
                        <div className="space-y-2 text-sm">
                          {audienceResults.filters.segment && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Segmento:</span>
                              <span className="font-medium text-gray-900 dark:text-white capitalize">{audienceResults.filters.segment}</span>
                            </div>
                          )}
                          {audienceResults.filters.province && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Provincia:</span>
                              <span className="font-medium text-gray-900 dark:text-white capitalize">{audienceResults.filters.province}</span>
                            </div>
                          )}
                          {audienceResults.filters.locality && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Localidad:</span>
                              <span className="font-medium text-gray-900 dark:text-white capitalize">{audienceResults.filters.locality}</span>
                            </div>
                          )}
                          {audienceResults.filters.ageRange && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Edad:</span>
                              <span className="font-medium text-gray-900 dark:text-white">{audienceResults.filters.ageRange} años</span>
                            </div>
                          )}
                          {audienceResults.filters.scoring && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Scoring:</span>
                              <span className="font-medium text-gray-900 dark:text-white capitalize">{audienceResults.filters.scoring}</span>
                            </div>
                          )}
                          {audienceResults.filters.delinquencyStatus && (
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Estado:</span>
                              <span className="font-medium text-gray-900 dark:text-white capitalize">{audienceResults.filters.delinquencyStatus}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                        <h3 className="font-medium text-green-800 dark:text-green-300 mb-2">
                          Estado de Generación
                        </h3>
                        <p className="text-sm text-green-700 dark:text-green-400">
                          ✓ Audiencia generada exitosamente
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                          Generado: {new Date().toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400">
                      <p>Genera una audiencia para ver el resumen</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <AudienceResults 
              results={audienceResults?.records || null}
              totalRecords={audienceResults?.totalRecords || 0}
              onExport={handleExportAudience}
            />
          </div>
        )}
      </main>
    </div>
  );
}