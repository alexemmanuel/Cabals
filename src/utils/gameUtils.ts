import {
  District,
  InfrastructureProject,
  PlayerEstate,
  PlayerRankId,
  PlayerState,
  SilentLedger,
} from '../types/game';

export function formatNaira(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000_000) {
    return `₦${(amount / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (Math.abs(amount) >= 1_000_000_000) {
    return `₦${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

export function calculateSilentLedger(
  player: PlayerState,
  districts: District[],
  infrastructure: InfrastructureProject[],
  estates: PlayerEstate[]
): SilentLedger {
  // 1. Royalties from built infrastructure
  const dailyInfrastructureRoyalties = infrastructure
    .filter((p) => p.built)
    .reduce((sum, p) => sum + p.dailyRoyalty, 0);

  // 2. Revenue from player-controlled territories
  const dailyTerritoryRevenue = districts
    .filter((d) => d.controlledBy === 'Player')
    .reduce((sum, d) => sum + d.dailyRevenue, 0);

  // 3. City Boys payroll (₦600 per boy/day food & logistical stipends)
  const dailyCityBoysPayroll = player.cityBoysCount * 600;

  // 4. Estate maintenance
  const dailyEstateMaintenance = estates
    .filter((e) => e.owned)
    .reduce((sum, e) => sum + e.dailyMaintenance, 0);

  // 5. Government Security Vote (Governor = ₦25M/day, President = ₦150M/day)
  let dailyGovernmentSecurityVote = 0;
  if (player.rankId === 'governor') {
    dailyGovernmentSecurityVote = 25_000_000;
  } else if (player.rankId === 'president') {
    dailyGovernmentSecurityVote = 150_000_000;
  }

  const netDailyCashflow =
    dailyInfrastructureRoyalties +
    dailyTerritoryRevenue +
    dailyGovernmentSecurityVote -
    (dailyCityBoysPayroll + dailyEstateMaintenance);

  return {
    dailyInfrastructureRoyalties,
    dailyTerritoryRevenue,
    dailyCityBoysPayroll,
    dailyEstateMaintenance,
    dailyGovernmentSecurityVote,
    netDailyCashflow,
  };
}

export function getRankBadgeColor(rankId: PlayerRankId): { bg: string; text: string; border: string } {
  switch (rankId) {
    case 'clerk':
      return { bg: 'bg-zinc-800', text: 'text-zinc-300', border: 'border-zinc-700' };
    case 'imam_pastor':
      return { bg: 'bg-amber-950/40', text: 'text-amber-400', border: 'border-amber-800/40' };
    case 'lg_chairman':
      return { bg: 'bg-emerald-950/40', text: 'text-emerald-400', border: 'border-emerald-800/40' };
    case 'assembly_member':
      return { bg: 'bg-blue-950/40', text: 'text-blue-400', border: 'border-blue-800/40' };
    case 'senator':
      return { bg: 'bg-indigo-950/40', text: 'text-indigo-400', border: 'border-indigo-800/40' };
    case 'governor':
      return { bg: 'bg-purple-950/40', text: 'text-purple-400', border: 'border-purple-800/40' };
    case 'president':
      return { bg: 'bg-yellow-950/40', text: 'text-yellow-400', border: 'border-yellow-700/60' };
    default:
      return { bg: 'bg-zinc-800', text: 'text-zinc-300', border: 'border-zinc-700' };
  }
}
