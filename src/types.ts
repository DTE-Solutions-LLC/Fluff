export enum GameMode {
  STROKE_PLAY = "Stroke Play",
  MATCH_PLAY = "Match Play",
  SCRAMBLE = "Scramble",
  WOLF = "Wolf",
  NASSAU = "Nassau",
  BINGO_BANGO_BONGO = "Bingo Bango Bongo",
  HANDICAP_TOURNAMENT = "Handicap Tournament"
}

export interface GolfStats {
  fir: number; // Fairways in Regulation
  gir: number; // Greens in Regulation
  putts: number;
  ballsLost: number;
  upAndDowns: number;
  totalRounds: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  handicap: number;
  ghinId?: string;
  stats: GolfStats;
}

export interface ScoreEntry {
  hole: number;
  par: number;
  strokes: number;
  putts: number;
  fir: boolean;
  gir: boolean;
  upAndDown: boolean;
}

export interface Round {
  id?: string;
  userId: string;
  courseName: string;
  date: string;
  totalScore: number;
  totalPar: number;
  holes: ScoreEntry[];
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  totalScore: number;
  thru: number;
  handicap: number;
  netScore: number;
}

export interface TournamentRoom {
  id: string;
  name: string;
  password?: string;
  adminId: string;
  gameMode: GameMode;
  createdAt: string;
  players: Record<string, LeaderboardEntry>;
  isActive: boolean;
}
