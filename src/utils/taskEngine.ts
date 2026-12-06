import { PlayerState, PlayerTask, LifecycleTrack } from '../types/game';

/**
 * Service Name: CabalTaskAllocationEngine
 * Executes upon player's transaction state crossing a RANK_UPGRADE parameter,
 * or at daily cron processing intervals.
 */
export class CabalTaskAllocationEngine {
  /**
   * Evaluates the Public Legacy Loophole Logic:
   * If player.publicLegacy >= 80, the engine executes an override bypass:
   * audit_risk_enforcement = FALSE, court_paper_vulnerability = FALSE
   */
  public static evaluatePublicLegacyLoophole(player: PlayerState): boolean {
    return player.publicLegacy >= 80;
  }

  /**
   * Generates dynamic tasks via the Algorithmic Deterministic Fork
   */
  public static generateTaskBatch(player: PlayerState): PlayerTask[] {
    const isInsideTrack = player.lifecycleTrack === 'INSIDE_BUREAUCRAT';
    const hasHighSiphonedCapital = player.siphonedCapitalTotal >= 1_500_000;
    const hasLowOverheadClean = player.auditRisk < 35 && player.launderingExposure < 35;

    const tasks: PlayerTask[] = [];

    // Fork 1: Inside Core State vs Outside Private Track
    if (isInsideTrack) {
      if (hasHighSiphonedCapital) {
        // Rule 2a (Public Desk Clerk with high siphoned capital collections)
        tasks.push({
          id: 'task_' + Date.now() + '_1',
          type: 'Build',
          entity: 'Ward_Secretariat_Asset',
          title: 'Construct Community Ward Secretariat',
          description: 'Channel siphoned file fee allocations into physical municipal brick-and-mortar to launder civil servant reputation.',
          requiredLegacy: 55,
          targetProgress: 1,
          currentProgress: 0,
          completed: false,
          rewardCash: 1_200_000,
          rewardClout: 15,
          trackFork: 'INSIDE_CORE_STATE',
        });
      } else {
        tasks.push({
          id: 'task_' + Date.now() + '_1',
          type: 'Extract',
          entity: 'Bureaucratic_Stamp_Levy',
          title: 'Siphon Stamp Duty Friction Levies',
          description: 'Leverage ministry desk approvals to extract unlogged processing surcharges from commercial contractors.',
          requiredLegacy: 40,
          targetProgress: 3,
          currentProgress: 0,
          completed: false,
          rewardCash: 650_000,
          rewardClout: 8,
          trackFork: 'INSIDE_CORE_STATE',
        });
      }
    } else {
      // Outside Private Track
      if (hasLowOverheadClean) {
        // Rule 2b (Private Corporate Freelancer skipping upfront capital costs)
        tasks.push({
          id: 'task_' + Date.now() + '_1',
          type: 'Supervise',
          entity: 'State_Funded_Plaza_Asset',
          title: 'Supervise State-Funded Commercial Plaza',
          description: 'Take charge of commercial plaza execution on state retainer, taking windfall management overrides with zero upfront equity.',
          requiredLegacy: 55,
          targetProgress: 1,
          currentProgress: 0,
          completed: false,
          rewardCash: 1_800_000,
          rewardClout: 20,
          trackFork: 'OUTSIDE_PRIVATE_TRACK',
        });
      } else {
        tasks.push({
          id: 'task_' + Date.now() + '_1',
          type: 'Launder',
          entity: 'Shadow_Venture_Tranche',
          title: 'Route Anonymous Private Angel Tranche',
          description: 'Funnel dark offshore syndicate liquidity through registered fintech front companies to scrub provenance.',
          requiredLegacy: 45,
          targetProgress: 2,
          currentProgress: 0,
          completed: false,
          rewardCash: 2_500_000,
          rewardClout: 12,
          trackFork: 'OUTSIDE_PRIVATE_TRACK',
        });
      }
    }

    // Common Strategic Muscle Directive
    tasks.push({
      id: 'task_' + Date.now() + '_2',
      type: 'Deploy',
      entity: 'Motor_Park_Garrison',
      title: 'Station Enforcers at Strategic Transport Depot',
      description: 'Solidify market dominance coefficients by maintaining at least 50 [City Boys] at an active district interchange.',
      requiredLegacy: 45,
      targetProgress: 1,
      currentProgress: 0,
      completed: false,
      rewardCash: 800_000,
      rewardClout: 10,
      trackFork: isInsideTrack ? 'INSIDE_CORE_STATE' : 'OUTSIDE_PRIVATE_TRACK',
    });

    return tasks;
  }
}
