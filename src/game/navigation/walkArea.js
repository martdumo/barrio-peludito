import { ROOM_LAYOUT, WALK_BOUNDS } from '../constants.js'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/** True if the point is on the visible floor (not on the wall or ceiling). */
export function isFloorPoint(point) {
  return point.y >= ROOM_LAYOUT.floorTop
}

/** Closest point to `point` where Toby can stand. */
export function clampToWalkArea(point) {
  return {
    x: clamp(point.x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX),
    y: clamp(point.y, WALK_BOUNDS.minY, WALK_BOUNDS.maxY),
  }
}

/**
 * Waypoints from `from` to `to`. No furniture stands inside WALK_BOUNDS today,
 * so a straight line is enough. Obstacle avoidance belongs here later.
 */
export function findPath(from, to) {
  return [clampToWalkArea(to)]
}
