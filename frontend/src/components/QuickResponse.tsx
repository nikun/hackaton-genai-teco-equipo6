'use client';

interface QuickResponseProps {
  result: any;
}

export default function QuickResponse({ result }: QuickResponseProps) {
  if (!result) return null;

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 dark:text-green-400';
      case 'negative': return 'text-red-600 dark:text-red-400';
      case 'neutral': return 'text-yellow-600 dark:text-yellow-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="mt-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
        Respuesta Rápida
      </h3>
      
      <div className="space-y-3">
        <div>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            Sentimiento General: 
          </span>
          <span className={`ml-2 font-semibold capitalize ${getSentimentColor(result.overallSentiment)}`}>
            {result.overallSentiment}
          </span>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            Recomendaciones:
          </p>
          <ul className="space-y-1">
            {result.recommendations?.map((rec: string, index: number) => (
              <li key={index} className="text-sm text-gray-800 dark:text-gray-200 flex items-start">
                <span className="mr-2">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}