import React, { useRef, useEffect, useState } from 'react';
import {
  Compass,
  Navigation,
  Crosshair,
  Building2,
  Swords,
  Scale,
  Eye,
  Plane,
} from 'lucide-react';
import { District, DistrictId, PlayerState, TransportOption } from '../types/game';
import { TRANSPORTS } from '../data/initialData';
import { sound } from '../utils/audio';
import { formatNaira } from '../utils/gameUtils';

interface InteractiveMapCanvasProps {
  player: PlayerState;
  districts: District[];
  onSelectDistrict: (districtId: DistrictId) => void;
  onInitiateTravel: (districtId: DistrictId, transport: TransportOption) => void;
  onOpenCombatArena: (districtId: DistrictId) => void;
  onOpenCourtroom: (districtId: DistrictId) => void;
}

interface MapVehicle {
  id: string;
  type: 'danfo' | 'sedan' | 'hilux' | 'boat';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  color: string;
}

export const InteractiveMapCanvas: React.FC<InteractiveMapCanvasProps> = ({
  player,
  districts,
  onSelectDistrict,
  onInitiateTravel,
  onOpenCombatArena,
  onOpenCourtroom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Moving avatar state
  const [avatarPos, setAvatarPos] = useState<{ x: number; y: number }>({ x: 180, y: 320 });
  const [targetPos, setTargetPos] = useState<{ x: number; y: number } | null>(null);
  const [isTraveling, setIsTraveling] = useState<boolean>(false);
  const [flightPlane, setFlightPlane] = useState<{ x: number; y: number; angle: number }>({
    x: -50,
    y: 100,
    angle: 0.35,
  });

  // Coordinates mapping on canvas (800 x 500)
  const districtCoords: Record<DistrictId, { x: number; y: number; color: string }> = {
    mushin: { x: 160, y: 320, color: '#f59e0b' },
    oshodi: { x: 260, y: 220, color: '#eab308' },
    ikeja: { x: 380, y: 160, color: '#3b82f6' },
    marina: { x: 320, y: 380, color: '#10b981' },
    vi_eko: { x: 480, y: 400, color: '#06b6d4' },
    ikoyi_banana: { x: 600, y: 360, color: '#8b5cf6' },
    lekki_epe: { x: 680, y: 250, color: '#ec4899' },
    aso_rock: { x: 710, y: 90, color: '#e11d48' },
  };

  // Sync avatar to current player district on mount
  useEffect(() => {
    const coords = districtCoords[player.currentDistrictId];
    if (coords) {
      setAvatarPos({ x: coords.x, y: coords.y });
    }
  }, [player.currentDistrictId]);

  // Canvas render & animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let vehicles: MapVehicle[] = [
      { id: 'v1', type: 'danfo', x: 180, y: 270, targetX: 360, targetY: 190, speed: 1.2, color: '#fbbf24' },
      { id: 'v2', type: 'danfo', x: 320, y: 380, targetX: 160, targetY: 320, speed: 1.0, color: '#fbbf24' },
      { id: 'v3', type: 'hilux', x: 380, y: 160, targetX: 600, targetY: 360, speed: 1.6, color: '#18181b' },
      { id: 'v4', type: 'boat', x: 250, y: 440, targetX: 550, targetY: 420, speed: 0.8, color: '#0284c7' },
    ];

    let heliAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Map Terrain & Water
      // Lagoon Water Channel
      ctx.fillStyle = '#08172b';
      ctx.beginPath();
      ctx.moveTo(100, 480);
      ctx.bezierCurveTo(240, 420, 380, 450, 520, 410);
      ctx.bezierCurveTo(620, 380, 720, 430, 800, 400);
      ctx.lineTo(800, 500);
      ctx.lineTo(100, 500);
      ctx.closePath();
      ctx.fill();

      // Lagoon waves
      ctx.strokeStyle = '#0f274a';
      ctx.lineWidth = 1;
      for (let y = 430; y < 490; y += 16) {
        ctx.beginPath();
        ctx.moveTo(150, y);
        ctx.bezierCurveTo(300, y - 5, 450, y + 5, 750, y - 3);
        ctx.stroke();
      }

      // Mainland & Island Terrain Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 2. Highway Expressways (Third Mainland Bridge & Lekki-Epe Expressway)
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1e293b';
      ctx.beginPath();
      // Mainland Corridor
      ctx.moveTo(160, 320); // Mushin
      ctx.lineTo(260, 220); // Oshodi
      ctx.lineTo(380, 160); // Ikeja
      ctx.lineTo(710, 90); // Expressway to Abuja Aso Rock
      ctx.stroke();

      // Third Mainland Bridge
      ctx.beginPath();
      ctx.moveTo(260, 220); // Oshodi
      ctx.bezierCurveTo(280, 300, 300, 340, 320, 380); // Marina Bridge
      ctx.lineTo(480, 400); // VI
      ctx.lineTo(600, 360); // Ikoyi
      ctx.lineTo(680, 250); // Lekki
      ctx.stroke();

      // Road Dash Markings
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#64748b';
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(160, 320);
      ctx.lineTo(260, 220);
      ctx.lineTo(380, 160);
      ctx.lineTo(710, 90);
      ctx.moveTo(260, 220);
      ctx.bezierCurveTo(280, 300, 300, 340, 320, 380);
      ctx.lineTo(480, 400);
      ctx.lineTo(600, 360);
      ctx.lineTo(680, 250);
      ctx.stroke();
      ctx.setLineDash([]); // Reset line dash

      // 3. Render moving traffic (Danfo Yellow Minibuses, Escort Hilux, Boats)
      vehicles.forEach((veh) => {
        const dx = veh.targetX - veh.x;
        const dy = veh.targetY - veh.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 3) {
          veh.x += (dx / dist) * veh.speed;
          veh.y += (dy / dist) * veh.speed;
        } else {
          // Swap target to create endless loop
          const tempX = veh.targetX;
          const tempY = veh.targetY;
          veh.targetX = veh.x < 300 ? 550 : 180;
          veh.targetY = veh.y < 300 ? 380 : 200;
        }

        // Draw vehicle body
        ctx.save();
        ctx.translate(veh.x, veh.y);
        ctx.fillStyle = veh.color;
        if (veh.type === 'danfo') {
          // Yellow Danfo with black stripes
          ctx.fillRect(-7, -4, 14, 8);
          ctx.fillStyle = '#000';
          ctx.fillRect(-2, -4, 4, 8); // Black stripe
        } else if (veh.type === 'hilux') {
          // Black Hilux with flashing red/blue light
          ctx.fillRect(-8, -4, 16, 8);
          ctx.fillStyle = Math.sin(Date.now() / 80) > 0 ? '#ef4444' : '#3b82f6';
          ctx.fillRect(-2, -6, 4, 2); // Police siren beacon
        } else {
          // Water barge / boat
          ctx.beginPath();
          ctx.moveTo(-9, -3);
          ctx.lineTo(9, -3);
          ctx.lineTo(5, 4);
          ctx.lineTo(-5, 4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });

      // 4. District Hub Markers
      districts.forEach((d) => {
        const coord = districtCoords[d.id];
        if (!coord) return;

        const isPlayerCurrent = d.id === player.currentDistrictId;
        const isPlayerRuler = d.controlledBy === 'Player';

        // Outer pulse circle if player current
        if (isPlayerCurrent) {
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(coord.x, coord.y, 22 + Math.sin(Date.now() / 200) * 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Node circle
        ctx.fillStyle = coord.color;
        ctx.beginPath();
        ctx.arc(coord.x, coord.y, 10, 0, Math.PI * 2);
        ctx.fill();

        // Inner core
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(coord.x, coord.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Sector Label
        ctx.fillStyle = isPlayerCurrent ? '#fbbf24' : '#e2e8f0';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.name.split('&')[0].trim(), coord.x, coord.y - 16);

        // Control tag
        ctx.fillStyle = isPlayerRuler ? '#10b981' : '#94a3b8';
        ctx.font = '9px monospace';
        ctx.fillText(`[${d.controlledBy === 'Player' ? 'YOUR GARRISON' : d.threatLevel}]`, coord.x, coord.y + 22);
      });

      // 5. Flying Helicopter / Executive Jet in sky with shadow
      setFlightPlane((prev) => {
        let nextX = prev.x + 1.2;
        let nextY = prev.y + 0.55;
        if (nextX > canvas.width + 80) {
          nextX = -80;
          nextY = 60 + Math.random() * 80;
        }
        return { x: nextX, y: nextY, angle: prev.angle };
      });

      // Draw Plane / Helicopter Shadow on ground
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(flightPlane.x - 20, flightPlane.y + 45, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw Flying Aircraft
      ctx.save();
      ctx.translate(flightPlane.x, flightPlane.y);
      ctx.fillStyle = '#f8fafc';

      // Fuselage
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wings
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-4, -14, 8, 28);

      // Tail
      ctx.fillRect(-14, -6, 4, 12);

      // Spinning Rotor / Jet exhaust trail
      heliAngle += 0.4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 18, heliAngle, heliAngle + Math.PI);
      ctx.stroke();

      ctx.restore();

      // 6. Avatar Walking / Convoy Movement
      if (targetPos) {
        const dx = targetPos.x - avatarPos.x;
        const dy = targetPos.y - avatarPos.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 4) {
          const moveSpeed = 3.5;
          const nextX = avatarPos.x + (dx / dist) * moveSpeed;
          const nextY = avatarPos.y + (dy / dist) * moveSpeed;
          setAvatarPos({ x: nextX, y: nextY });

          // Movement trail dust particles
          ctx.fillStyle = 'rgba(245, 158, 11, 0.5)';
          ctx.beginPath();
          ctx.arc(avatarPos.x - (dx / dist) * 8, avatarPos.y - (dy / dist) * 8, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          setAvatarPos({ x: targetPos.x, y: targetPos.y });
          setTargetPos(null);
          setIsTraveling(false);
          sound.playClick();
        }
      }

      // Draw Avatar Marker on canvas
      ctx.save();
      ctx.translate(avatarPos.x, avatarPos.y);

      // VIP Escort Convoy ring
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Avatar Icon Circle
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [avatarPos, targetPos, districts, player.currentDistrictId, flightPlane]);

  // Click handler on canvas to select or move avatar
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    // Find nearest district
    let nearestDist: District | null = null;
    let minDistance = 45; // Hit radius

    districts.forEach((d) => {
      const coord = districtCoords[d.id];
      if (coord) {
        const dist = Math.hypot(clickX - coord.x, clickY - coord.y);
        if (dist < minDistance) {
          minDistance = dist;
          nearestDist = d;
        }
      }
    });

    if (nearestDist) {
      const targetCoord = districtCoords[(nearestDist as District).id];
      onSelectDistrict((nearestDist as District).id);

      if ((nearestDist as District).id !== player.currentDistrictId) {
        sound.playClick();
        setTargetPos({ x: targetCoord.x, y: targetCoord.y });
        setIsTraveling(true);
        const transport = TRANSPORTS.find((t) => t.id === player.transportMode) || TRANSPORTS[0];
        onInitiateTravel((nearestDist as District).id, transport);
      }
    }
  };

  const currentDistrict = districts.find((d) => d.id === player.currentDistrictId) || districts[0];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#0B0F19] overflow-hidden shadow-2xl space-y-4 p-5">
      {/* Simulation Command Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-500 animate-spin" />
            <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
              LIVE SECTOR SIMULATION ENGINE
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs text-zinc-400">Tactical Movement & Ground Operations</span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Real-time transit network. Watch Danfo routes, executive convoys, and aerial helicopter flightpaths.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs font-mono">
            <span className="text-zinc-500">PRESENCE: </span>
            <strong className="text-zinc-100">{currentDistrict.name}</strong>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs font-mono">
            <span className="text-zinc-500">TRANSIT STATUS: </span>
            <strong className={isTraveling ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}>
              {isTraveling ? 'CONVOY EN ROUTE' : 'DEPLOYED ON SITE'}
            </strong>
          </div>
        </div>
      </div>

      {/* The Live Action Canvas */}
      <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-[#060a12] shadow-inner">
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          onClick={handleCanvasClick}
          className="w-full h-auto cursor-crosshair block"
        />

        {/* Overlay Action Buttons on Active Location */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 bg-zinc-950/85 backdrop-blur-md p-3.5 rounded-xl border border-zinc-800 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <Crosshair className="w-4 h-4 text-amber-500" />
            <span className="text-zinc-400">Current Ground Target:</span>
            <span className="font-bold text-zinc-100">{currentDistrict.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playSiren();
                onOpenCombatArena(currentDistrict.id);
              }}
              className="py-1.5 px-3 bg-red-600 hover:bg-red-500 text-white font-mono font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Engage Real Street Fight</span>
            </button>

            {(currentDistrict.id === 'ikeja' || currentDistrict.id === 'aso_rock') && (
              <button
                onClick={() => {
                  sound.playGavel();
                  onOpenCourtroom(currentDistrict.id);
                }}
                className="py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Enter Judicial Courtroom</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
