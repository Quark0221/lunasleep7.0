
export type AppTab = 'home' | 'cat' | 'mystic' | 'social';

export interface CatState {
  name: string;
  happiness: number;
  hunger: number;
  level: number;
  exp: number;
  outfit: 'none' | 'hat' | 'scarf' | 'crown';
  status: 'happy' | 'sleepy' | 'haggard';
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  stardust: number;
  cat: CatState;
  lastInteraction: string;
}

export interface UserState {
  isRegistered: boolean;
  profile: {
    id: string;
    name: string;
    avatar: string;
  };
  stardust: number;
  unlockedRingtones: string[];
  activeRingtone: string;
  friends: Friend[];
  cat: CatState;
  streak: number;
}
