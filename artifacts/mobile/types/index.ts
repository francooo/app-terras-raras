export interface RareEarthElement {
  id: number;
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number;
  category: "Lantanídeo" | "Estratégico";
  description: string;
  applications: string[];
  brazilReservesTons: number;
  brazilStates: string[];
  globalRank: number;
  colorHex: string;
  isFeatured?: boolean;
}

export interface Investment {
  id: number;
  title: string;
  type: "ação" | "ETF" | "FII" | "debênture" | "projeto" | "startup";
  ticker: string;
  exchange: string;
  relatedElements: string[];
  description: string;
  currentPrice: number;
  currency: string;
  url: string;
  changePercent: number;
  source: string;
}

export interface MarketNews {
  id: number;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  relatedElements: string[];
  tags: string[];
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface PortfolioItem {
  investmentId: number;
  addedAt: string;
}
