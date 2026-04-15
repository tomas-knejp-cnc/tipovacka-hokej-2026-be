export interface Rankings {
  users: RankingUser[];
}

export interface RankingUser {
  username: string;
  tag: 'vip' | 'isport' | null;
  points: number;
  position: number;
}
