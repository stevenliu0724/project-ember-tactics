import { describe, expect, it } from "vitest";
import { buildNativePhysicalAttackCandidates } from "./nativeAiPhysicalAttackCandidates";

const record=(x:number,y:number,group:number,inactive=0)=>{const r=new Uint8Array(0x50);r[0]=x;r[1]=y;r[5]=inactive;r[6]=group;return r;};

describe("native physical attack candidate generation",()=>{
  it("keeps destination order and runtime target order while filtering raw records",()=>{
    const records=new Uint8Array(3*0x50);
    records.set(record(0,0,2),0);
    records.set(record(2,0,0),0x50);
    records.set(record(1,1,0,1),0xa0);
    const seen:number[]=[];
    const candidates=buildNativePhysicalAttackCandidates({
      width:3,height:2,records,count:3,actorIndex:0,selector:0,movementBudget:1,
      geometry:{targetMode:0x12,targetInnerMark:0,targetCode:0},
      movementFlags:new Uint8Array(6),targetFlags:new Uint8Array(6),
      terrainMoveCodes:new Uint8Array(6),costRow:new Uint8Array(20).fill(1),
      resolveScoreInput:c=>{seen.push(c.targetIndex);return {actorWord48:4,actorWord4A:0,targetWord48:0,targetWord4A:0,targetWord40:0,targetByte8:1,helper1DEBEResult:0};}
    });
    expect(candidates.length).toBeGreaterThan(0);
    expect(seen.every(i=>i===1)).toBe(true);
    expect(candidates[0]).toMatchObject({destinationX:0,destinationY:0,targetIndex:1});
  });
  it("fails closed when raw roster dimensions do not match",()=>{
    expect(()=>buildNativePhysicalAttackCandidates({
      width:2,height:2,records:new Uint8Array(0x50),count:2,actorIndex:0,selector:0,movementBudget:1,
      geometry:{targetMode:1,targetInnerMark:0,targetCode:0},movementFlags:new Uint8Array(4),
      targetFlags:new Uint8Array(4),terrainMoveCodes:new Uint8Array(4),costRow:new Uint8Array(20),
      resolveScoreInput:()=>({actorWord48:1,actorWord4A:1,targetWord48:1,targetWord4A:1,targetWord40:1,targetByte8:1,helper1DEBEResult:0})
    })).toThrow(/roster/);
  });
});
