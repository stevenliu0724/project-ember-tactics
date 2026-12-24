import interface NativeGridPoint { x: number; y: number; }
export interface NativePhysicalDestinationInput {
  width: number; height: number; records: Uint8Array; count: number; actorIndex: number;
  selector: number; initialBudget: number; baseFlags: Uint8Array;
  terrainMoveCodes: Uint8Array; costRow: Uint8Array;
}
export const NATIVE_RECORD_SIZE = 0x50;
export const NATIVE_MOVEMENT_COST_ROW_SIZE = 20;
export const NATIVE_GRID_BLOCKED = 0x40;
export const NATIVE_GRID_ZERO_BUDGET = 0x80;
const NEIGHBOURS = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}] as const;
const opposite = (group:number, selector:number) => selector === 0 ? group !== 0 : group === 0;
const same = (group:number, selector:number) => selector === 0 ? group === 0 : group !== 0;
const signed = (n:number) => n > 127 ? n - 256 : n;

/** Faithful raw-input port of 0x145CD -> 0x4E040 -> 0x146D1 -> 0x14B16.
 * Requires the caller-owned live flags, terrain codes and 20-byte cost row.
 * Returns stable Y-major/X-minor destinations, not DFS visitation order.
 */
export function nativeAiPhysicalDestinations(input:NativePhysicalDestinationInput):NativeGridPoint[] {
 const {width,height,records,count,actorIndex,selector,initialBudget,baseFlags,terrainMoveCodes,costRow}=input;
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0||width*height>0xffff) throw new Error("Native AI destination grid dimensions are malformed");
 const cells=width*height;
 if(!(records instanceof Uint8Array)||!Number.isInteger(count)||count<=0||records.length!==count*NATIVE_RECORD_SIZE||!Number.isInteger(actorIndex)||actorIndex<0||actorIndex>=count) throw new Error("Native AI destination roster/actor is malformed");
 if(!Number.isInteger(selector)||selector<0||selector>255||!Number.isInteger(initialBudget)||initialBudget<0||initialBudget>255||baseFlags.length!==cells||terrainMoveCodes.length!==cells||costRow.length!==NATIVE_MOVEMENT_COST_ROW_SIZE) throw new Error("Native AI destination movement inputs are malformed");
 for(let i=0;i<cells;i++) if(terrainMoveCodes[i]>=costRow.length) throw new Error(`Native AI terrain code ${terrainMoveCodes[i]} at cell ${i} is out of bounds`);
 const flags=baseFlags.slice();
 for(let unit=0;unit<count;unit++){ const o=unit*NATIVE_RECORD_SIZE; if((records[o+5]&1)!==0||!opposite(records[o+6],selector)) continue; const x=records[o],y=records[o+1]; if(x>=width||y>=height) throw new Error(`Native AI destination unit ${unit} is outside the grid`); flags[y*width+x]|=NATIVE_GRID_BLOCKED; for(const d of NEIGHBOURS){const nx=x+d.x,ny=y+d.y;if(nx>=0&&ny>=0&&nx<width&&ny<height)flags[ny*width+nx]|=NATIVE_GRID_ZERO_BUDGET;} }
 const ao=actorIndex*NATIVE_RECORD_SIZE, ox=records[ao],oy=records[ao+1];
 if(ox>=width||oy>=height) throw new Error("Native AI destination actor is outside the grid");
 const remaining=new Uint8Array(cells); remaining.fill(0xff); remaining[oy*width+ox]=initialBudget;
 const walk=(x:number,y:number,budget:number):void=>{ for(const d of NEIGHBOURS){const nx=x+d.x,ny=y+d.y;if(nx<0||ny<0||nx>=width||ny>=height)continue;const i=ny*width+nx,cost=costRow[terrainMoveCodes[i]];if(cost>budget)continue;let next=budget-cost;if(signed(next)<=signed(remaining[i])||(flags[i]&NATIVE_GRID_BLOCKED)!==0)continue;if((flags[i]&NATIVE_GRID_ZERO_BUDGET)!==0)next=0;remaining[i]=next;walk(nx,ny,next);} };
 walk(ox,oy,initialBudget);
 for(let unit=0;unit<count;unit++){if(unit===actorIndex)continue;const o=unit*NATIVE_RECORD_SIZE;if((records[o+5]&1)!==0||!same(records[o+6],selector))continue;const x=records[o],y=records[o+1];if(x>=width||y>=height)throw new Error(`Native AI destination unit ${unit} is outside the grid`);remaining[y*width+x]=0xff;}
 const result:NativeGridPoint[]=[];for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(remaining[y*width+x]!==0xff)result.push({x,y});return result;
}