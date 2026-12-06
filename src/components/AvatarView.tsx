import React, { useState } from 'react';
import {
  MapPin,
  Building,
  Navigation,
  Compass,
  Landmark,
  Scale,
  Users,
  CheckCircle,
  TrendingUp,
  AlertTriangle,
  Award,
  Swords,
} from 'lucide-react';
import {
  District,
  DistrictId,
  InfrastructureProject,
  PlayerEstate,
  PlayerState,
  TransportOption,
} from '../types/game';
import { RANKS, TRANSPORTS } from '../data/initialData';
import { formatNaira, formatNumber } from '../utils/gameUtils';
import { sound } from '../utils/audio';
import { InteractiveMapCanvas } from './InteractiveMapCanvas';

interface AvatarViewProps {
  player: PlayerState;
  districts: District[];
  infrastructure: InfrastructureProject[];
  estates: PlayerEstate[];
  onTravelToDistrict: (districtId: DistrictId, transport: TransportOption) => void;
  onBuildInfrastructure: (infraId: string) => void;
  onPurchaseEstate: (estateId: string) => void;
  onRunFieldCampaign: (districtId: DistrictId) => void;
  onAttendTribunal: (districtId: DistrictId) => void;
  onInspectBoardroom: (districtId: DistrictId) => void;
  onOpenCombatArena: (districtId: DistrictId) => void;
  onOpenCourtroom: (districtId: DistrictId) => void;
}

