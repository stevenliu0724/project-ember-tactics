import type { NativePhysicalCandidate, NativePhysicalScoreInput } from "./nativeAiPhysicalScore";
import { nativeAiPhysicalDestinations, NATIVE_RECORD_SIZE, type NativeGridPoint } from "./nativeAiPhysicalDestinations";

export interface NativePhysicalAttackGeometry {
  targetMode: number;
  targetInnerMark: number;
  targetCode: number;
}
export interface NativePhysicalAttackRawCandidate {
  destination: NativeGridPoint;
  targetIndex: number;
  actorRecord: Uint8Array;
  targetRecord: Uint8Array;
}
export type NativePhysicalAttackScoreResolver = (candidate: NativePhysicalAttackRawCandidate) => NativePhysicalScoreInput;

function targetMatches(code: number, group: number): boolean {
  switch (code) {
    case 0: return group === 0;
    case 1: return group !== 0;
    case 2: return group === 1;
    case 3: return group === 2;
    default: return false;
  }
}

/** Port of NativeCommandTargetCells / 0x14818 geometry used by the physical-AI caller. */
function targetCells(width: number, height: number, origin: NativeGridPoint, mode: number, flags: Uint8Array): Set<number> {
  const cells = width * height;
  if (flags.length !== cells || !Number.isInteger(mode) || mode < 0 || mode > 255 ||
      origin.x < 0 || origin.y < 0 || origin.x >= width || origin.y >= height) {
    throw new Error("Native physical target geometry is malformed");
  }
  const found = new Set<number>();
  if (mode >= 0x10) {
    const radius = mode - 0x10;
    for (let x = 0; x < width; x++) if (Math.abs(x - origin.x) <= radius) found.add(origin.y * width + x);
    for (let y = 0; y < height; y++) if (Math.abs(y - origin.y) <= radius) found.add(y * width + origin.x);
    return found;
  }
  const remaining = new Int16Array(cells);
  remaining.fill(-1);
  const queue: NativeGridPoint[] = [origin];
  remaining[origin.y * width + origin.x] = mode;
  found.add(origin.y * width + origin.x);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const p = queue[cursor];
    const budget = remaining[p.y * width + p.x];
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]] as const) {
      const x = p.x + dx, y = p.y + dy;
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const index = y * width + x, flag = flags[index];
      if ((flag & 0x40) !== 0) continue;
      let next = budget - 1;
      if (next < 0) continue;
      if ((flag & 0x80) !== 0) next = 0;
      if (remaining[index] >= next) continue;
      remaining[index] = next;
      found.add(index);
      queue.push({x,y});
    }
  }
  return found;
}

/**
 * Builds the evidence-bounded 0x14237 physical candidate prefix. Movement flags,
 * target flags and raw scoring provenance remain caller-owned; no normalized
 * unit stats or inferred faction data are substituted.
 */
export function buildNativePhysicalAttackCandidates(input: {
  width: number; height: number; records: Uint8Array; count: number; actorIndex: number;
  selector: number; movementBudget: number; geometry: NativePhysicalAttackGeometry;
  movementFlags: Uint8Array; targetFlags: Uint8Array; terrainMoveCodes: Uint8Array;
  costRow: Uint8Array; resolveScoreInput: NativePhysicalAttackScoreResolver;
}): NativePhysicalCandidate[] {
  const {width,height,records,count,actorIndex,selector,movementBudget,geometry,movementFlags,targetFlags,terrainMoveCodes,costRow,resolveScoreInput}=input;
  if (!(records instanceof Uint8Array) || count <= 0 || count > 256 || records.length !== count * NATIVE_RECORD_SIZE ||
      !Number.isInteger(actorIndex) || actorIndex < 0 || actorIndex >= count) throw new Error("Native physical candidate roster/actor is malformed");
  if (!Number.isInteger(geometry.targetInnerMark) || geometry.targetInnerMark < 0 || geometry.targetInnerMark > 255 ||
      !Number.isInteger(geometry.targetCode) || geometry.targetCode < 0 || geometry.targetCode > 3 ||
      !Number.isInteger(geometry.targetMode) || geometry.targetMode < 0 || geometry.targetMode > 255) throw new Error("Native physical candidate geometry is malformed");
  if (typeof resolveScoreInput !== "function") throw new Error("Native physical score resolver is required");

  const destinations=nativeAiPhysicalDestinations({width,height,records,count,actorIndex,selector,initialBudget:movementBudget,baseFlags:movementFlags,terrainMoveCodes,costRow});
  const actorOffset=actorIndex*NATIVE_RECORD_SIZE;
  const actorRecord=records.slice(actorOffset,actorOffset+NATIVE_RECORD_SIZE);
  const result:NativePhysicalCandidate[]=[];
  for(const destination of destinations){
    const cells=targetCells(width,height,destination,geometry.targetMode,targetFlags);
    for(let index=0;index<count;index++){
      const offset=index*NATIVE_RECORD_SIZE,record=records.subarray(offset,offset+NATIVE_RECORD_SIZE);
      if((record[5]&1)!==0||!targetMatches(geometry.targetCode,record[6]))continue;
      const x=record[0],y=record[1];
      if(x>=width||y>=height)throw new Error(`Native physical target ${index} is outside the grid`);
      if(!cells.has(y*width+x))continue;
      if(geometry.targetMode<0x10&&geometry.targetInnerMark>0&&Math.abs(x-destination.x)+Math.abs(y-destination.y)<geometry.targetInnerMark)continue;
      const scoreInput=resolveScoreInput({destination,targetIndex:index,actorRecord:actorRecord.slice(),targetRecord:record.slice()});
      result.push({destinationX:destination.x,destinationY:destination.y,targetIndex:index,input:scoreInput});
    }
  }
  return result;
}
