export interface GridPoint { x: number; y: number; }
export interface ReachableTile extends GridPoint { distance: number; }

/**
 * Breadth-first movement range over four-directional grid edges.
 * The starting tile is not returned. A blocked tile cannot be entered or crossed.
 */
export function findReachableTiles(
  width: number,
  height: number,
  start: GridPoint,
  maxSteps: number,
  isPassable: (x: number, y: number) => boolean
): ReachableTile[] {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error("Grid dimensions must be positive integers");
  }
  if (!Number.isInteger(maxSteps) || maxSteps < 0) {
    throw new Error("Movement range must be a non-negative integer");
  }
  if (start.x < 0 || start.y < 0 || start.x >= width || start.y >= height) {
    throw new Error("Starting point is outside the grid");
  }

  const visited = new Set<string>([`${start.x},${start.y}`]);
  const queue: Array<ReachableTile> = [{ ...start, distance: 0 }];
  const reachable: ReachableTile[] = [];
  const directions: GridPoint[] = [
    { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }
  ];

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current.distance >= maxSteps) continue;
    for (const direction of directions) {
      const x = current.x + direction.x;
      const y = current.y + direction.y;
      const key = `${x},${y}`;
      if (x < 0 || y < 0 || x >= width || y >= height || visited.has(key) || !isPassable(x, y)) continue;
      visited.add(key);
      const next = { x, y, distance: current.distance + 1 };
      reachable.push(next);
      queue.push(next);
    }
  }
  return reachable;
}

export function isReachableTile(tiles: ReachableTile[], point: GridPoint): boolean {
  return tiles.some(tile => tile.x === point.x && tile.y === point.y);
}

/** Returns the shortest path to a goal; excludes start and includes goal. */
export function findShortestPath(width: number, height: number, start: GridPoint,
  isGoal: (point: GridPoint) => boolean, isPassable: (x: number, y: number) => boolean): GridPoint[] | null {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) throw new Error("Grid dimensions must be positive integers");
  if (start.x < 0 || start.y < 0 || start.x >= width || start.y >= height) throw new Error("Starting point is outside the grid");
  const key = (p: GridPoint) => `${p.x},${p.y}`;
  const queue: GridPoint[] = [{ ...start }];
  const visited = new Set<string>([key(start)]);
  const parent = new Map<string, string>();
  const pointByKey = new Map<string, GridPoint>([[key(start), { ...start }]]);
  const directions: GridPoint[] = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];
  let goal: GridPoint | null = isGoal(start) ? { ...start } : null;
  for (let head=0; head<queue.length && !goal; head++) {
    const current=queue[head];
    for (const d of directions) {
      const next={x:current.x+d.x,y:current.y+d.y}, k=key(next);
      if(next.x<0||next.y<0||next.x>=width||next.y>=height||visited.has(k)||!isPassable(next.x,next.y)) continue;
      visited.add(k); parent.set(k,key(current)); pointByKey.set(k,next); queue.push(next);
      if(isGoal(next)){goal=next;break;}
    }
  }
  if(!goal) return null;
  const route: GridPoint[]=[]; let cursor=key(goal);
  while(cursor!==key(start)){route.push(pointByKey.get(cursor)!);cursor=parent.get(cursor)!;}
  return route.reverse();
}
