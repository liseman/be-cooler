// The same deterministic screen print on canvas and on the public X card.
// Only the illustration is fixed. Inks, particles, highlights, heat rays and
// the microperforation pattern at the right come from this particular deal.
function paintEdition(img,p,w,h,card){
  const rand=rng((card.seed|0)^Math.imul(card.number||0,1597334677)), m=card.mix;
  const hot=footprint(m).total/20, cool=m[4]/35;
  const tint=[rand()*30-16+Math.min(15,hot*14),rand()*25-14,rand()*43-20+Math.min(25,cool*25)];
  const sat=.88+rand()*.38;
  const clamp=n=>Math.max(0,Math.min(255,n));
  for(let j=0;j<232*3;j+=3){
    const l=(p[j]*.24+p[j+1]*.59+p[j+2]*.17);
    for(let a=0;a<3;a++)p[j+a]=clamp(l+(p[j+a]-l)*sat+tint[a]*(1-Math.abs(l-128)/150));
  }
  p.set([255,237,67, 255,133,10, 255,63,51, 120,238,255, 241,247,214, 255,119,203, 77,255,171, 34,23,38],232*3);
  const color=[232,233,234,235,236,237,238][Math.floor(rand()*7)];
  function polygon(points,c){
    const ys=points.map(a=>a[1]),lo=Math.max(0,Math.round(Math.min(...ys))),hi=Math.min(h,Math.ceil(Math.max(...ys)));
    for(let y=lo;y<hi;y++){
      let xs=[];
      for(let i=0;i<points.length;i++){
        let [a,b]=points[i],[e,f]=points[(i+1)%points.length];
        if((b>y)!=(f>y))xs.push(Math.round(a+(y-b)*(e-a)/(f-b)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=1;i<xs.length;i+=2)img.fill(c,y*w+Math.max(0,Math.min(w,xs[i-1])),y*w+Math.max(0,Math.min(w,xs[i])));
    }
  }
  // Tapered speed lines are cut at different angles for every card.
  for(const side of [-1,1]){
    for(let i=0;i<27;i++){
      const y=rand()*h,x=w/2+side*548,len=190+rand()*rand()*128;
      polygon([[x,y],[x,y+rand()*14+2],[x-side*len,y+(260-y)*len/575]],rand()>.48?239:rand()>.4?color:255);
    }
  }
  const symbol=rand()>.58?6:4;
  for(let i=0;i<13+Math.min(10,m[4]);i++){
    const x=512+(rand()>.5?-1:1)*(188+rand()*197),y=80+rand()*358;
    const size=4+rand()**3*25,angle=rand()*.52-.26;
    for(let j=1;j>=0;j--) {
      const pts=[];
      for(let k=0;k<symbol*2;k++){
        const a=angle+Math.PI*k/symbol,r=(k%2?size*.22:size)+j*2.3;
        pts.push([x+Math.sin(a)*r,y+Math.cos(a)*r*1.2]);
      }
      polygon(pts,j?239:i%3===1?255:color);
    }
  }
  // A unique 40-bit, two-ink registration mark along the inner edge.
  const n=card.number||card.seed;
  for(let i=0;i<40;i++){
    const v=Math.floor(n/2**i)%2, pos=(156+i*5)*w+883;
    for(let d=0;d<4;d++)img.fill(d===3?239:v?232:255,pos+d*w,pos+d*w+(v?8:4));
  }
}
