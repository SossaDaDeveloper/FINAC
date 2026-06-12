export interface BusinessSummary {
  businessType: string;
  location: string;
  operationalBehavior: string;
}

export interface ExtractedSignals {
  estimatedDailyRevenueMin: number;
  estimatedDailyRevenueMax: number;
  estimatedMonthlyRevenue: number;
  transactionConsistency: "Low" | "Medium" | "High";
  businessStability: "New" | "Growing" | "Established";
  digitalActivityLevel: "Low" | "Medium" | "High";
  riskIndicators: string[];
}

export interface DigitalTrustProfile {
  trustScore: number;
  incomeStabilityScore: number;
  transactionReliabilityScore: number;
  businessLongevityScore: number;
  operationalConsistencyScore: number;
  finalClassification: "Low Trust" | "Medium Trust" | "High Trust";
  explanation: string;
}

export interface FinancingEligibility {
  eligible: "YES" | "NO" | "CONDITIONAL";
  recommendedLoanRangeMin: number;
  recommendedLoanRangeMax: number;
  reason: string;
}

export interface ProductiveAsset {
  assetName: string;
  costMin: number;
  costMax: number;
  expectedImpact: string;
}

export interface EconomicImpact {
  incomeChangeDescription: string;
  jobCreationPotential: string;
  operationalImprovement: string;
}

export interface SimulatedPeriod {
  trustScore: number;
  eligibilityTier: string;
  loanCapacityMin: number;
  loanCapacityMax: number;
}

export interface FeedbackLoop {
  after3Months: SimulatedPeriod;
  after6Months: SimulatedPeriod;
}

export interface UnderwritingResponse {
  businessSummary: BusinessSummary;
  extractedSignals: ExtractedSignals;
  digitalTrustProfile: DigitalTrustProfile;
  financingEligibility: FinancingEligibility;
  productiveAssets: ProductiveAsset[];
  economicImpact: EconomicImpact;
  feedbackLoop: FeedbackLoop;
}
