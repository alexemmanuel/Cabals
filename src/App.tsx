import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  InterfaceView,
  PlayerRankId,
  PlayerState,
  District,
  InfrastructureProject,
  PlayerEstate,
  PeerCabal,
  CrimeWaveEvent,
  TransportOption,
  LaunderingChannel,
  DistrictId,
  PlayerTask,
  LifecycleTrack,
} from './types/game';
import {
  RANKS,
  DISTRICTS,
  INFRASTRUCTURE_PROJECTS,
  PLAYER_ESTATES,
  INITIAL_PEERS,
  INITIAL_PLAYER_STATE,
  TRANSPORTS,
} from './data/initialData';
import { loadGameState, saveGameState, clearGameState, getFreshGameData } from './utils/storage';
import { calculateSilentLedger, formatNaira } from './utils/gameUtils';
import { sound } from './utils/audio';
import { CabalTaskAllocationEngine } from './utils/taskEngine';

import { TopBar } from './components/TopBar';
import { DualInterfaceToggle } from './components/DualInterfaceToggle';
import { LagosNewsTicker } from './components/LagosNewsTicker';
import { AvatarView } from './components/AvatarView';
import { DashboardView } from './components/DashboardView';
import { CabalAssemblyLounge } from './components/CabalAssemblyLounge';
import { TribunalAndProbesView } from './components/TribunalAndProbesView';
import { CrimeWaveModal } from './components/CrimeWaveModal';
import { PresidentialArenaModal } from './components/PresidentialArenaModal';
import { ExileScreen } from './components/ExileScreen';
import { RulesModal } from './components/RulesModal';
import { ProjectBriefModal } from './components/ProjectBriefModal';
import { StreetWarCombatArena } from './components/StreetWarCombatArena';
import { CourtroomTribunalArena } from './components/CourtroomTribunalArena';
import { FlightTransitSequence } from './components/FlightTransitSequence';

