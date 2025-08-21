export interface ClientAnalysisRequest {
  identifier: string;
  identifierType: 'dni' | 'email' | 'phone';
}

export interface ClientAnalysisResponse {
  clientId: string;
  isEligible: boolean;
  score: number;
  recommendation: string;
  details: {
    riskFactors: string[];
    positiveFactors: string[];
    contactChannels: string[];
    lastInteraction: string;
    creditScore?: number;
    behaviorAnalysis: {
      engagement: number;
      responsiveness: number;
      purchaseHistory: number;
    };
  };
  timestamp: string;
}