import { calculateTotalRuns, isValidDelivery, ExtrasType } from './runs';

describe('Scoring - Runs Calculator', () => {
  describe('calculateTotalRuns', () => {
    it('should return runs scored when no extras', () => {
      expect(calculateTotalRuns({ runsScored: 4, extrasType: null, extrasRuns: 0 })).toBe(4);
    });

    it('should add 1 for wide plus additional runs', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'wide', extrasRuns: 2 })).toBe(3);
    });

    it('should add 1 for no-ball plus runs scored', () => {
      expect(calculateTotalRuns({ runsScored: 4, extrasType: 'no_ball', extrasRuns: 1 })).toBe(5);
    });

    it('should return extras runs for bye', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'bye', extrasRuns: 2 })).toBe(2);
    });

    it('should return extras runs for leg bye', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'leg_bye', extrasRuns: 3 })).toBe(3);
    });
  });

  describe('isValidDelivery', () => {
    it('should return true for normal delivery', () => {
      expect(isValidDelivery(null)).toBe(true);
    });

    it('should return false for wide', () => {
      expect(isValidDelivery('wide')).toBe(false);
    });

    it('should return false for no-ball', () => {
      expect(isValidDelivery('no_ball')).toBe(false);
    });

    it('should return true for bye', () => {
      expect(isValidDelivery('bye')).toBe(true);
    });

    it('should return true for leg bye', () => {
      expect(isValidDelivery('leg_bye')).toBe(true);
    });
  });
});
