'use client';

import { useState } from 'react';
import { Users, Download, Loader2 } from 'lucide-react';

interface AudienceFilters {
  segment: string;
  province: string;
  locality: string;
  delinquencyStatus: string;
  ageRange: string;
  scoring: string;
}

interface AudienceGeneratorProps {
  onGenerate: (filters: AudienceFilters) => void;
  isLoading: boolean;
}

export default function AudienceGenerator({ onGenerate, isLoading }: AudienceGeneratorProps) {
  const [filters, setFilters] = useState<AudienceFilters>({
    segment: '',
    province: '',
    locality: '',
    delinquencyStatus: '',
    ageRange: '',
    scoring: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(filters);
  };

  const updateFilter = (key: keyof AudienceFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Generador de Audiencias
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Segmento del Cliente
            </label>
            <select
              value={filters.segment}
              onChange={(e) => updateFilter('segment', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Seleccionar segmento</option>
              <option value="premium">Prepago</option>
              <option value="standard">Abono</option>
              <option value="basic">Hogar</option>
              <option value="corporativo">Corporativo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Provincia
            </label>
            <select
              value={filters.province}
              onChange={(e) => updateFilter('province', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Todas las provincias</option>
              <option value="buenos-aires">Buenos Aires</option>
              <option value="cordoba">Córdoba</option>
              <option value="santa-fe">Santa Fe</option>
              <option value="mendoza">Mendoza</option>
              <option value="tucuman">Tucumán</option>
              <option value="salta">Salta</option>
              <option value="neuquen">Neuquén</option>
              <option value="chaco">Chaco</option>
              <option value="misiones">Misiones</option>
              <option value="entre-rios">Entre Ríos</option>
              <option value="santiago-del-estero">Santiago del Estero</option>
              <option value="rio-negro">Río Negro</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Localidad
            </label>
            <select
              value={filters.locality}
              onChange={(e) => updateFilter('locality', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Todas las localidades</option>
              <option value="caba">CABA</option>
              <option value="la-plata">La Plata</option>
              <option value="cordoba-capital">Rio Cuarto</option>
              <option value="rosario">Rosario</option>
              <option value="mendoza-capital">Merlo</option>
              <option value="mendoza-capital">Mendoza Capital</option>
              <option value="san-miguel-de-tucuman">San Miguel de Tucumán</option>
              <option value="salta-capital">Salta Capital</option>
              <option value="neuquen-capital">Neuquén Capital</option>
              <option value="resistencia">Resistencia</option>
              <option value="posadas">Posadas</option>
              <option value="parana">Paraná</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Estado de Mora
            </label>
            <select
              value={filters.delinquencyStatus}
              onChange={(e) => updateFilter('delinquencyStatus', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Todos los estados</option>
              <option value="al-dia">Al día</option>
              <option value="mora-1-30">Mora 1-30 días</option>
              <option value="mora-31-60">Mora 31-60 días</option>
              <option value="mora-60-plus">Mora +60 días</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rango Etario
            </label>
            <select
              value={filters.ageRange}
              onChange={(e) => updateFilter('ageRange', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Todas las edades</option>
              <option value="18-25">18-25 años</option>
              <option value="26-35">26-35 años</option>
              <option value="36-45">36-45 años</option>
              <option value="46-55">46-55 años</option>
              <option value="56-plus">56+ años</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Scoring
            </label>
            <select
              value={filters.scoring}
              onChange={(e) => updateFilter('scoring', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Todos los scores</option>
              <option value="alto">Alto (80-100)</option>
              <option value="medio">Medio (60-79)</option>
              <option value="bajo">Bajo (40-59)</option>
              <option value="muy-bajo">Muy Bajo (0-39)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed dark:focus:ring-offset-gray-800"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Users className="w-4 h-4 mr-2" />
          )}
          {isLoading ? 'Generando...' : 'Generar Audiencia'}
        </button>
      </form>
    </div>
  );
}