export const AvatarView: React.FC<AvatarViewProps> = ({
  player,
  districts,
  infrastructure,
  estates,
  onTravelToDistrict,
  onBuildInfrastructure,
  onPurchaseEstate,
  onRunFieldCampaign,
  onAttendTribunal,
  onInspectBoardroom,
  onOpenCombatArena,
  onOpenCourtroom,
}) => {
  const currentDistrict = districts.find((d) => d.id === player.currentDistrictId) || districts[0];
  const [selectedDistrictId, setSelectedDistrictId] = useState<DistrictId>(player.currentDistrictId);
  const [activeSubTab, setActiveSubTab] = useState<'map' | 'infrastructure' | 'estates' | 'transport'>('map');

  const selectedDistrict = districts.find((d) => d.id === selectedDistrictId) || currentDistrict;
  const rank = RANKS[player.rankId];

  const districtProjects = infrastructure.filter((p) => p.districtId === selectedDistrictId);
  const districtEstates = estates.filter((e) => e.districtId === selectedDistrictId);

  const avatarImageSrc =
    player.rankId === 'clerk' || player.rankId === 'imam_pastor'
      ? '/src/assets/images/avatar_clerk_starter_1792715559641.jpg'
      : '/src/assets/images/avatar_godfather_cabal_1792715560607.jpg';

  return (
    <div className="space-y-6">
      {/* Visual Header / Avatar Physical Status Banner */}
      <div className="relative rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden shadow-lg">
        {/* Cinematic Backdrop */}
        <div className="h-44 sm:h-52 w-full relative overflow-hidden">
          <img
            src={
              player.currentDistrictId === 'aso_rock'
                ? '/src/assets/images/aso_rock_presidential_1792715561165.jpg'
                : '/src/assets/images/lagos_skyline_cabal_1792715559658.jpg'
            }
            alt="City Skyline"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center filter brightness-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />

          {/* Current Physical Sector Indicator */}
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-800 text-xs">
            <Compass className="w-4 h-4 text-amber-400" />
            <span className="text-zinc-400">Current Physical Sector:</span>
            <span className="font-bold text-zinc-100">{currentDistrict.name}</span>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-2 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-800 text-xs font-mono">
            <span className="text-zinc-400">Territory Control:</span>
            <span className={currentDistrict.controlledBy === 'Player' ? 'text-emerald-400 font-semibold' : 'text-zinc-300'}>
              {currentDistrict.controlledBy}
            </span>
          </div>
        </div>

        {/* Avatar Profile & Stats Strip */}
        <div className="px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 -mt-16 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-amber-500/80 shadow-2xl bg-zinc-800 shrink-0">
              <img
                src={avatarImageSrc}
                alt={player.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {player.traitorMarked && (
                <div
                  title="Marked Traitor: Backstab Tag"
                  className="absolute bottom-0 inset-x-0 bg-red-600/90 text-[10px] text-center font-bold text-white py-0.5 font-mono"
                >
                  TRAITOR
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-zinc-100">{player.name}</h1>
                <span className="text-xs text-amber-400 font-mono italic">"{player.alias}"</span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                <span className="font-semibold text-zinc-300">{rank.title}</span> · {rank.subtitle}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500">
                <span>Active Transport: <strong className="text-zinc-300 uppercase font-sans">{TRANSPORTS.find((t) => t.id === player.transportMode)?.name}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Residence: <strong className="text-zinc-300">{rank.estateType}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-zinc-800 pt-3 md:pt-0">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium font-mono">Public Legacy</div>
              <div className="text-sm font-bold font-mono text-zinc-100 flex items-center gap-1.5">
                <span className={player.publicLegacy >= 80 ? 'text-amber-400' : 'text-zinc-200'}>
                  {player.publicLegacy}%
                </span>
                {player.publicLegacy >= 80 && (
                  <span className="text-[10px] text-amber-400 font-sans font-bold">
                    (SOVEREIGN PASS)
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium font-mono">City Boys Muscle</div>
              <div className="text-sm font-bold font-mono text-zinc-100">
                {formatNumber(player.cityBoysCount)} <span className="text-xs text-zinc-400 font-normal">Enforcers</span>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium font-mono">Sectors Under Rule</div>
              <div className="text-sm font-bold font-mono text-emerald-400">
                {districts.filter((d) => d.controlledBy === 'Player').length} / {districts.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub navigation within Avatar View */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => {
            sound.playClick();
            setActiveSubTab('map');
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeSubTab === 'map'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          Live Simulation Map & Actions
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveSubTab('infrastructure');
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeSubTab === 'infrastructure'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          Infrastructure & Royalties
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveSubTab('estates');
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeSubTab === 'estates'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          Residential Estates & Mansions
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveSubTab('transport');
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeSubTab === 'transport'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          Transport Convoy Depot
        </button>
      </div>

      {/* VIEW: Active Grid Map & Live Action Simulator */}
      {activeSubTab === 'map' && (
        <div className="space-y-6">
          {/* Real-time Interactive Map Canvas with Moving Vehicles and Flying Airplanes */}
          <InteractiveMapCanvas
            player={player}
            districts={districts}
            onSelectDistrict={(id) => setSelectedDistrictId(id)}
            onInitiateTravel={(id, transport) => onTravelToDistrict(id, transport)}
            onOpenCombatArena={(id) => onOpenCombatArena(id)}
            onOpenCourtroom={(id) => onOpenCourtroom(id)}
          />

          {/* Tactical Sector Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sector Directory */}
            <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-[#0B0F19] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    Sector Coordinates & Garrison Deployments
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Select any territory to view threat levels, station muscle units, or launch field campaigns.
                  </p>
                </div>
                <span className="text-xs font-mono text-zinc-500">8 SECTORS ACTIVE</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {districts.map((district) => {
                  const isCurrent = district.id === player.currentDistrictId;
                  const isSelected = district.id === selectedDistrictId;
                  const isPlayerControlled = district.controlledBy === 'Player';

                  return (
                    <div
                      key={district.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectedDistrictId(district.id);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-amber-500 bg-zinc-800/80 shadow-md ring-1 ring-amber-500/30'
                          : 'border-zinc-800 bg-[#0d1320] hover:border-zinc-700'
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-amber-500 text-zinc-950 font-bold text-[10px] px-2 py-0.5 rounded shadow font-mono">
                          <Navigation className="w-3 h-3 fill-zinc-950" />
                          <span>AVATAR HERE</span>
                        </div>
                      )}

                      <div className="pr-16">
                        <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
                          {district.name}
                        </h4>
                        <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{district.tagline}</p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-zinc-800/70 flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">
                          Rule: <strong className={isPlayerControlled ? 'text-emerald-400' : 'text-zinc-300'}>{district.controlledBy}</strong>
                        </span>
                        <span className="text-zinc-400 tabular-nums">
                          {formatNaira(district.dailyRevenue)}/day
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected District Physical Interaction Terminal */}
            <div className="rounded-xl border border-zinc-800 bg-[#0B0F19] p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="border-b border-zinc-800 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                    Target Sector Dossier
                  </span>
                  <h3 className="text-lg font-bold text-zinc-100 mt-1">{selectedDistrict.name}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{selectedDistrict.tagline}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-zinc-800/60 font-mono">
                    <span className="text-zinc-400">Current Controller:</span>
                    <span className={selectedDistrict.controlledBy === 'Player' ? 'text-emerald-400 font-bold' : 'text-zinc-200'}>
                      {selectedDistrict.controlledBy}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60 font-mono">
                    <span className="text-zinc-400">Daily Territory Yield:</span>
                    <span className="text-zinc-100 font-bold">{formatNaira(selectedDistrict.dailyRevenue)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60 font-mono">
                    <span className="text-zinc-400">City Boys Stationed:</span>
                    <span className="text-zinc-100">{formatNumber(selectedDistrict.cityBoysStationed)}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium font-mono">Physical Facilities:</span>
                  <ul className="mt-1.5 space-y-1">
                    {selectedDistrict.features.map((feature, idx) => (
                      <li key={idx} className="text-xs text-zinc-300 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons for Avatar */}
              <div className="space-y-2.5 pt-4 border-t border-zinc-800">
                {selectedDistrict.id !== player.currentDistrictId ? (
                  <button
                    onClick={() => {
                      const currentTransport = TRANSPORTS.find((t) => t.id === player.transportMode) || TRANSPORTS[0];
                      onTravelToDistrict(selectedDistrict.id, currentTransport);
                    }}
                    className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm font-mono cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    Deploy Travel via {TRANSPORTS.find((t) => t.id === player.transportMode)?.name}
                  </button>
                ) : (
                  <div className="p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/60 text-center text-xs text-amber-400 font-mono font-medium">
                    Avatar Present on Site
                  </div>
                )}

                {/* Direct Combat & Field Actions */}
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => onOpenCombatArena(selectedDistrict.id)}
                    className="w-full py-2 px-3 bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-200 text-xs font-bold font-mono rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5 text-red-400" />
                    Engage Street War Combat
                  </button>

                  <button
                    onClick={() => onRunFieldCampaign(selectedDistrict.id)}
                    className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer font-mono"
                  >
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    Run Field Election Campaign (₦250K)
                  </button>

                  {(selectedDistrict.id === 'ikeja' || selectedDistrict.id === 'aso_rock') && (
                    <button
                      onClick={() => onOpenCourtroom(selectedDistrict.id)}
                      className="w-full py-2 px-3 bg-blue-950/40 hover:bg-blue-900/60 border border-blue-800/60 text-blue-200 text-xs font-bold font-mono rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Scale className="w-3.5 h-3.5 text-blue-400" />
                      Enter Judicial Courtroom
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: Sector Infrastructure */}
      {activeSubTab === 'infrastructure' && (
        <div className="rounded-xl border border-zinc-800 bg-[#0B0F19] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Building className="w-4 h-4 text-amber-500" />
                Condition 2: The Public Legacy & Economy Shield
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Fund infrastructure to buy public approval and royalties. <strong>Reaching 80%+ completely waives audit risks!</strong>
              </p>
            </div>
            <div className="text-right font-mono">
              <span className="text-xs text-zinc-400">Current Legacy:</span>
              <div className="text-sm font-bold text-amber-400 tabular-nums">
                {player.publicLegacy}% / 100%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {districtProjects.map((project) => (
              <div
                key={project.id}
                className={`p-4 rounded-xl border ${
                  project.built
                    ? 'border-emerald-800/60 bg-emerald-950/15'
                    : 'border-zinc-800 bg-[#0d1320]'
                } flex flex-col justify-between space-y-3`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
                      {project.category}
                    </span>
                    {project.built ? (
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 font-mono">
                        <CheckCircle className="w-3.5 h-3.5" /> Built & Operational
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-500 font-mono">Available Project</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-1">{project.name}</h4>
                  <p className="text-xs text-zinc-400 mt-1">{project.description}</p>
                </div>

                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">
                    Royalty: <strong className="text-emerald-400">+{formatNaira(project.dailyRoyalty)}/day</strong>
                  </span>
                  <span className="text-zinc-400">
                    Legacy: <strong className="text-amber-400">+{project.legacyBoost}%</strong>
                  </span>
                </div>

                {!project.built && (
                  <button
                    onClick={() => onBuildInfrastructure(project.id)}
                    disabled={player.liquidCash < project.buildCost}
                    className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 font-mono ${
                      player.liquidCash >= project.buildCost
                        ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    Build for {formatNaira(project.buildCost)}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: Residential Estates */}
      {activeSubTab === 'estates' && (
        <div className="rounded-xl border border-zinc-800 bg-[#0B0F19] p-6 space-y-4">
          <div className="border-b border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-500" />
              Residential Estates & Sovereign Mansions
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Acquiring private residences in elite districts elevates social prestige, unlocks security quarters, and grants safe harbors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {estates.map((estate) => (
              <div
                key={estate.id}
                className={`p-4 rounded-xl border ${
                  estate.owned
                    ? 'border-amber-600/50 bg-amber-950/15'
                    : 'border-zinc-800 bg-[#0d1320]'
                } flex flex-col justify-between space-y-3`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-400">{districts.find((d) => d.id === estate.districtId)?.name}</span>
                    {estate.owned ? (
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Acquired
                      </span>
                    ) : (
                      <span className="text-zinc-500">For Acquisition</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-1">{estate.name}</h4>
                  <div className="mt-2 text-xs font-mono space-y-1">
                    <div className="flex justify-between text-zinc-400">
                      <span>Prestige:</span>
                      <span className="text-amber-400 font-bold">+{estate.prestigeValue} pts</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Daily Upkeep:</span>
                      <span className="text-zinc-300">-{formatNaira(estate.dailyMaintenance)}/day</span>
                    </div>
                  </div>
                </div>

                {!estate.owned && (
                  <button
                    onClick={() => onPurchaseEstate(estate.id)}
                    disabled={player.liquidCash < estate.purchasePrice}
                    className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition-colors font-mono ${
                      player.liquidCash >= estate.purchasePrice
                        ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    Acquire for {formatNaira(estate.purchasePrice)}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: Transport Convoy Depot */}
      {activeSubTab === 'transport' && (
        <div className="rounded-xl border border-zinc-800 bg-[#0B0F19] p-6 space-y-4">
          <div className="border-b border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Navigation className="w-4 h-4 text-amber-500" />
              Transport Convoy Depot: Ground & Aerial Transit Logistics
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select your transit mode when moving across the active grid map. Advanced helicopters and armored convoys bypass ground friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {TRANSPORTS.map((transport) => {
              const isEquipped = player.transportMode === transport.id;
              const isLocked = rank.level < transport.minRankLevel;

              return (
                <div
                  key={transport.id}
                  className={`p-4 rounded-xl border ${
                    isEquipped
                      ? 'border-amber-500 bg-zinc-800/80 shadow ring-1 ring-amber-500/20'
                      : isLocked
                      ? 'border-zinc-800/60 bg-zinc-900/30 opacity-70'
                      : 'border-zinc-800 bg-[#0d1320]'
                  } flex flex-col justify-between space-y-3`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500 font-mono">{transport.speed}</span>
                      {isEquipped && (
                        <span className="text-amber-400 font-bold text-[11px] font-mono">ACTIVE RIDE</span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-zinc-100 mt-1">{transport.name}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{transport.description}</p>
                    <div className="mt-2 text-xs font-mono space-y-1">
                      <div className="flex justify-between text-zinc-400">
                        <span>Trip Cost:</span>
                        <span className="text-zinc-200">{formatNaira(transport.costPerTrip)}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Safety Escort:</span>
                        <span className="text-emerald-400">+{transport.safetyBonus}%</span>
                      </div>
                    </div>
                  </div>

                  {isLocked ? (
                    <div className="text-[11px] text-zinc-500 text-center py-1.5 bg-zinc-950/60 rounded border border-zinc-800/80 font-mono">
                      Requires Level {transport.minRankLevel} Title
                    </div>
                  ) : !isEquipped ? (
                    <button
                      onClick={() => {
                        sound.playClick();
                        onTravelToDistrict(player.currentDistrictId, transport);
                      }}
                      className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold rounded-lg transition-colors font-mono cursor-pointer"
                    >
                      Equip Transport Mode
                    </button>
                  ) : (
                    <div className="text-xs text-center text-amber-400 py-1 font-mono font-medium">
                      Currently Deployed
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
