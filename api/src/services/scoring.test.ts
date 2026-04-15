import { describe, it, expect } from 'vitest';
import {
  calculateMatchPoints,
  calculateBonusPoints,
  calculateTournamentWinnerPoints,
} from './scoring';

describe('calculateMatchPoints', () => {
  describe('exact regulation score → 10 points', () => {
    it('0:0 draw', () => {
      expect(calculateMatchPoints({ a: 0, b: 0 }, { a: 0, b: 0 })).toBe(10);
    });
    it('team A wins 3:2', () => {
      expect(calculateMatchPoints({ a: 3, b: 2 }, { a: 3, b: 2 })).toBe(10);
    });
    it('team B wins 2:3', () => {
      expect(calculateMatchPoints({ a: 2, b: 3 }, { a: 2, b: 3 })).toBe(10);
    });
    it('higher-scoring draw 3:3', () => {
      expect(calculateMatchPoints({ a: 3, b: 3 }, { a: 3, b: 3 })).toBe(10);
    });
  });

  describe('correct winner, not exact → 10 − L1 (floored at 1)', () => {
    it('spec example: actual 5:3, tip 2:1 → 5 points', () => {
      expect(calculateMatchPoints({ a: 2, b: 1 }, { a: 5, b: 3 })).toBe(5);
    });
    it('L1=1 (off by one goal on team B) → 9 points', () => {
      // actual 3:2 (A wins by 1), tip 3:1 (A wins by 2), L1=1
      expect(calculateMatchPoints({ a: 3, b: 1 }, { a: 3, b: 2 })).toBe(9);
    });
    it('L1=1 (off by one goal on team A) → 9 points', () => {
      // actual 3:2 (A wins by 1), tip 4:2 (A wins by 2), L1=1
      expect(calculateMatchPoints({ a: 4, b: 2 }, { a: 3, b: 2 })).toBe(9);
    });
    it('correct draw with wrong exact, L1=2 → 8 points', () => {
      // actual 3:3, tip 2:2
      expect(calculateMatchPoints({ a: 2, b: 2 }, { a: 3, b: 3 })).toBe(8);
    });
    it('correct draw, L1=4 → 6 points', () => {
      // actual 3:3, tip 1:1
      expect(calculateMatchPoints({ a: 1, b: 1 }, { a: 3, b: 3 })).toBe(6);
    });
    it('L1=9 (boundary of the clamp) → 1 point', () => {
      // actual 10:0 (A wins), tip 1:0 (A wins), L1=9+0=9
      expect(calculateMatchPoints({ a: 1, b: 0 }, { a: 10, b: 0 })).toBe(1);
    });
    it('L1=10 → clamped to 1 (minimum for correct winner)', () => {
      // actual 10:1 (A wins), tip 1:0 (A wins), L1=9+1=10
      expect(calculateMatchPoints({ a: 1, b: 0 }, { a: 10, b: 1 })).toBe(1);
    });
    it('large L1 (=19) still → 1 point (floor)', () => {
      // actual 20:0 (A wins), tip 1:0 (A wins), L1=19
      expect(calculateMatchPoints({ a: 1, b: 0 }, { a: 20, b: 0 })).toBe(1);
    });
  });

  describe('wrong winner → 0 points', () => {
    it('tip A wins, actual B wins', () => {
      expect(calculateMatchPoints({ a: 3, b: 1 }, { a: 1, b: 3 })).toBe(0);
    });
    it('tip B wins, actual A wins', () => {
      expect(calculateMatchPoints({ a: 1, b: 3 }, { a: 3, b: 1 })).toBe(0);
    });
    it('tip draw, actual A wins', () => {
      expect(calculateMatchPoints({ a: 2, b: 2 }, { a: 3, b: 2 })).toBe(0);
    });
    it('tip draw, actual B wins', () => {
      expect(calculateMatchPoints({ a: 2, b: 2 }, { a: 2, b: 3 })).toBe(0);
    });
    it('tip A wins, actual draw', () => {
      expect(calculateMatchPoints({ a: 3, b: 2 }, { a: 2, b: 2 })).toBe(0);
    });
    it('tip B wins, actual draw', () => {
      expect(calculateMatchPoints({ a: 2, b: 3 }, { a: 2, b: 2 })).toBe(0);
    });
  });
});

describe('calculateBonusPoints', () => {
  it("correct 'yes' → 1", () => {
    expect(calculateBonusPoints('yes', 'yes')).toBe(1);
  });
  it("correct 'no' → 1", () => {
    expect(calculateBonusPoints('no', 'no')).toBe(1);
  });
  it("correct 'A' → 1", () => {
    expect(calculateBonusPoints('A', 'A')).toBe(1);
  });
  it('wrong answer → 0', () => {
    expect(calculateBonusPoints('yes', 'no')).toBe(0);
  });
  it('wrong ABCD answer → 0', () => {
    expect(calculateBonusPoints('A', 'B')).toBe(0);
  });
  it('null user answer → 0', () => {
    expect(calculateBonusPoints(null, 'yes')).toBe(0);
  });
  it('undefined user answer → 0', () => {
    expect(calculateBonusPoints(undefined, 'yes')).toBe(0);
  });
  it('empty-string user answer → 0', () => {
    expect(calculateBonusPoints('', 'yes')).toBe(0);
  });
  it('null correct answer → 0', () => {
    expect(calculateBonusPoints('yes', null)).toBe(0);
  });
  it('both null → 0', () => {
    expect(calculateBonusPoints(null, null)).toBe(0);
  });
  it('case-sensitive mismatch → 0', () => {
    expect(calculateBonusPoints('YES', 'yes')).toBe(0);
  });
});

describe('calculateTournamentWinnerPoints', () => {
  it('correct team → 20', () => {
    expect(calculateTournamentWinnerPoints(7, 7)).toBe(20);
  });
  it('wrong team → 0', () => {
    expect(calculateTournamentWinnerPoints(7, 8)).toBe(0);
  });
  it('user has no pick (null) → 0', () => {
    expect(calculateTournamentWinnerPoints(null, 7)).toBe(0);
  });
  it('user has no pick (undefined) → 0', () => {
    expect(calculateTournamentWinnerPoints(undefined, 7)).toBe(0);
  });
  it('correct answer not yet set (null) → 0', () => {
    expect(calculateTournamentWinnerPoints(7, null)).toBe(0);
  });
  it('both null → 0', () => {
    expect(calculateTournamentWinnerPoints(null, null)).toBe(0);
  });
});
