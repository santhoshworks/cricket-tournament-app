export type ExtrasType = 'wide' | 'no_ball' | 'bye' | 'leg_bye' | null;

export interface BallInput {
  runsScored: number;
  extrasType: ExtrasType;
  extrasRuns: number;
}

export function calculateTotalRuns(ball: BallInput): number {
  const { runsScored, extrasType, extrasRuns } = ball;

  switch (extrasType) {
    case 'wide':
      return 1 + extrasRuns;
    case 'no_ball':
      return 1 + runsScored;
    case 'bye':
    case 'leg_bye':
      return extrasRuns;
    default:
      return runsScored;
  }
}

export function isValidDelivery(extrasType: ExtrasType): boolean {
  return extrasType !== 'wide' && extrasType !== 'no_ball';
}
