import assert from 'node:assert/strict';
import { nodal, solve, charge } from './solver.ts';
const base = { mode: 'led', supply: 5, r1: 330, r2: 1000, capacitance: .001, closed: true };
const near = (a,b,label) => assert.ok(Math.abs(a-b)<1e-9,`${label}: ${a} != ${b}`);
let r=solve(base);near(r.ledCurrent,3/340,'LED current');near(r.volts[2],2+30/340,'LED voltage');
near(r.supplyCurrent,r.ledCurrent,'LED KCL');near(r.power,r.ledCurrent**2*330,'resistor power');
r=solve({...base,mode:'divider',r1:1000});near(r.volts[2],2.5,'equal divider');near(r.supplyCurrent,.0025,'divider current');
r=solve({...base,mode:'divider',r1:1000,r2:2000});near(r.volts[2],10/3,'asymmetric divider');
const series=solve({...base,mode:'series',r1:1000});near(series.ledCurrent,3/2010,'series resistance');
const parallel=solve({...base,mode:'parallel',r1:1000});near(parallel.ledCurrent,3/510,'parallel resistance');near(parallel.currents[0]+parallel.currents[1],parallel.ledCurrent,'parallel KCL');
r=solve({...base,closed:false});near(r.ledCurrent,0,'unpowered LED');assert.ok(r.volts.every(Number.isFinite));
r=solve({...base,supply:1});near(r.ledCurrent,0,'below threshold LED');
r=solve({...base,supply:9,r1:47});assert.ok(r.unsafe,'overcurrent detected');
r=solve({...base,mode:'rc',r1:1000},2);near(r.tau,1,'time constant');near(r.supplyCurrent,.003,'charge current');
r=solve({...base,mode:'rc',r1:1000,closed:false},2);near(r.supplyCurrent,-.002,'discharge direction');
near(charge(0,5,1,1),5*(1-Math.exp(-1)),'63.2 percent at tau');near(charge(5,0,1,1),5*Math.exp(-1),'discharge at tau');
near(charge(charge(0,5,.3,1),5,.7,1),charge(0,5,1,1),'step-independent exponential');
near(nodal(0,[{a:1,b:2,r:2200}],1)[2],2200,'Thevenin test source');
let cases = 0;
for(const mode of ['led','divider','series','parallel','rc'])for(const supply of [3,5,9])for(const r1 of [47,330,10000]){
 cases++; const s=solve({...base,mode,supply,r1});assert.ok([...s.volts,s.supplyCurrent,s.power,s.tau].every(Number.isFinite));
 if(mode!=='rc'){const balance=s.branches.reduce((sum,b,i)=>sum+(b.a===2?s.currents[i]:b.b===2?-s.currents[i]:0),0);assert.ok(Math.abs(balance)<1e-10,'node 2 KCL sweep');}
}
console.log(`PASS: LED/divider/network/RC invariants and ${cases} finite/KCL parameter combinations`);
