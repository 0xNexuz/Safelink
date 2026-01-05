
export enum RiskLevel {
  SAFE = 'SAFE',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface SecurityMetric {
  label: string;
  status: 'passed' | 'failed' | 'warning';
  details: string;
}

export interface AnalysisResult {
  url: string;
  timestamp: string;
  riskLevel: RiskLevel;
  score: number; // 0 to 100
  summary: string;
  threats: string[];
  metrics: SecurityMetric[];
  recommendations: string[];
  groundingSources?: { title: string; uri: string }[];
}

export interface ScanHistory {
  id: string;
  url: string;
  riskLevel: RiskLevel;
  timestamp: string;
}
