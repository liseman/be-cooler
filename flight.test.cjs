const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,'site',file),'utf8');
const FlightRun = new Function(read('game.js')+'\n'+read('flight-logic.js')+'\nreturn FlightRun;')();
const mix = [4,8,4,2,3];

function fly(dt, mode, seed=42) {
  const run = new FlightRun(mix,seed), times = [];
  while (!run.done) {
    const ice = run.objects.find(o => o.kind === 'ice' && o.z < 0);
    if (ice) {
      const lanes = run.objects.filter(o => o.z === ice.z);
      assert.ok(lanes.length>=2 && lanes.length<=3);
      assert.equal(new Set(lanes.map(o=>o.x)).size, lanes.length);
      if (mode === 'collect') run.lane = ice.x/2.4;
      else if (mode === 'crash') run.lane = lanes[1].x/2.4;
      else run.lane = [-1,0,1].find(l => !lanes.some(o=>o.x===l*2.4)) ?? ice.x/2.4;
    }
    const d = run.distance;
    run.update(dt);
    assert(run.distance>d && Math.abs(run.y)<=.1);
    assert(run.time<=30 && run.events.length<=1);
    if (run.events.length) {
      if (mode !== 'miss') assert.deepEqual(run.events,[mode]);
      if (run.events[0] === 'miss') assert.equal(run.combo,0);
      times.push(run.time);
    }
  }
  assert(times.slice(1).every((t,i) => t-times[i]>=1.1));
  return {run,times};
}

test('centered at launch, deterministic hazards, responsive clamped steering',()=>{
  const run = new FlightRun(mix,9);
  assert.deepEqual([run.x,run.y,run.lane,run.lives],[0,0,0,3]);
  assert.deepEqual(run.objects,new FlightRun(mix,9).objects);
  assert(run.objects.every(o=>o.z===-44));
  run.steer(-1);run.steer(-1);run.update(.05);
  assert.equal(run.lane,-1);
  assert(run.x < 0 && run.x > -2.4);
  run.steer(1);run.steer(1);run.steer(1);
  assert.equal(run.lane,1);
  for(let i=0;i<12;i++)run.update(.05);
  assert(Math.abs(run.x-2.4)<.01);
});
test('all safe lanes reachable for 30 seconds, independent of refresh rate',()=>{
  for(const dt of [.05,1/60,1/144]){
    const {run,times}=fly(dt,'collect');
    assert.deepEqual([run.time,run.lives,run.distance],[30,3,630]);
    assert(times.length>=20);
    assert.equal(run.combo,times.length);
    assert.equal(run.score,200*run.combo-300);
  }
});
test('three crashes end a run, with no repeated events',()=>{
  const {run,times}=fly(.05,'crash');
  assert.equal(times.length,3);
  assert.equal(run.lives,0);
  assert(run.time<30);
  const previous=run.time;
  run.update(.05);
  assert.equal(run.time,previous);
  assert.deepEqual(run.events,[]);
});
test('missing crystals in clear lanes costs the streak but no lives',()=>{
  const {run,times}=fly(.025,'miss');
  assert.equal(run.lives,3);
  assert(run.score<200*times.length-300);
});
test('high-flight mixes encounter more jets than car-heavy mixes',()=>{
  function jets(m) {
    let n=0;
    for(let i=1;i<=100;i++)n+=new FlightRun(m,i).objects.filter(o=>o.kind==='jet').length;
    return n;
  }
  assert(jets([100,0,0,0,0])>jets([0,100,0,0,0])+50);
});
