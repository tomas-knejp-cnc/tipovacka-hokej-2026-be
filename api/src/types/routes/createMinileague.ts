export interface CreateMinileagueRequest {
  name: string;
}

export interface CreateMinileagueResponse {
  id: number;
  name: string;
  invite_code: string;
}
