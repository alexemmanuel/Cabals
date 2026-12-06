import React, { useEffect } from 'react';
import { Plane, Compass, Wind, Navigation, CheckCircle2 } from 'lucide-react';
import { District, TransportOption } from '../types/game';
import { sound } from '../utils/audio';

interface FlightTransitSequenceProps {
  destination: District;
  transport: TransportOption;
  onComplete: () => void;
}

export const FlightTransitSequence: React.FC<FlightTransitSequenceProps> = ({
  destination,
  transport,
  onComplete,
}) => {
  const isAirTransit = transport.id === 'private_chopper';

  useEffect(() => {
    if (isAirTransit) {
      sound.playHelicopterRotor();
    } else {
      sound.playSiren();
    }

    const timer = setTimeout(() => {
      onComplete();
    }, 2800);

    return () => clearTimeout(timer);
  }, [isAirTransit, onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-2xl bg-[#090d16] border border-amber-500/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-zinc-300">
        {/* Transit Cockpit Header */}
        <div className="bg-[#0f172a] border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 border border-amber-500/60 rounded-lg">
              {isAirTransit ? (
                <Plane className="w-5 h-5 text-amber-400 animate-pulse" />
              ) : (
                <Navigation className="w-5 h-5 text-amber-400 animate-pulse" />
              )}
            </div>
            <div>
              <div className="text-[10px] text-amber-400 uppercase tracking-widest font-bold">
                {isAirTransit ? 'AERIAL HELICOPTER TRANSIT ACTIVE' : 'EXECUTIVE CONVOY TRANSIT'}
              </div>
              <h2 className="text-sm font-bold text-zinc-100">
                Destination: {destination.name}
              </h2>
            </div>
          </div>

          <div className="text-right text-xs text-zinc-400">
            SPEED: <strong className="text-emerald-400 font-bold">{transport.speed}</strong>
          </div>
        </div>

        {/* Flight Simulator Viewport */}
        <div className="relative h-60 bg-gradient-to-b from-[#0284c7] via-[#0369a1] to-[#0f172a] overflow-hidden flex flex-col items-center justify-center">
          {/* Drifting Clouds */}
          <div className="absolute inset-0 opacity-40">
            <div className="absolute top-8 left-12 w-48 h-12 bg-white/40 rounded-full blur-md animate-pulse" />
            <div className="absolute top-20 right-16 w-64 h-16 bg-white/30 rounded-full blur-lg" />
            <div className="absolute bottom-10 left-1/3 w-56 h-14 bg-white/20 rounded-full blur-md" />
          </div>

          {/* Flying Aircraft Sprite */}
          <div className="relative z-10 flex flex-col items-center animate-bounce">
            {isAirTransit ? (
              <div className="relative">
                {/* Rotor Blade Blur */}
                <div className="w-32 h-1 bg-white/80 rounded-full mx-auto animate-spin" />
                <div className="w-20 h-10 bg-zinc-900 border-2 border-amber-400 rounded-2xl flex items-center justify-center text-amber-400 font-black text-xs shadow-2xl mt-1">
                  VIP AIR
                </div>
                {/* Landing skids */}
                <div className="w-24 h-1 bg-zinc-700 mx-auto mt-1" />
              </div>
            ) : (
              <div className="w-24 h-12 bg-zinc-950 border-2 border-amber-500 rounded-xl flex items-center justify-center text-amber-400 font-bold text-xs shadow-2xl">
                SIREN VIP
              </div>
            )}
            <div className="text-[11px] font-bold text-white uppercase tracking-wider mt-3 bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm">
              Crossing Sector Airspace &middot; {destination.name}
            </div>
          </div>

          {/* Artificial Horizon HUD lines */}
          <div className="absolute inset-x-8 top-1/2 border-t border-emerald-400/30" />
          <div className="absolute inset-y-8 left-1/2 border-l border-emerald-400/30" />
        </div>

        {/* Telemetry instruments footer */}
        <div className="bg-[#0b0f19] p-4 flex items-center justify-between border-t border-zinc-800 text-xs">
          <div className="flex items-center gap-4 text-[11px]">
            <span>ALTITUDE: <strong className="text-zinc-100">2,400 FT</strong></span>
            <span>AIRSPEED: <strong className="text-zinc-100">185 KTS</strong></span>
            <span>BEARING: <strong className="text-amber-400">085° ENE</strong></span>
          </div>

          <button
            onClick={onComplete}
            className="py-1.5 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded transition-colors"
          >
            Touch Down Now
          </button>
        </div>
      </div>
    </div>
  );
};
