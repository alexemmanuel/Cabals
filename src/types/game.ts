export type InterfaceView = 'AVATAR_VIEW' | 'DASHBOARD_VIEW';

export type PlayerRankId =
  | 'clerk'
  | 'imam_pastor'
  | 'lg_chairman'
  | 'assembly_member'
  | 'senator'
  | 'governor'
  | 'president';

export interface RankDefinition {
  id: PlayerRankId;
  level: number;
  title: string;
  subtitle: string;
  requiredCash: number; // Hard-Locked Cash Gate (Condition 1)
  requiredLegacy: number; // Public Legacy % (Condition 2)
  requiredMuscleOrSectors: {
    cityBoys: number;
    sectors: number;
  }; // Aggression Metric (Condition 3)
  peerSlots: number; // 0 for Clerk, 5 for Rank 2, up to 11 for President
  judicialImmunity: boolean;
  estateType: string;
  description: string;
}

export type TransportMode =
  | 'danfo'
  | 'keke'
  | 'brt'
  | 'hilux_escort'
  | 'armored_suv'
  | 'private_chopper';

export interface TransportOption {
  id: TransportMode;
  name: string;
  speed: string; // e.g. "Instant", "1 Day", "3 Days"
  costPerTrip: number;
  minRankLevel: number;
  safetyBonus: number;
  description: string;
}

export type DistrictId =
  | 'mushin'
  | 'oshodi'
  | 'ikeja'
  | 'marina'
  | 'vi_eko'
  | 'ikoyi_banana'
  | 'lekki_epe'
  | 'aso_rock';

export interface District {
  id: DistrictId;
  name: string;
  tagline: string;
  gridX: number;
  gridY: number;
  controlledBy: string; // "Player" | "Independent" | Peer Name
  influenceScore: number; // 0 to 100
  cityBoysStationed: number;
  dailyRevenue: number;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Severe';
  infrastructureIds: string[];
  features: string[];
}

export interface InfrastructureProject {
  id: string;
  name: string;
  category: 'Farming' | 'Digital Banking' | 'Tech Startup' | 'Hospital' | 'Roads' | 'Solar Grid';
  districtId: DistrictId;
  buildCost: number;
  legacyBoost: number;
  dailyRoyalty: number;
  built: boolean;
  description: string;
}

export type AllianceOutcome =
  | 'AUTHORITY_MERGER' // Outcome A (Yes)
  | 'LEAKED_BETRAYAL' // Outcome B (Backstab)
  | 'REJECTION_ENEMY'; // Outcome C (No)

export interface PeerCabal {
  id: string;
  name: string;
  alias: string;
  rankTitle: string;
  rankLevel: number;
  districtHQ: DistrictId;
  netWorth: number;
  liquidCash: number;
  cityBoys: number;
  publicLegacy: number;
  auditRisk: number;
  launderingExposure: number;
  avatarSeed: string;
  isPoliticalSeatHolder: boolean; // Senator or Governor holding court immunity
  relationshipStatus: 'Neutral' | 'Allied' | 'Enemy' | 'Traitor';
  allianceTimerYears: number; // 3-year clock for Authority Merger
  enmityTimerYears: number; // 2-year clock for Outcome C Political Enemy
  traitorTimerHours: number; // 48 hours for Traitor leak
  avatarUrl?: string;
}

export interface CrimeWaveEvent {
  id: string;
  title: string;
  districtId: DistrictId;
  description: string;
  bribeOffer: number; // e.g. 800,000
  courtFavorChance: number; // e.g. 50%
  courtReward: number; // 500,000
  streetWarOdds: number; // 60% baseline win probability
  active: boolean;
  createdAt: number;
}

export interface LaunderingChannel {
  id: string;
  name: string;
  location: string;
  ratePerOperation: number;
  cleanPercent: number; // e.g. 85%
  auditExposureIncrease: number; // e.g. +8%
  cooldownSeconds: number;
  description: string;
}

export interface PlayerEstate {
  id: string;
  name: string;
  districtId: DistrictId;
  purchasePrice: number;
  prestigeValue: number;
  dailyMaintenance: number;
  owned: boolean;
}

export type LifecycleTrack = 'INSIDE_BUREAUCRAT' | 'OUTSIDE_FREELANCER';

export interface PlayerTask {
  id: string;
  type: 'Build' | 'Supervise' | 'Extract' | 'Launder' | 'Deploy';
  entity: string; // e.g. 'Ward_Secretariat_Asset', 'State_Funded_Plaza_Asset'
  title: string;
  description: string;
  requiredLegacy: number;
  targetProgress: number;
  currentProgress: number;
  completed: boolean;
  rewardCash: number;
  rewardClout: number;
  trackFork: 'INSIDE_CORE_STATE' | 'OUTSIDE_PRIVATE_TRACK';
}

export interface PlayerState {
  name: string;
  alias: string;
  lifecycleTrack: LifecycleTrack; // Inside Bureaucrat (Clerk) vs Outside Freelancer
  rankId: PlayerRankId;
  currentDistrictId: DistrictId;
  liquidCash: number; // Hard liquid cash
  darkLiquidity: number; // Unlaundered cash
  publicLegacy: number; // 0 to 100% (The Economy Shield)
  auditRisk: number; // 0 to 100%
  launderingExposure: number; // 0 to 100%
  cityBoysCount: number; // Muscle pool
  politicalClout: number; // Political Leverage (0 to 100%) - unlocks Override Bypass
  siphonedCapitalTotal: number;
  tasksCompletedCount: number;
  traitorMarked: boolean;
  traitorRemainingHours: number;
  transportMode: TransportMode;
  prestigeBadges: number; // Infinite Win prestige count
  // Presidential Arena details
  presidentialTerm: 0 | 1 | 2; // 0 = Not president, 1 = First Term, 2 = Second Term
  presidentialYear: number; // Year 1 to 8
  presidentialImmunityActive: boolean;
  // Game clock
  serverDay: number;
  serverYear: number;
  // Stats
  totalBribesPocketed: number;
  tribunalsFaced: number;
  streetWarsWon: number;
  streetWarsLost: number;
  isExiled: boolean;
  exileReason: string;
}

export interface SilentLedger {
  dailyInfrastructureRoyalties: number;
  dailyTerritoryRevenue: number;
  dailyCityBoysPayroll: number;
  dailyEstateMaintenance: number;
  dailyGovernmentSecurityVote: number;
  netDailyCashflow: number;
}

