// Flight coordinates are in world units. The player stays at z=0.
class FlightRun {
  constructor(mix, seed) {
    this.random = rng(seed);
    const { parts, total } = footprint(mix);
    this.heat = total / (total + 10);
    // Keep every hazard possible, even for a zero-flight or car-free player.
    const weights = [parts[0], parts[2]+parts[3], parts[1]].map(v => .35 + Math.sqrt(v));
    const sum = weights.reduce((a,b) => a+b, 0);
    this.jet = weights[0] / sum;
    this.burger = this.jet + weights[1] / sum;
    this.x = this.y = this.lane = this.time = this.distance = this.score = this.combo = 0;
    this.lives = 3;
    this.done = false;
    this.events = [];
    this.objects = [];
    this.waves = [];
    this.previous = null;
    this.spawn(0);
  }

  steer(direction) {
    if (!this.done) this.lane = Math.max(-1, Math.min(1, this.lane + Math.sign(direction)));
  }

  // Integrate speed 15 -> 27 analytically. Schedule by arrival time at z=0,
  // so accelerating never squeezes the space between two decisions.
  travel(t) { return t * (15 + .2*t); }
  arrival(distance) { return 2*distance / (15 + Math.sqrt(225 + .8*distance)); }

  spawn(at) {
    const cross = this.arrival(at + 44), progress = cross/30;
    const choices = [-1,0,1].filter(l => l !== this.previous);
    const safe = this.previous === null ? 0 : choices[Math.floor(this.random()*2)];
    this.previous = safe;
    const hazards = [-1,0,1].filter(l => l !== safe);
    if (this.random() < .5) hazards.reverse();
    if (this.random() > .12 + .40*this.heat + .48*progress) hazards.pop();
    const items = [{ kind: 'ice', x: safe*2.4, y: 0, z: -44 }];
    for (const lane of hazards) {
      const r = this.random();
      items.push({ kind: r < this.jet ? 'jet' : r < this.burger ? 'burger' : 'car',
        x: lane*2.4, y: 0, z: -44 });
    }
    this.objects.push(...items);
    this.waves.push({ at, cross, items });
    const next = cross + 1.52 - .38*progress;
    this.next = next < 29.95 ? this.travel(next)-44 : Infinity;
  }

  resolve(wave, x) {
    const [ice,...obstacles] = wave.items;
    const hit = obstacles.find(o => Math.abs(x-o.x) <= 1.17);
    if (hit) {
      this.events.push('crash');
      this.combo = 0;
      this.lives--;
    } else if (Math.abs(ice.x-x) <= 1.07) {
      this.events.push('collect');
      this.combo++;
      this.score += 100 + 20*Math.min(5, this.combo-1);
    } else {
      this.combo = 0;
      this.events.push('miss');
      return;
    }
    wave.items = wave.items.filter(item => item !== (hit || ice));
  }

  update(dt) {
    this.events = [];
    if (this.done || !Number.isFinite(dt) || dt <= 0) return;
    const end = Math.min(30, this.time+dt);
    const target = 2.4*this.lane;
    const position = t => target + (this.x-target)*Math.exp(-11*(t-this.time));
    while (this.next <= this.travel(end)) this.spawn(this.next);
    for (const wave of this.waves) {
      // Test the exact crossing instant, even if the frame skips over it.
      if (this.time < wave.cross && wave.cross <= end) {
        this.resolve(wave, position(wave.cross));
        if (!this.lives) break;
      }
    }
    this.x = position(end);
    this.time = end;
    this.y = .095*Math.sin(5.4*end);
    this.distance = this.travel(end);
    this.waves = this.waves.filter(w => this.distance-w.at-44 < 4);
    this.objects = [];
    for (const wave of this.waves) for (const item of wave.items) {
      item.z = this.distance-wave.at-44;
      this.objects.push(item);
    }
    this.done = !this.lives || end >= 30;
  }
}
