'use client';

import { CheckCircle, XCircle, AlertCircle, Eye, Code } from 'lucide-react';
import { ClientAnalysisResponse } from '@/types';
import { useState } from 'react';

interface ResultDisplayProps {
  result: any;
}

export default function ResultDisplay({ result }: ResultDisplayProps) {
  const [showJson, setShowJson] = useState(false);

  if (!result) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No hay resultados para mostrar</p>
          <p className="text-sm mt-2">Ingresa un identificador de cliente para comenzar el análisis</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = () => {
    if (result.isEligible) {
      return <CheckCircle className="w-6 h-6 text-green-500" />;
    }
    return <XCircle className="w-6 h-6 text-red-500" />;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Resultado del Análisis
        </h2>
        <button
          onClick={() => setShowJson(!showJson)}
          className="flex items-center px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          {showJson ? <Eye className="w-4 h-4 mr-1" /> : <Code className="w-4 h-4 mr-1" />}
          {showJson ? 'Vista Simple' : 'Ver JSON'}
        </button>
      </div>

      {showJson ? (
        <div className="bg-black rounded-md p-4 overflow-auto border border-gray-600">
          <div className="flex items-center mb-2 text-green-400 text-xs font-mono">
            <span className="mr-2">$</span>
            <span>client-analysis-response.json</span>
          </div>
          <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Cliente ID */}
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Cliente ID</p>
            <p className="text-lg font-mono text-gray-900 dark:text-white">
              {result.clientId}
            </p>
          </div>

          {/* Sentimiento y Permeabilidad */}
          {result.overallSentiment && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-300">Sentimiento</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                  {result.overallSentiment}
                </p>
              </div>
              {result.permeability !== undefined && (
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-300">Permeabilidad</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {result.permeabilidad}%
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Análisis de Reclamos */}
          {result.complaintsAnalysis && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
              <h3 className="font-medium text-yellow-800 dark:text-yellow-300 mb-2">
                Análisis de Reclamos
              </h3>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">Confianza</p>
                  <p className="font-semibold text-yellow-800 dark:text-yellow-300">
                    {result.complaintsAnalysis.confidence}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">Permeabilidad</p>
                  <p className="font-semibold text-yellow-800 dark:text-yellow-300">
                    {result.complaintsAnalysis.permeability}%
                  </p>
                </div>
              </div>
              <ul className="text-sm text-yellow-700 dark:text-yellow-400 space-y-1">
                {result.complaintsAnalysis.insights?.map((insight, index) => (
                  <li key={index}>• {insight}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Información Adicional */}
          <div className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-600">
            <p>Análisis generado: {new Date(result.timestamp).toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  );
}