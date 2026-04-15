export interface Minileagues {
  minileagues: Minileague[];
}

export interface Minileague {
  id: number;
  name: string;
  invite_code: string;
  is_owner: boolean;
  participants: Participant[];
  price_pool: number | null;
  price_pool_division: Record<string, number | null> | null;
}

export interface Participant {
  username: string;
  points: number;
  position: number;
  tag: 'vip' | 'isport' | null;
}
