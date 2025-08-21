'use client';

import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { ClientAnalysisRequest } from '@/types';

interface ClientFormProps {
  onSubmit: (request: ClientAnalysisRequest) => void;
  isLoading: boolean;
}

export default function ClientForm({ onSubmit, isLoading }: ClientFormProps) {
  const [identifier, setIdentifier] = useState('');
  const [identifierType, setIdentifierType] = useState<'dni' | 'email' | 'phone'>('dni');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier.trim()) {
      onSubmit({ identifier: identifier.trim(), identifierType });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Análisis de Cliente
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tipo de Identificador
          </label>
          <select
            value={identifierType}
            onChange={(e) => setIdentifierType(e.target.value as 'dni' | 'email' | 'phone')}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="dni">DNI</option>
            <option value="email">Email</option>
            <option value="phone">Teléfono</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Identificador del Cliente
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={
              identifierType === 'dni' ? 'Ej: 12345678' :
              identifierType === 'email' ? 'Ej: cliente@email.com' :
              'Ej: +54 9 11 1234-5678'
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !identifier.trim()}
          className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed dark:focus:ring-offset-gray-800"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Search className="w-4 h-4 mr-2" />
          )}
          {isLoading ? 'Analizando...' : 'Analizar Cliente'}
        </button>
      </form>
    </div>
  );
}