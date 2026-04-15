// Players are no longer part of the 2026 schema. The "WithPlayers" filename
// is kept for minimal churn but the content is now a simple Team shape.

export interface Team {
  id: number;
  name: string;
  flag_code: string;
  group_code: 'a' | 'b';
}

// Legacy re-exports so existing callers keep compiling; points at the same type.
export type TeamWithPlayers = Team;
