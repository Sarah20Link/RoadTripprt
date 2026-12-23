import { go } from '../nav';
import { fuelLeft, useApp } from '../state/store';

/**
 * Takes one round of fuel, or sends the player to the toll plaza when the tank is dry.
 * The server has to be the judge of this once accounts exist: see docs/backend-plan.md.
 */
export function startRound(): boolean {
  const s = useApp.getState();
  if (fuelLeft(s) <= 0) {
    go('Toll', { outOfFuel: true });
    return false;
  }
  s.burnFuel();
  return true;
}
