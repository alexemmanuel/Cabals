import {
  District,
  InfrastructureProject,
  PeerCabal,
  PlayerEstate,
  PlayerState,
} from '../types/game';
import {
  DISTRICTS,
  INFRASTRUCTURE_PROJECTS,
  INITIAL_PEERS,
  INITIAL_PLAYER_STATE,
  PLAYER_ESTATES,
} from '../data/initialData';

const STORAGE_KEY_PREFIX = 'cabals_lagos_v1_';

export interface SavedGameState {
  player: PlayerState;
  districts: District[];
  infrastructure: InfrastructureProject[];
  estates: PlayerEstate[];
  peers: PeerCabal[];
  savedAt: number;
}

export function saveGameState(state: {
  player: PlayerState;
  districts: District[];
  infrastructure: InfrastructureProject[];
  estates: PlayerEstate[];
  peers: PeerCabal[];
}) {
  try {
    const payload: SavedGameState = {
      ...state,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY_PREFIX + 'state', JSON.stringify(payload));
  } catch {
    // Storage quota or privacy mode error ignored
  }
}

export function loadGameState(): SavedGameState | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PREFIX + 'state');
    if (!data) return null;
    return JSON.parse(data) as SavedGameState;
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'state');
  } catch {}
}

export function getFreshGameData() {
  return {
    player: { ...INITIAL_PLAYER_STATE },
    districts: JSON.parse(JSON.stringify(DISTRICTS)),
    infrastructure: JSON.parse(JSON.stringify(INFRASTRUCTURE_PROJECTS)),
    estates: JSON.parse(JSON.stringify(PLAYER_ESTATES)),
    peers: JSON.parse(JSON.stringify(INITIAL_PEERS)),
  };
}
