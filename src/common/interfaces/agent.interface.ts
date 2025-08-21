export interface AgentResponse {
  sentiment: 'positive' | 'neutral' | 'negative';
  permeability: number; // 0-100
  confidence: number; // 0-100
  insights: string[];
}

export interface BaseAgent {
  analyzeClient(clientId: string): Promise<AgentResponse>;
}