'use client';

interface TabNavigationProps {
  activeTab: 'analysis' | 'audience';
  onTabChange: (tab: 'analysis' | 'audience') => void;
}

export default function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
      <nav className="-mb-px flex space-x-8">
        <button
          onClick={() => onTabChange('analysis')}
          className={`py-2 px-1 border-b-2 font-medium text-sm ${
            activeTab === 'analysis'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          Análisis de Cliente
        </button>
        <button
          onClick={() => onTabChange('audience')}
          className={`py-2 px-1 border-b-2 font-medium text-sm ${
            activeTab === 'audience'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          Generador de Audiencias
        </button>
      </nav>
    </div>
  );
}