export default function App() {
  // Load saved state or fresh data
  const initialData = useRef(loadGameState() || getFreshGameData()).current;

  const [player, setPlayer] = useState<PlayerState>(initialData.player);
  const [districts, setDistricts] = useState<District[]>(initialData.districts);
  const [infrastructure, setInfrastructure] = useState<InfrastructureProject[]>(initialData.infrastructure);
  const [estates, setEstates] = useState<PlayerEstate[]>(initialData.estates);
  const [peers, setPeers] = useState<PeerCabal[]>(initialData.peers);

  // Module 2: Automated Task Allocation Engine state
  const [tasks, setTasks] = useState<PlayerTask[]>(() =>
    CabalTaskAllocationEngine.generateTaskBatch(initialData.player)
  );

  // Interface view & navigation state
  const [currentView, setCurrentView] = useState<InterfaceView>('AVATAR_VIEW');
  const [activeTab, setActiveTab] = useState<'operations' | 'terminal' | 'assembly' | 'tribunals'>('operations');

  // Modals & Real Action Simulators
  const [activeCrimeWave, setActiveCrimeWave] = useState<CrimeWaveEvent | null>(null);
  const [activeCombatDistrict, setActiveCombatDistrict] = useState<District | null>(null);
  const [activeCourtroomDistrict, setActiveCourtroomDistrict] = useState<District | null>(null);
  const [activeTransit, setActiveTransit] = useState<{
    destination: District;
    transport: TransportOption;
  } | null>(null);

  const [showPresidentialModal, setShowPresidentialModal] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [showBriefModal, setShowBriefModal] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  // Sync mute state
  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
  };

  // Continuous Server Tick Loop (Every 4 seconds = 1 Server Day, 360 Days = 1 Year)
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayer((prev) => {
        if (prev.isExiled) return prev;

        const nextDay = prev.serverDay + 1;
        const nextYear = nextDay % 360 === 0 ? prev.serverYear + 1 : prev.serverYear;

        // Calculate silent ledger delta
        const ledger = calculateSilentLedger(prev, districts, infrastructure, estates);
        let updatedCash = prev.liquidCash + ledger.netDailyCashflow;

        // Check Module 2 Public Legacy Loophole Logic (>=80% auto-clears audit risk)
        let updatedAudit = prev.auditRisk;
        let updatedExposure = prev.launderingExposure;
        if (CabalTaskAllocationEngine.evaluatePublicLegacyLoophole(prev)) {
          updatedAudit = Math.min(15, updatedAudit);
          updatedExposure = Math.min(15, updatedExposure);
        }

        // Decrease traitor hours if active
        let traitorMarked = prev.traitorMarked;
        let traitorHours = prev.traitorRemainingHours;
        if (traitorMarked && traitorHours > 0) {
          traitorHours -= 1;
          if (traitorHours <= 0) {
            traitorMarked = false;
          }
        }

        // Presidential tenure progression
        let pYear = prev.presidentialYear;
        let pTerm = prev.presidentialTerm;
        if (prev.rankId === 'president') {
          if (nextDay % 90 === 0 && pYear < 8) {
            pYear += 1;
          }
        }

        // Check for Bankruptcy condition
        const playerSectors = districts.filter((d) => d.controlledBy === 'Player').length;
        if (updatedCash <= 0 && prev.cityBoysCount <= 0 && playerSectors <= 0) {
          // Check for Private Partnership Bailout
          const hasActiveAlly = peers.some((p) => p.relationshipStatus === 'Allied');
          if (hasActiveAlly) {
            return {
              ...prev,
              liquidCash: 500_000,
              serverDay: nextDay,
              serverYear: nextYear,
            };
          }

          // Check for Total Collapse (Exile)
          const totalBuiltInfra = infrastructure.filter((i) => i.built).length;
          if (prev.publicLegacy <= 0 && totalBuiltInfra === 0) {
            return {
              ...prev,
              isExiled: true,
              exileReason: 'Hit complete bankruptcy with zero public approval and no royalty infrastructure.',
            };
          }

          // Ultimate Bankruptcy Reset back to Level 1 Clerk
          notify('Bankruptcy triggered! Stripped of title and reset to Level 1 Clerk in starter room.');
          return {
            ...INITIAL_PLAYER_STATE,
            serverDay: nextDay,
            serverYear: nextYear,
            liquidCash: 250_000,
            cityBoysCount: 20,
          };
        }

        return {
          ...prev,
          liquidCash: updatedCash,
          auditRisk: updatedAudit,
          launderingExposure: updatedExposure,
          serverDay: nextDay,
          serverYear: nextYear,
          traitorMarked,
          traitorRemainingHours: traitorHours,
          presidentialYear: pYear,
          presidentialTerm: pTerm,
        };
      });

      // Update peer timers (2-year enmity clock & 3-year alliance clock)
      setPeers((prevPeers) =>
        prevPeers.map((p) => {
          let updated = { ...p };
          if (p.relationshipStatus === 'Enemy' && p.enmityTimerYears > 0) {
            const newTimer = Math.max(0, p.enmityTimerYears - 0.02);
            if (newTimer <= 0) {
              updated.relationshipStatus = 'Neutral';
              updated.enmityTimerYears = 0;
            } else {
              updated.enmityTimerYears = Number(newTimer.toFixed(2));
            }
          }
          if (p.relationshipStatus === 'Allied' && p.allianceTimerYears > 0) {
            const newTimer = Math.max(0, p.allianceTimerYears - 0.015);
            if (newTimer <= 0) {
              updated.relationshipStatus = 'Neutral';
              updated.allianceTimerYears = 0;
            } else {
              updated.allianceTimerYears = Number(newTimer.toFixed(2));
            }
          }
          return updated;
        })
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [districts, infrastructure, estates, peers, notify]);

  // Periodic random Crime Wave generation (every 45 seconds)
  useEffect(() => {
    const crimeInterval = setInterval(() => {
      if (activeCrimeWave || player.isExiled) return;

      const targetDistrict = districts[Math.floor(Math.random() * districts.length)];
      const crimeTitles = [
        'Underground Bunkering & Pipeline Extortion',
        'Black Market FX Smuggling Syndicate',
        'Motor Park Union Territorial Clash',
        'VIP Kidnapping & High-Stakes Ransom Racket',
        'Port Cargo Container Diversion Cartel',
      ];
      const randomTitle = crimeTitles[Math.floor(Math.random() * crimeTitles.length)];

      const newWave: CrimeWaveEvent = {
        id: 'wave_' + Date.now(),
        title: randomTitle,
        districtId: targetDistrict.id,
        description: `An advanced organized crime cartel is operating violently in ${targetDistrict.name}. Choose your response in the console.`,
        bribeOffer: 850_000,
        courtFavorChance: 55,
        courtReward: 500_000,
        streetWarOdds: 60,
        active: true,
        createdAt: Date.now(),
      };

      sound.playSiren();
      setActiveCrimeWave(newWave);
    }, 45000);

    return () => clearInterval(crimeInterval);
  }, [activeCrimeWave, districts, player.isExiled]);

  // Auto-save to localStorage
  useEffect(() => {
    saveGameState({
      player,
      districts,
      infrastructure,
      estates,
      peers,
    });
  }, [player, districts, infrastructure, estates, peers]);

  // HANDLER: Travel to district with live Flight / Convoy Simulation
  const handleTravelToDistrict = (districtId: DistrictId, transport: TransportOption) => {
    if (player.liquidCash < transport.costPerTrip) {
      notify(`Insufficient cash for ${transport.name} trip (${formatNaira(transport.costPerTrip)})`);
      return;
    }

    const dest = districts.find((d) => d.id === districtId);
    if (!dest) return;

    sound.playClick();
    // Launch flight/convoy live simulation
    setActiveTransit({ destination: dest, transport });
  };

  const handleCompleteTransit = () => {
    if (!activeTransit) return;
    const { destination, transport } = activeTransit;

    setPlayer((prev) => ({
      ...prev,
      currentDistrictId: destination.id,
      liquidCash: Math.max(0, prev.liquidCash - transport.costPerTrip),
      transportMode: transport.id,
    }));
    setActiveTransit(null);
    notify(`Arrived at ${destination.name} via ${transport.name}!`);
  };

  // HANDLER: Build infrastructure
  const handleBuildInfrastructure = (infraId: string) => {
    const project = infrastructure.find((p) => p.id === infraId);
    if (!project || project.built) return;

    if (player.liquidCash < project.buildCost) {
      notify(`Cannot afford ${project.name} (${formatNaira(project.buildCost)})`);
      return;
    }

    sound.playCash();
    setPlayer((prev) => {
      const nextLegacy = Math.min(100, prev.publicLegacy + project.legacyBoost);
      return {
        ...prev,
        liquidCash: prev.liquidCash - project.buildCost,
        publicLegacy: nextLegacy,
      };
    });

    setInfrastructure((prev) =>
      prev.map((p) => (p.id === infraId ? { ...p, built: true } : p))
    );

    notify(`Built ${project.name}! +${project.legacyBoost}% Public Legacy & +${formatNaira(project.dailyRoyalty)}/day royalties.`);
  };

  // HANDLER: Purchase estate
  const handlePurchaseEstate = (estateId: string) => {
    const estate = estates.find((e) => e.id === estateId);
    if (!estate || estate.owned) return;

    if (player.liquidCash < estate.purchasePrice) {
      notify(`Insufficient funds for ${estate.name}`);
      return;
    }

    sound.playCash();
    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - estate.purchasePrice,
    }));

    setEstates((prev) =>
      prev.map((e) => (e.id === estateId ? { ...e, owned: true } : e))
    );

    notify(`Acquired ${estate.name}! Prestige increased by +${estate.prestigeValue} pts.`);
  };

  // HANDLER: Run field election campaign
  const handleRunFieldCampaign = (districtId: DistrictId) => {
    const campaignCost = 250_000;
    if (player.liquidCash < campaignCost) {
      notify('Insufficient funds for field campaign (₦250K required)');
      return;
    }

    sound.playClick();
    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - campaignCost,
      publicLegacy: Math.min(100, prev.publicLegacy + 5),
    }));

    setDistricts((prev) =>
      prev.map((d) =>
        d.id === districtId
          ? {
              ...d,
              influenceScore: Math.min(100, d.influenceScore + 15),
              controlledBy: d.influenceScore + 15 >= 70 ? 'Player' : d.controlledBy,
            }
          : d
      )
    );

    notify(`Field campaign executed in ${districts.find((d) => d.id === districtId)?.name}! +5% Legacy and +15% Influence.`);
  };

  // HANDLER: Recruit City Boys
  const handleRecruitCityBoys = (count: number, cost: number) => {
    if (player.liquidCash < cost) {
      notify('Insufficient cash for enforcer recruitment');
      return;
    }

    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - cost,
      cityBoysCount: prev.cityBoysCount + count,
    }));

    notify(`Recruited +${count} City Boys into active registry!`);
  };

  // HANDLER: Deploy City Boys to garrison
  const handleDeployCityBoys = (districtId: string, count: number) => {
    if (player.cityBoysCount < count) {
      notify('Not enough free City Boys in pool');
      return;
    }

    setPlayer((prev) => ({
      ...prev,
      cityBoysCount: prev.cityBoysCount - count,
    }));

    setDistricts((prev) =>
      prev.map((d) =>
        d.id === districtId
          ? {
              ...d,
              cityBoysStationed: d.cityBoysStationed + count,
              controlledBy: d.cityBoysStationed + count >= 60 ? 'Player' : d.controlledBy,
            }
          : d
      )
    );

    notify(`Stationed ${count} City Boys at garrison! Territory security reinforced.`);
  };

  // HANDLER: Money Laundering
  const handleLaunderDarkMoney = (channel: LaunderingChannel) => {
    if (player.darkLiquidity < channel.ratePerOperation) {
      notify('Not enough dark liquidity for this operation');
      return;
    }

    const cleanedAmount = Math.round((channel.ratePerOperation * channel.cleanPercent) / 100);

    setPlayer((prev) => ({
      ...prev,
      darkLiquidity: prev.darkLiquidity - channel.ratePerOperation,
      liquidCash: prev.liquidCash + cleanedAmount,
      auditRisk: Math.min(100, prev.auditRisk + channel.auditExposureIncrease),
      launderingExposure: Math.min(100, prev.launderingExposure + channel.auditExposureIncrease),
    }));

    notify(`Cleaned ${formatNaira(cleanedAmount)} cash via ${channel.name}! (+${channel.auditExposureIncrease}% Exposure)`);
  };

  // HANDLER: Dispatch Executive Directive
  const handleDispatchDirective = (type: 'tax_relief' | 'toll_strike' | 'intel_probe') => {
    if (type === 'tax_relief') {
      if (player.liquidCash < 300_000) {
        notify('Need ₦300K for rice and cash distribution');
        return;
      }
      sound.playCash();
      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash - 300_000,
        publicLegacy: Math.min(100, prev.publicLegacy + 4),
        politicalClout: Math.min(100, prev.politicalClout + 5),
      }));
      notify('Grassroots rice and cash relief disbursed. +4% Public Legacy & +5% Clout!');
    } else if (type === 'toll_strike') {
      sound.playCash();
      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash + 650_000,
        publicLegacy: Math.max(0, prev.publicLegacy - 3),
        auditRisk: Math.min(100, prev.auditRisk + 5),
        siphonedCapitalTotal: prev.siphonedCapitalTotal + 650_000,
      }));
      notify('Aggressive park toll collections extracted: +₦650,000 cash, -3% Legacy.');
    } else if (type === 'intel_probe') {
      if (player.liquidCash < 500_000) {
        notify('Need ₦500K for private intelligence audit');
        return;
      }
      sound.playClick();
      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash - 500_000,
        auditRisk: Math.max(0, prev.auditRisk - 8),
        launderingExposure: Math.max(0, prev.launderingExposure - 8),
        politicalClout: Math.min(100, prev.politicalClout + 8),
      }));
      notify('Auditors scrubbed trace books. -8% Audit Risk & Exposure, +8% Leverage!');
    }
  };

  // HANDLER: Module 2 Switch Lifecycle Track
  const handleSwitchLifecycleTrack = (track: LifecycleTrack) => {
    setPlayer((prev) => {
      const updated = { ...prev, lifecycleTrack: track };
      setTasks(CabalTaskAllocationEngine.generateTaskBatch(updated));
      return updated;
    });
    notify(`Switched origin to: ${track === 'INSIDE_BUREAUCRAT' ? 'The Inside Track (Clerk)' : 'The Outside Track (Freelancer)'}`);
  };

  // HANDLER: Progress task
  const handleProgressTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const newProg = t.currentProgress + 1;
          return {
            ...t,
            currentProgress: newProg,
          };
        }
        return t;
      })
    );
    notify('Executed Task step! Task progress updated.');
  };

  // HANDLER: Claim task reward
  const handleClaimTaskReward = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash + task.rewardCash,
      politicalClout: Math.min(100, prev.politicalClout + task.rewardClout),
      tasksCompletedCount: prev.tasksCompletedCount + 1,
    }));

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );

    notify(`Claimed ${formatNaira(task.rewardCash)} and +${task.rewardClout}% Political Clout!`);
  };

  // HANDLER: Level-Up Execution (Section 1)
  const handleAttemptLevelUp = () => {
    const rankOrder: PlayerRankId[] = [
      'clerk',
      'imam_pastor',
      'lg_chairman',
      'assembly_member',
      'senator',
      'governor',
      'president',
    ];
    const currentIdx = rankOrder.indexOf(player.rankId);
    if (currentIdx >= rankOrder.length - 1) return;

    const nextRankId = rankOrder[currentIdx + 1];
    const nextRank = RANKS[nextRankId];

    const playerSectors = districts.filter((d) => d.controlledBy === 'Player').length;
    const hasCash = player.liquidCash >= nextRank.requiredCash;
    const hasLegacy = player.publicLegacy >= nextRank.requiredLegacy;
    const hasMuscleOrSectors =
      player.cityBoysCount >= nextRank.requiredMuscleOrSectors.cityBoys ||
      playerSectors >= nextRank.requiredMuscleOrSectors.sectors;

    if (!hasCash || !hasLegacy || !hasMuscleOrSectors) {
      notify('Hard level lock active! Check Condition requirements.');
      return;
    }

    sound.playVictory();
    setPlayer((prev) => {
      const updated: PlayerState = {
        ...prev,
        rankId: nextRankId,
        presidentialTerm: nextRankId === 'president' ? 1 : 0,
        presidentialYear: nextRankId === 'president' ? 1 : 0,
        presidentialImmunityActive: nextRankId === 'president',
      };
      setTasks(CabalTaskAllocationEngine.generateTaskBatch(updated));
      return updated;
    });

    notify(`CONGRATULATIONS! You have ascended to: ${nextRank.title}!`);
    if (nextRankId === 'president') {
      setShowPresidentialModal(true);
    }
  };

  // HANDLER: Propose Coalition
  const handleProposeCoalition = (
    peer: PeerCabal,
    stakedCash: number = 0,
    stakedMuscle: number = 0,
    bypassUsed: boolean = false
  ) => {
    let outcome: 'YES' | 'BACKSTAB' | 'NO';

    if (bypassUsed) {
      setPlayer((prev) => ({
        ...prev,
        politicalClout: Math.max(0, prev.politicalClout - 25),
      }));
      outcome = 'YES';
    } else {
      const sovereignDisregardRoll = Math.random() < 0.15;

      if (sovereignDisregardRoll) {
        outcome = Math.random() < 0.5 ? 'YES' : 'NO';
      } else {
        const isHighAuditRisk = peer.auditRisk >= 65 || peer.launderingExposure >= 65;
        const isLowLiquidity = peer.liquidCash < 100_000_000;

        if (isHighAuditRisk) {
          outcome = Math.random() < 0.35 ? 'BACKSTAB' : 'NO';
        } else if (isLowLiquidity) {
          outcome = 'NO';
        } else {
          outcome = 'YES';
        }
      }
    }

    if (outcome === 'YES') {
      sound.playVictory();
      setPeers((prev) =>
        prev.map((p) =>
          p.id === peer.id
            ? {
                ...p,
                relationshipStatus: 'Allied',
                allianceTimerYears: 3,
              }
            : p
        )
      );

      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash + Math.round(peer.liquidCash * 0.25),
        cityBoysCount: prev.cityBoysCount + Math.round(peer.cityBoys * 0.3),
      }));

      notify(`OUTCOME A: Authority Merger accepted by ${peer.name}! Merged authority & muscle. 3-Year Immunity active!`);
    } else if (outcome === 'BACKSTAB') {
      sound.playSiren();
      setPeers((prev) =>
        prev.map((p) =>
          p.id === peer.id
            ? {
                ...p,
                relationshipStatus: 'Traitor',
                traitorTimerHours: 48,
              }
            : p
        )
      );

      setPlayer((prev) => ({
        ...prev,
        traitorMarked: true,
        traitorRemainingHours: 48,
        publicLegacy: Math.max(0, prev.publicLegacy - 15),
      }));

      notify(`OUTCOME B: BACKSTAB! ${peer.name} leaked secret books to rival cartels. Broken-dagger Traitor stamp active!`);
    } else {
      sound.playClick();
      setPeers((prev) =>
        prev.map((p) =>
          p.id === peer.id
            ? {
                ...p,
                relationshipStatus: 'Enemy',
                enmityTimerYears: 2,
              }
            : p
        )
      );

      notify(`OUTCOME C: Coalition Rejected. ${peer.name} is now bound as Political Enemy for exactly 2 Years!`);
    }
  };

  // HANDLER: Private Partnership Bailout
  const handleRequestBailout = (peer: PeerCabal) => {
    sound.playCash();
    const bailoutAmount = Math.min(peer.liquidCash * 0.2, 5_000_000);
    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash + bailoutAmount,
    }));
    notify(`Private Partnership Bailout received from ${peer.name}: +${formatNaira(bailoutAmount)} liquidity!`);
  };

  // HANDLER: Crime Wave Option Tree
  const handleCrimeWaveBribe = () => {
    if (!activeCrimeWave) return;
    setPlayer((prev) => ({
      ...prev,
      darkLiquidity: prev.darkLiquidity + activeCrimeWave.bribeOffer,
      publicLegacy: Math.max(0, prev.publicLegacy - 12),
      auditRisk: Math.min(100, prev.auditRisk + 15),
      totalBribesPocketed: prev.totalBribesPocketed + 1,
    }));
    setActiveCrimeWave(null);
    notify(`Path 1 chosen: Pocketed ${formatNaira(activeCrimeWave.bribeOffer)} bribe. Avoided enemy activation.`);
  };

  const handleCrimeWaveCourt = () => {
    if (!activeCrimeWave) return { won: false, message: 'No wave active' };
    const roll = Math.random() * 100;
    const isFavor = roll <= activeCrimeWave.courtFavorChance;

    if (isFavor) {
      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash + activeCrimeWave.courtReward,
        publicLegacy: Math.min(100, prev.publicLegacy + 15),
      }));
      return {
        won: true,
        message: `VICTORY IN COURT: Received ${formatNaira(activeCrimeWave.courtReward)} reward + 1x Legacy boost!`,
      };
    } else {
      setPeers((prev) =>
        prev.map((p, idx) =>
          idx === 0 && p.relationshipStatus === 'Neutral'
            ? { ...p, relationshipStatus: 'Enemy', enmityTimerYears: 2 }
            : p
        )
      );
      return {
        won: false,
        message: 'DISFAVORED BY COURT: Legal case collapsed. Activated aggressive syndicate enemies!',
      };
    }
  };

  const handleCrimeWaveStreetWar = () => {
    if (!activeCrimeWave) return { won: false, message: 'No wave active' };
    const roll = Math.random() * 100;
    const isWin = roll <= activeCrimeWave.streetWarOdds;

    if (isWin) {
      sound.playVictory();
      setPlayer((prev) => ({
        ...prev,
        liquidCash: prev.liquidCash + 1_000_000,
        publicLegacy: Math.min(100, prev.publicLegacy + 30),
        streetWarsWon: prev.streetWarsWon + 1,
      }));
      return {
        won: true,
        message: 'SECURITY VICTORY: Street battle won! 2x Public Legacy Multiplier Spike & +₦1,000,000 Payout!',
      };
    } else {
      sound.playSiren();
      setPlayer((prev) => ({
        ...prev,
        liquidCash: Math.max(0, prev.liquidCash - 1_000_000),
        publicLegacy: Math.max(0, prev.publicLegacy - 30),
        streetWarsLost: prev.streetWarsLost + 1,
      }));
      setPeers((prev) =>
        prev.map((p) => (p.relationshipStatus === 'Allied' ? { ...p, relationshipStatus: 'Neutral' } : p))
      );
      return {
        won: false,
        message: 'SECURITY FAILURE: Lost street clash. -2x Legacy, -₦1,000,000 civilian payout, and security allies defected!',
      };
    }
  };

  // HANDLER: Fight Impeachment Tribunal
  const handleFightTribunal = (lawyerFee: number) => {
    if (player.liquidCash < lawyerFee) {
      return { won: false, message: 'Insufficient funds for legal retainer' };
    }

    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - lawyerFee,
      tribunalsFaced: prev.tribunalsFaced + 1,
    }));

    if (player.publicLegacy >= 80) {
      return {
        won: true,
        message: 'SOVEREIGN PASS WAIVER: Your 80%+ Public Legacy completely shields you from indictment!',
      };
    }

    const bonus = lawyerFee >= 15_000_000 ? 50 : lawyerFee >= 3_000_000 ? 25 : 0;
    const winOdds = 45 + bonus - player.auditRisk * 0.3;
    const won = Math.random() * 100 <= winOdds;

    if (won) {
      return {
        won: true,
        message: 'TRIBUNAL DISMISSED: The court ruled all asset acquisition within constitutional bounds!',
      };
    } else {
      const rankOrder: PlayerRankId[] = [
        'clerk',
        'imam_pastor',
        'lg_chairman',
        'assembly_member',
        'senator',
        'governor',
        'president',
      ];
      const curIdx = rankOrder.indexOf(player.rankId);
      const demotedRankId = curIdx > 0 ? rankOrder[curIdx - 1] : 'clerk';

      setPlayer((prev) => ({
        ...prev,
        rankId: demotedRankId,
        cityBoysCount: Math.round(prev.cityBoysCount * 0.5),
      }));

      return {
        won: false,
        message: `STEP-DOWN CLAUSE ENFORCED: Impeached! Demoted to ${RANKS[demotedRankId].title}, peer slots suspended, 50% City Boys mutinied!`,
      };
    }
  };

  // HANDLER: Asset Probe on Enemy
  const handleLaunchAssetProbe = (enemy: PeerCabal) => {
    if (player.liquidCash < 500_000) {
      return { success: false, message: 'Need ₦500K probe mobilization fund', darkSiphoned: 0 };
    }

    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - 500_000,
    }));

    const roll = Math.random() * 100;
    if (roll >= 40) {
      const siphoned = Math.round(enemy.liquidCash * 0.15);
      setPlayer((prev) => ({
        ...prev,
        darkLiquidity: prev.darkLiquidity + siphoned,
      }));
      return {
        success: true,
        message: `PROBE SUCCESS: Uncovered financial anomalies! Siphoned ${formatNaira(siphoned)} in dark liquidity from ${enemy.name}!`,
        darkSiphoned: siphoned,
      };
    } else {
      return {
        success: false,
        message: `PROBE BLOCKED: ${enemy.name}'s legal counsel thwarted the inquiry.`,
        darkSiphoned: 0,
      };
    }
  };

  // HANDLER: Presidential Campaign Conquest
  const handleExecuteCampaignConquest = () => {
    const campaignCost = 5_000_000_000;
    if (player.liquidCash < campaignCost) {
      return { won: false, message: 'Insufficient campaign funds (₦5 Billion required)' };
    }

    setPlayer((prev) => ({
      ...prev,
      liquidCash: prev.liquidCash - campaignCost,
      presidentialTerm: 2,
      presidentialYear: 5,
      publicLegacy: 95,
    }));

    return {
      won: true,
      message: 'HISTORIC RE-ELECTION VICTORY: You have swept the national vote and secured your Second Term (Years 5–8)!',
    };
  };

  // HANDLER: Voluntary Prestige Reset
  const handleVoluntaryPrestigeReset = () => {
    const nextBadges = player.prestigeBadges + 1;
    setPlayer({
      ...INITIAL_PLAYER_STATE,
      prestigeBadges: nextBadges,
      serverDay: player.serverDay + 1,
      serverYear: player.serverYear,
    });
    setDistricts(JSON.parse(JSON.stringify(DISTRICTS)));
    setInfrastructure(JSON.parse(JSON.stringify(INFRASTRUCTURE_PROJECTS)));
    setEstates(JSON.parse(JSON.stringify(PLAYER_ESTATES)));
    setPeers(JSON.parse(JSON.stringify(INITIAL_PEERS)));
    setShowPresidentialModal(false);
    notify(`VOLUNTARY PRESTIGE RESET COMPLETED! Awarded Prestige Victory Badge #${nextBadges}. The legend begins anew.`);
  };

  // HANDLER: Fresh start from Exile
  const handleRestartFresh = () => {
    clearGameState();
    const fresh = getFreshGameData();
    setPlayer(fresh.player);
    setDistricts(fresh.districts);
    setInfrastructure(fresh.infrastructure);
    setEstates(fresh.estates);
    setPeers(fresh.peers);
  };

  if (player.isExiled) {
    return <ExileScreen reason={player.exileReason} onRestartFresh={handleRestartFresh} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500 selection:text-zinc-950 pb-16">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 border border-amber-500/80 text-zinc-100 text-xs py-3 px-4 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md font-mono">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Bar Contract (3-Zones) */}
      <TopBar
        player={player}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'operations') setCurrentView('AVATAR_VIEW');
          if (tab === 'terminal') setCurrentView('DASHBOARD_VIEW');
        }}
        isMuted={isMuted}
        onToggleSound={toggleSound}
        onOpenRules={() => setShowRulesModal(true)}
        onOpenBrief={() => setShowBriefModal(true)}
      />

      {/* Diagram 1: Permanent Dual-Interface Operations Core Toggle */}
      <DualInterfaceToggle
        currentView={currentView}
        onChangeView={(view) => {
          setCurrentView(view);
          if (view === 'AVATAR_VIEW') setActiveTab('operations');
          if (view === 'DASHBOARD_VIEW') setActiveTab('terminal');
        }}
      />

      {/* Radio Wire Ticker */}
      <LagosNewsTicker serverDay={player.serverDay} serverYear={player.serverYear} />

      {/* Main Operations Viewport */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {/* Presidential Chamber Entrance Button if rank is President */}
        {player.rankId === 'president' && (
          <div className="mb-6 p-4 rounded-xl border border-amber-500/60 bg-amber-950/20 flex flex-col sm:flex-row items-center justify-between gap-3 shadow font-mono">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold">
                Commander-in-Chief Active
              </span>
              <h3 className="text-sm font-bold text-zinc-100 font-sans">Aso Rock Presidential Arena Available</h3>
              <p className="text-xs text-zinc-400">
                Manage presidential decrees, campaign conquest for Year 4, or claim the Infinite Win!
              </p>
            </div>
            <button
              onClick={() => {
                sound.playClick();
                setShowPresidentialModal(true);
              }}
              className="py-2 px-5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow whitespace-nowrap cursor-pointer"
            >
              Enter Presidential Chamber
            </button>
          </div>
        )}

        {/* Tab 1: Operations (Avatar View with Live Map Canvas, Real Combat, & Courtroom triggers) */}
        {activeTab === 'operations' && (
          <AvatarView
            player={player}
            districts={districts}
            infrastructure={infrastructure}
            estates={estates}
            onTravelToDistrict={handleTravelToDistrict}
            onBuildInfrastructure={handleBuildInfrastructure}
            onPurchaseEstate={handlePurchaseEstate}
            onRunFieldCampaign={handleRunFieldCampaign}
            onAttendTribunal={() => setActiveTab('tribunals')}
            onInspectBoardroom={() => setActiveTab('terminal')}
            onOpenCombatArena={(districtId) => {
              const d = districts.find((dist) => dist.id === districtId) || districts[0];
              setActiveCombatDistrict(d);
            }}
            onOpenCourtroom={(districtId) => {
              const d = districts.find((dist) => dist.id === districtId) || districts[0];
              setActiveCourtroomDistrict(d);
            }}
          />
        )}

        {/* Tab 2: Silent Ledger & Directives (Dashboard View) */}
        {activeTab === 'terminal' && (
          <DashboardView
            player={player}
            districts={districts}
            infrastructure={infrastructure}
            estates={estates}
            tasks={tasks}
            onRecruitCityBoys={handleRecruitCityBoys}
            onDeployCityBoys={handleDeployCityBoys}
            onLaunderDarkMoney={handleLaunderDarkMoney}
            onDispatchDirective={handleDispatchDirective}
            onAttemptLevelUp={handleAttemptLevelUp}
            onSwitchLifecycleTrack={handleSwitchLifecycleTrack}
            onProgressTask={handleProgressTask}
            onClaimTaskReward={handleClaimTaskReward}
          />
        )}

        {/* Tab 3: Cabal Assembly (Multiplayer Section 2 & Module 1) */}
        {activeTab === 'assembly' && (
          <CabalAssemblyLounge
            player={player}
            peers={peers}
            onProposeCoalition={handleProposeCoalition}
            onRequestBailout={handleRequestBailout}
          />
        )}

        {/* Tab 4: Tribunals & Asset Probes (Section 4) */}
        {activeTab === 'tribunals' && (
          <TribunalAndProbesView
            player={player}
            peers={peers}
            onFightTribunal={handleFightTribunal}
            onLaunchAssetProbe={handleLaunchAssetProbe}
          />
        )}
      </main>

      {/* REAL COMBAT ARENA: Visceral Animated Street Fight */}
      {activeCombatDistrict && (
        <StreetWarCombatArena
          player={player}
          district={activeCombatDistrict}
          onVictory={() => {
            setPlayer((prev) => ({
              ...prev,
              liquidCash: prev.liquidCash + 1_000_000,
              publicLegacy: Math.min(100, prev.publicLegacy + 30),
              streetWarsWon: prev.streetWarsWon + 1,
            }));
            notify('STREET WAR VICTORY! +2x Legacy spike & +₦1,000,000 Payout!');
          }}
          onDefeat={() => {
            setPlayer((prev) => ({
              ...prev,
              liquidCash: Math.max(0, prev.liquidCash - 1_000_000),
              publicLegacy: Math.max(0, prev.publicLegacy - 30),
              streetWarsLost: prev.streetWarsLost + 1,
            }));
            notify('STREET CLASH LOST! -2x Legacy & -₦1,000,000 civilian damages!');
          }}
          onClose={() => setActiveCombatDistrict(null)}
        />
      )}

      {/* REAL COURTROOM TRIBUNAL ARENA: Live Justice Bench & Gavel Slam */}
      {activeCourtroomDistrict && (
        <CourtroomTribunalArena
          player={player}
          onAcquittal={() => {
            setPlayer((prev) => ({
              ...prev,
              publicLegacy: Math.min(100, prev.publicLegacy + 15),
            }));
            notify('TRIBUNAL ACQUITTAL: High Court dismissed all petitions! +15% Legacy.');
          }}
          onConviction={() => {
            const rankOrder: PlayerRankId[] = [
              'clerk',
              'imam_pastor',
              'lg_chairman',
              'assembly_member',
              'senator',
              'governor',
              'president',
            ];
            const curIdx = rankOrder.indexOf(player.rankId);
            const demotedRankId = curIdx > 0 ? rankOrder[curIdx - 1] : 'clerk';
            setPlayer((prev) => ({
              ...prev,
              rankId: demotedRankId,
              cityBoysCount: Math.round(prev.cityBoysCount * 0.5),
            }));
            notify(`STEP-DOWN CLAUSE ENFORCED: Demoted to ${RANKS[demotedRankId].title}! 50% City Boys mutinied.`);
          }}
          onClose={() => setActiveCourtroomDistrict(null)}
        />
      )}

      {/* FLIGHT TRANSIT SEQUENCE: Helicopter / Executive Convoy Simulation */}
      {activeTransit && (
        <FlightTransitSequence
          destination={activeTransit.destination}
          transport={activeTransit.transport}
          onComplete={handleCompleteTransit}
        />
      )}

      {/* Section 3: Crime Wave Option Tree Modal */}
      {activeCrimeWave && (
        <CrimeWaveModal
          crimeWave={activeCrimeWave}
          district={districts.find((d) => d.id === activeCrimeWave.districtId) || districts[0]}
          onResolveBribe={handleCrimeWaveBribe}
          onResolveCourt={handleCrimeWaveCourt}
          onResolveStreetWar={handleCrimeWaveStreetWar}
          onClose={() => setActiveCrimeWave(null)}
        />
      )}

      {/* Section 5: Presidential Arena Modal */}
      {showPresidentialModal && (
        <PresidentialArenaModal
          player={player}
          onExecuteCampaignConquest={handleExecuteCampaignConquest}
          onVoluntaryPrestigeReset={handleVoluntaryPrestigeReset}
          onClose={() => setShowPresidentialModal(false)}
        />
      )}

      {/* Codex & Rules Modal */}
      {showRulesModal && <RulesModal onClose={() => setShowRulesModal(false)} />}

      {/* Module 3: Development Team Pitch & Manifesto Modal */}
      {showBriefModal && (
        <ProjectBriefModal
          onClose={() => setShowBriefModal(false)}
          onRunTheGrind={() => {
            setShowBriefModal(false);
            setActiveTab('operations');
            setCurrentView('AVATAR_VIEW');
          }}
        />
      )}
    </div>
  );
}
