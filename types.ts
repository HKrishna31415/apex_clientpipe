export enum PipelineStage {
  Prospect = "Prospect",
  Qualified = "Qualified",
  Proposal = "Proposal",
  OnHold = "On Hold",
  AwaitingFunding = "Awaiting Internal Funding",
  ClosedWon = "Closed Won",
  ClosedLost = "Closed Lost",
}

export enum CompanyType {
  Public = "Public",
  Private = "Private",
  Government = "Government",
}

export interface MarketLogistics {
  destinationPort: string;
  distance: number; // in km
  dutyRate: number; // as a decimal, e.g., 0.05 for 5%
  vatRate: number; // as a decimal
}

export interface SalesDetails {
  units: number;
  pricePerUnit: number;
  costPerUnit: number; // This will now represent FOB cost
}

export interface LeaseDetails {
  units: number;
  monthlyLease: number;
  termMonths: number;
}

export interface Potential {
  directSales: SalesDetails;
  leaseModel: LeaseDetails;
}

export interface Payout {
  name: string;
  percentage: number;
}

export interface AttachedFile {
  name: string;
  url: string; // Placeholder for now
  type: 'LOI' | 'Proof' | 'Contract' | 'Other';
  uploadedAt: string;
}

export interface Client {
  id: number;
  name:string;
  domain: string; // e.g., "aramco.com"
  logoUrl?: string;
  stage: PipelineStage;
  demand: string;
  potential: Potential;
  nextStep: string;
  location: string; // e.g., "Houston, USA"
  companyType: CompanyType;
  stationCount: string;
  dealOrigin: string;
  payouts: Payout[];
  marketKey: string; // Used to look up logistics data
  attachments?: AttachedFile[];
}