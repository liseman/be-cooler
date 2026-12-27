// Be Cooler. Orthographic 3D view of your evolving coastal neighborhood.
function lifeScene(canvas) {
  'use strict';
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  const ctx=gl?null:canvas.getContext('2d');
  const meshCache=new Map(),swatches=new Map();
  const {sin,cos,PI,hypot,floor}=Math,T=2*PI,clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  let seed=371,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let verts=new Float32Array(18*28000),used=0,display,depth,viewport;
  let W,H,px,h,t,heat,view,tilt,lift,origin;
  if(gl){
    const program=gl.createProgram();
    function shader(kind,code){
      const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    }
    shader(gl.VERTEX_SHADER,'attribute vec3 point, paint; uniform vec2 size; varying mediump vec3 c; void main(){gl_Position=vec4(point.x*2./size.x-1.,1.-point.y*2./size.y,-point.z*.02,1.);c=paint/255.;}');
    shader(gl.FRAGMENT_SHADER,'precision mediump float; varying mediump vec3 c; void main(){gl_FragColor=vec4(c,1.);}');
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);viewport=gl.getUniformLocation(program,'size');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for(const [i,label] of ['point','paint'].entries()){
      const loc=gl.getAttribLocation(program,label);
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,i*12);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.88,.75,.55,1);
  }
  const rgb=c=>{
    if(typeof c!=='string')return c;
    if(!swatches.has(c))swatches.set(c,[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
    return swatches.get(c);
  };
  const blend=(a,b,k)=>{a=rgb(a);b=rgb(b);return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]};
  const shade=(c,k)=>{c=rgb(c);return [Math.min(255,c[0]*k),Math.min(255,c[1]*k),Math.min(255,c[2]*(k*.78+.22))]};
  function vertex(p,color){
    if(used+6>verts.length){const next=new Float32Array(verts.length*2);next.set(verts);verts=next}
    const c=rgb(color);
    verts[used++]=p[0]*px;verts[used++]=p[1]*px;verts[used++]=p[2];
    verts[used++]=c[0];verts[used++]=c[1];verts[used++]=c[2];
  }
  function tri(a,b,c,col){vertex(a,col);vertex(b,col);vertex(c,col)}
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  function strip(y1,y2,col,base,z){
    const a=[0,y1,z],b=[16,y1,z],c=[16,y2,z],d=[0,y2,z];
    vertex(a,col);vertex(b,col);vertex(c,base);vertex(c,base);vertex(d,base);vertex(a,col);
  }
  function oval(x,y,z,r,ry,c,n=22){
    let q=[x+r,y,z];const o=[x,y,z];
    for(let i=1;i<=n;i++){const b=i*T/n,p=[x+r*cos(b),y+ry*sin(b),z];tri(q,p,o,c);q=p}
  }
  // Rasterize exactly the same projected triangles when WebGL is unavailable.
  function flush(){
    if(gl){
      gl.viewport(0,0,W,H);gl.uniform2f(viewport,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER,verts.subarray(0,used),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,used/6);return;
    }
    if(!display||display.width!==W||display.height!==H){
      display=ctx.createImageData(W,H);depth=new Float32Array(W*H);
    }
    depth.fill(-99);
    const img=display.data,p=verts;
    for(let j=0;j<used;j+=18){
      const x=p[j],y=p[j+1],dx=p[j+6]-x,dy=p[j+7]-y,ex=p[j+12]-x,ey=p[j+13]-y,det=dx*ey-ex*dy;
      if(Math.abs(det)<.01)continue;
      const left=Math.max(0,floor(Math.min(x,x+dx,x+ex))),right=Math.min(W-1,floor(Math.max(x,x+dx,x+ex)));
      const top=Math.max(0,floor(Math.min(y,y+dy,y+ey))),btm=Math.min(H-1,floor(Math.max(y,y+dy,y+ey)));
      const du=ey/det,dv=-dy/det;
      for(let py=top;py<=btm;py++){
        let u=(left+.5-x)*du-(py+.5-y)*ex/det,v=(left+.5-x)*dv+(py+.5-y)*dx/det;
        for(let ix=left,k=py*W+left;ix<=right;ix++,k++,u+=du,v+=dv){
          if(u<-.000001||v<-.000001||u+v>1.000001)continue;
          const w=1-u-v,z=w*p[j+2]+u*p[j+8]+v*p[j+14];
          if(depth[k]>z)continue;
          depth[k]=z;
          for(let i=0;i<3;i++)img[k*4+i]=w*p[j+3+i]+u*p[j+9+i]+v*p[j+15+i];
          img[k*4+3]=255;
        }
      }
    }
    ctx.putImageData(display,0,0);
  }
  // Cache local geometry once per kind and align the floor plane.
  function model(kind){
    if(meshCache.has(kind))return meshCache.get(kind);
    const faces=[];
    let rotor=false;
    const face=(a,b,c,color,k)=>faces.push([a,b,c,shade(color,k),rotor]);
    const rect=(a,b,c,d,col,k)=>{face(a,b,c,col,k);face(c,d,a,col,k)};
    function box(x,y,z,w,q,d,c){
      const p=Array.from({length:8},(_,i)=>[x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*q,z+(i&4?.5:-.5)*d]);
      for(const [a,b,f,g,l] of [[4,5,7,6,.98],[0,1,3,2,.79],[0,2,6,4,1.05],[1,3,7,5,.73],[2,3,7,6,1.11],[0,1,5,4,.56]])rect(p[a],p[b],p[f],p[g],c,l);
    }
    function ball(x,y,z,w,q,d,col,n=10,m=6){
      const p=(i,j)=>{const u=i*T/n,v=(j/m-.5)*PI;return [x+w*cos(u)*cos(v),y+q*sin(v),z+d*sin(u)*cos(v)]};
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1),l=.66+.51*(j+.5)/m-.13*cos((i+.5)*T/n);
        if(j)face(a,b,c,col,l);
        if(j<m-1)face(c,e,a,col,l);
      }
    }
    function rod(x,y,z,u,v,w,r,col){
      const dx=u-x,dy=v-y,dz=w-z,len=hypot(dx,dy,dz)||1,l=hypot(dx,dy);
      const a=l?[dy/l,-dx/l,0]:[1,0,0],b=[-dz*a[1]/len,dz*a[0]/len,(dx*a[1]-dy*a[0])/len];
      const point=(i,isEnd)=>(isEnd?[u,v,w]:[x,y,z]).map((q,k)=>q+r*(a[k]*cos(i*T/8)+b[k]*sin(i*T/8)));
      for(let i=0;i<8;i++)rect(point(i),point(i+1),point(i+1,true),point(i,true),col,.9+.17*cos(i*T/8));
    }
    lifeToy(kind,box,ball,rod,spin=>{rotor=spin},face,rect);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const f of faces)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      lo[k]=Math.min(lo[k],f[j][k]);hi[k]=Math.max(hi[k],f[j][k]);
    }
    const m={faces,w:hi[0]-lo[0],d:hi[2]-lo[2],height:hi[1]-lo[1],x:(lo[0]+hi[0])/2,y:lo[1],z:(lo[2]+hi[2])/2};
    meshCache.set(kind,m);return m;
  }
  // Project into a view sixteen units wide.
  function point(x,y,z){return [8+view*x,origin+view*(z*tilt-y*lift),z*lift+y*tilt]}
  function toy(kind,x,y,z,yaw,scale,tint=0){
    const m=model(kind),co=cos(yaw)*scale,si=sin(yaw)*scale;
    const spin=kind==='windmill'&&t?t*1.85:0,rot=cos(spin),lift=sin(spin);
    for(const f of m.faces){
      const c=tint?blend(f[3],'#fafec1',tint):f[3];
      for(let j=0;j<3;j++){
        const p=f[j],b=p[2]-m.z;
        const a=(f[4]?p[0]*rot-(p[1]-.961)*lift:p[0])-m.x;
        const v=(f[4]?.961+p[0]*lift+(p[1]-.961)*rot:p[1])-m.y;
        vertex(point(x+a*co+b*si,y+v*scale,z+b*co-a*si),c);
      }
    }
  }
  function ring(x,y,z,r,d,col,width=0,n=32,begin=0,end=T){
    let a=point(x+r*cos(begin),y,z+d*sin(begin));
    let b=point(x+(r-width)*cos(begin),y,z+(d-width)*sin(begin));
    const o=point(x,y,z);
    for(let j=1;j<=n;j++){
      const u=mix(begin,end,j/n),c=point(x+r*cos(u),y,z+d*sin(u));
      if(width){
        const f=point(x+(r-width)*cos(u),y,z+(d-width)*sin(u));
        quad(a,b,f,c,col);b=f;
      }else tri(a,c,o,col);
      a=c;
    }
  }
  const glitter=Array.from({length:108},()=>[rand()*16,rand(),rand()*T,.055+rand()*.38]);
  const ridges=Array.from({length:2},()=>Array.from({length:32},()=>rand()));
  function backdrop(chill,horizon){
    const hot=clamp((heat-.33)*.93)*(1-chill*.92),hr=h*horizon;
    const sky=blend(blend(has('rave')?'#503dba':'#ff7d91','#4dbafa',chill),has('rave')?'#a73eac':'#ed4868',hot);
    const rim=blend(blend('#ffda8a','#fff8c0',chill),'#ffa24d',hot);
    const sea=blend('#52e6dc','#fb9f84',hot),deep=blend('#0375b6','#5552a4',hot);
    strip(0,hr+.04,ice(sky,'#2175e9'),ice(rim,'#c0fbff'),-45);
    strip(hr,h+.04,ice(sea,'#86eaff'),ice(deep,'#2776c7'),-43);
    // A warm sunset with a moving reflection strip on the water.
    const sx=has('yacht')?10.83:11.65,sy=hr*.535,rad=hr*.305;
    for(let i=5;i>=1;i--)oval(sx,sy,-44+i*-.10,rad*(1+i*.105),rad*(1+i*.105),blend(blend(sky,rim,.55),'#fff584',.73-i*.13),42);
    oval(sx,sy,-44,rad,rad,'#fff697',42);
    if(heat>=.95&&!chill){
      for(const k of [-1,1]){
        const a=sx+k*.31*rad;oval(a,sy,-43.9,.07*rad,.1*rad,'#96393f',8);
        quad([a+.15*k*rad,sy-.27*rad,-43.9],[a-.09*k*rad,sy-.17*rad,-43.9],
             [a-.09*k*rad,sy-.09*rad,-43.9],[a+.15*k*rad,sy-.19*rad,-43.9],'#96393f');
      }
      oval(sx,sy+.28*rad,-43.9,.13*rad,.11*rad,'#96393f',10);
    }
    for(const [xx,yy,w] of [[-.4,.46,1.3],[2.7,.32,.94],[4.96,.58,.6],[9.54,.36,.62],[14.82,.49,1.15],[12.9,.73,.47]]){
      const x=xx+sin(t*.16+xx)*.22,y=hr*yy,s=w*hr/2.36;
      for(const [offset,v,sr] of [[0,0,.65],[-.62,.18,.38],[.6,.13,.45],[1,.2,.22]]){
        const col=ice(blend('#ffefe2','#ffc097',hot*.46),'#f8ffff');
        oval(x+offset*s,y+v*s,-43.73,s*sr,s*sr*.59,col,11);
      }
      oval(x+s*.12,y+s*.236,-43.7,s*1.11,s*.135,ice('#ffdece','#c2e8ff'),14);
      oval(x+s*1.58,y+s*.205,-43.7,s*.24,s*.047,ice('#ffe5d5','#d3f8ff'),8);
    }
    for(const [x,y,s] of [[5.99,.29,.24],[6.52,.4,.15],[6.86,.24,.1],[13.75,.28,.15],[4.73,.22,.14]]){
      const xx=x+.38*sin(t*.29+x),yy=y*hr+.041*cos(t*2+x);
      for(const k of [-1,1]){
        const mid=[xx+k*.54*s,yy-(.4+sin(t*4+x)*.19)*s,-41];
        tri([xx,yy,-41],mid,[xx+k*.4*s,mid[1]+.17*s,-41],'#8e455e');
        tri(mid,[xx+k*.4*s,mid[1]+.17*s,-41],[xx+k*s,mid[1]+.12*s,-41],'#8e455e');
      }
    }
    for(let j=0;j<2;j++){
      const z=-41+j,base=hr+j*.09;
      for(let i=0;i<22;i++){
        const x=i*.93-1.5,a=(.07+.31*ridges[j][i])*(j?.65:1)*hr*(.58+.42*sin(x*.77));
        const top=[x,base-a,z],split=[x-.32,base+.012,z];
        tri([x-1.28,base,z],top,split,ice(j?'#b87593':'#ff9e83',j?'#89c4fa':'#dbfaff'));
        tri(split,top,[x+1,base,z],ice(j?'#926298':'#d87c88',j?'#547ec4':'#94bcea'));
      }
    }
    for(let j=0;j<12;j++){
      const y=hr+.11+j*.153;
      if(y>h)break;
      const w=1.3-j*.08;
      oval(sx+.27*cos(t*2+j*23),y,-38,w,.062,blend(sea,'#fff2ba',1-j*.075),8);
    }
    for(const [x,yy,u,w] of glitter){
      const y=hr+.12+yy*(h-hr),q=sin(u+t*1.79);
      const a=x+.13*cos(t*.65+u),b=y+.024*q;
      const l=w*(.9+.5*q)*(.7+.4*yy);
      const c=blend(blend(sea,deep,yy),yy<.5?'#fffbd8':'#bffff8',.26+.21*q);
      quad([a-l,b,-37],[a+.12*l,b-.014-yy*.02,-37],[a+l,b,-37],[a-.12*l,b+.014+yy*.02,-37],c);
      if(w>.35&&q>.88)oval(a,b,-36,.014,.07,'#ffffee',4);
    }
  }
  // The strip of coast, patio and road share ground coordinates. A shallow
  // orbit and a taller pitch on phones keep the foreground visible.
  let yaw,cosYaw,sinYaw,active,latest,progress,frost;
  const ice=(c,frozen)=>frost?blend(c,frozen,frost):c;
  const at=(x,z)=>[cosYaw*x+sinYaw*z,cosYaw*z-sinYaw*x];
  function world(x,y,z){const [a,b]=at(x,z);return point(a,y,b)}
  function slab(x,y,z,w,q,d,c){
    const a=x-w/2,b=x+w/2,f=z+d/2,r=z-d/2;
    const A=world(a,y,f),B=world(b,y,f),C=world(b,y,r),D=world(a,y,r);
    quad(A,B,C,D,c);
    if(!q)return;
    quad(A,B,world(b,y-q,f),world(a,y-q,f),shade(c,.75));
    const side=yaw<0?b:a;
    quad(world(side,y,f),world(side,y,r),world(side,y-q,r),world(side,y-q,f),shade(c,yaw<0?.55:.88));
  }
  function shadePatch(x,z,r,d,col,y=.009){
    const [a,b]=at(x,z);
    ring(a,y,b,r,d,col,0,15);
  }
  const has=id=>active.has(id);
  const grow=id=>id&&id===latest?1-(1-progress)**3*cos(progress*8.7):1;
  function prop(kind,x,y,z,scale,a=0,effect=''){
    const [u,v]=at(x,z),s=scale*grow(effect);
    if(s>.01)toy(kind,u,y,v,yaw+a,s);
    if(!effect||effect!==latest||progress>=.96)return;
    // An expanding gilt burst around the change, keyed to the selection clock.
    const m=model(kind),[cx,cy]=point(u,y+m.height*scale*.53,v);
    sparkle(cx,cy,progress,Math.max(m.height,m.w)*scale*.69);
  }
  function sparkle(cx,cy,p,r){
    for(let i=0;i<14;i++){
      const u=i*T/14+p*.28,d=(.44+.8*p)*(1+.18*sin(13*i));
      const x=cx+d*r*cos(u),y=cy+d*r*sin(u)+.3*p*p,a=(1-p)*(.22+.08*cos(i));
      if(a<=0)continue;
      oval(x,y,24,a,.04,'#fff994',4);oval(x,y,24,.04,a,'#fffef3',4);
    }
  }
  const blooms=Array.from({length:80},()=>[rand()*17-8.5,rand()*3.9-1.94,rand(),rand()]);
  function street(){
    const dry=clamp((heat-.43)*.85),grass=ice(blend('#a2e14d','#e2a945',dry),'#d3f7ff'),lawn=ice(blend(grass,'#faee82',.16),'#f2ffff');
    const shadow=ice(blend('#69b74c','#b6783a',dry),'#81caed');
    slab(0,-.13,-2.63,28,.2,1.03,ice('#fff5b0','#efffff'));
    slab(0,-.105,-2.52,28,.2,.83,ice('#edbb61','#a4e1fe'));
    slab(0,0,-.12,28,.15,4.27,grass);
    for(let i=-11;i<=11;i+=2)slab(i,.002,-.12,1,0,4.15,lawn);
    // Sidewalk, curb, lane markings.
    slab(0,.024,2.14,27,.11,.54,ice('#ffe2ae','#b6daff'));
    slab(0,-.09,5.55,28,0,6.6,ice('#596383','#4e6495'));
    for(let i=-12;i<=12;i++){
      slab(i,.03,2.14,.016,0,.54,ice('#ecbb8b','#6cb4de'));
      slab(i,.035,2.45,1,.105,.15,i%2?'#fd734d':'#fff6e2');
      slab(i*1.65,-.082,4.04,1.08,0,.095,'#ffe088');
    }
    slab(0,-.08,2.6,27,0,.13,'#43496b');
    slab(0,-.08,5.78,27,0,.064,'#fff3cb');
    for(const [x,z,s,p] of blooms){
      if(Math.abs(x)<1||Math.abs(x)<5&&p>.48)continue;
      shadePatch(x,z,.045+.08*s,.063,p>.63?'#ffef83':shadow,.007);
      if(s>.64)slab(x,.09,z,.09,.08,.08,p>.35?'#fff8d4':'#fc5574');
    }
    for(const s of [-1,1]){
      // The palms frame the bay and sway slightly out of phase.
      shadePatch(s*6.77,-.89,1.13,.75,shadow);
      prop('palm',s*6.97,0,-1.15,2.57,.13*sin(t*.71+s)+s*.34);
      prop('palm',s*7.76,0,.1,1.53,.5*s+.13*sin(t*.54));
      for(let i=0;i<4;i++){
        const x=(5.78+i*.69)*s;
        shadePatch(x,1.43,.55,.45,shadow);
        prop(i%2?'flowers':'bush',x,0,1.29,.85+.27*sin(2*i+s),.22*i);
      }
    }
    if(has('tree')){
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const x=s*(5.6+i*.8);
        prop('tree',x,.02,i===1?.35:-.52,1.49+.68*(i%2),s*.74+.09*sin(t+i),'tree');
      }
    }
    for(let i=0;i<4;i++){
      slab(.08,.033,.58+.36*i,1.24,.017,.31,ice('#ffe4af','#b1c6ed'));
      for(const d of [-1,1])prop(i%3?'flowers':'bush',d*.92,.01,.59+.34*i,.42,.3*i);
    }
    shadePatch(.24,-.56,2.14,1.37,shadow);
    slab(.03,.08,-.63,3.56,.072,2.44,'#f6c376');
    slab(.08,.112,.52,1.31,.055,.41,'#fff7d5');
    if(has('nuclear')){
      powerPlant();
    }else if(has('bunker')){
      prop('palace',.04,.08,-.72,2.21,-.15,'bunker');
      for(const s of [-1,1]){
        prop('pool',s*1.53,.11,.56,.6,0,'bunker');
        slab(s*1.94,.72,-.32,.21,.69,1.85,'#939ca8');
      }
      for(let i=0;i<7;i++){
        const p=(i*.41+t*.29)%1, [a,b]=world(-.05+2.18*cos(i*2+p*1.75),3.83-.87*p,-.72);
        oval(a,b,9,.067,.097,'#ffeb65',5);
      }
    }else{
      prop('villa',0,.084,-.72,1.69,-.13);
      for(let j=0;j<4;j++){
        const p=(j*.25+t*.47)%1,x=.66+p*.32,y=2.8+.76*p;
        const [a,b]=world(x,y,-1.18);
        oval(a,b,-3,.062+.12*p,.08+.12*p,blend('#fffcdd','#ffbe8f',p),8);
      }
    }
    // Place the family by the beach rather than hiding them behind the villa.
    const occupied=has('twins')||has('baby')||has('dog');
    const tent=has('cult');
    if(tent){
      for(let i=0;i<3;i++)prop('tent',3.83+1.31*(i-1),0,-1.25+.44*(i%2),i===1?1.49:1.11,.26*(1-i),'cult');
    }else{
      const z=occupied?-1.2:-.22;
      shadePatch(3.97,z,1.8,1.22,shadow);
      prop('pool',3.91,.018,z,occupied?1.13:1.66,-.19);
    }
    if(has('dog')){
      const x=3.84+.38*sin(t*1.46),jump=.23*Math.abs(sin(t*2.74));
      shadePatch(x,1.04,.84,.54,shadow);
      prop('dog',x,.012+jump,1.04,1.18,-.48*cos(t*1.46),'dog');
      prop('beachBall',x-1.18,.1+.51*Math.abs(cos(t*2.74)),1.14,.8,t);
    }
    if(has('twins')||has('baby')){
      for(const side of has('twins')?[-1,1]:[0]){
        const x=3.94+.8*side+.12*sin(t*1.4);
        shadePatch(x,1.09,.8,.55,shadow);
        prop('stroller',x,.018+.045*sin(t*3.4+side),1.05,side?1.05:1.32,-.19*side-.24,side?'twins':'baby');
      }
    }
    // Food turns an empty picnic table into a personal micro-economy.
    shadePatch(-3.97,.39,1.73,1.1,shadow);
    if(has('freegan')){
      buffet();
    }else if(has('steak')){
      for(let i=0;i<5;i++)slab(-5.42+.72*i,.65,-.9,.1,.66,.16,'#fff5c6');
      for(let i=0;i<2;i++)slab(-4,.22+.27*i,-.82,3,.134,.05,'#fff5c6');
      prop('cow',-3.87+.23*sin(.9*t),.023,.68,1.4,.54+.17*sin(t*.95),'steak');
      prop('cow',-5.46+.17*cos(t*1.25),.022,.29,.86,.47,'steak');
    }else if(has('burger')){
      prop('diner',-4.07,.03,.04,1.33,.15,'burger');
      prop('burger',-4.07,1.6+.05*cos(2*t),.04,1.14,.15+.17*t,'burger');
    }else{
      prop('bench',-4.07,.019,.26,1.36,.13);
      if(has('vegan')){
        prop('salad',-4.05,.94,.27,1.31,.25,'vegan');
        for(const side of [-1,1])for(let i=0;i<3;i++)prop('bush',-4.07+side*1.33,.02,.97-.64*i,.8,side*i,'vegan');
      }
    }
    // The homeowner follows the story. A full-sized character anchors scale.
    const pos=has('rave')?(has('nuclear')?2.13:1.69):has('mars')?.35:-1.87,hop=has('rave')?.22*Math.abs(sin(t*4.3)):0;
    shadePatch(pos,1.18,.62,.43,shadow);
    prop('resident',pos,.013+hop,1.2,1.09+.023*sin(t*3.6),-.12+.2*sin(t*1.2));
    if(!has('rave')&&!has('nuclear')){
      prop('mail',1.83,.022,1.58,.93,-.49);
      prop('flowers',1.53,.01,1.45,.62,.48);
    }
  }
  function travel(){
    const move=has('truck')?'truck':has('bike')?'bike':has('scooter')?'scooter':null;
    if(move){
      const x=-.05+4.09*sin(t*.58),z=3.53-.54*clamp(-x*sinYaw),d=move==='truck',s=d?1.21:1.18;
      shadePatch(x,z,1.39,.69,'#393a56',-.072);
      prop(move,x,-.064,z,s,d?.88:.17,move);
      if(!d)prop('rider',x-.26,move==='bike'?1.19:.88,z,.83,.95);
      if(move!=='bike')for(let i=0;i<7;i++){
        const f=(t*1.2+i/7)%1;
        const [u,v]=world(x-.87-1.5*f,d?1.41+.69*f:.25+.55*f,z-.41);
        oval(u,v,5,.075+.135*f,.065+.135*f,blend('#4c4857','#b5ad9a',f),9);
      }
    }
    if(has('wedding')){
      // Keep the plane in frame, with runway ribbons that flutter behind it.
      const x=-3.85+1.19*sin(.64*t),y=h*.174+.105*sin(1.25*t);
      for(let i=0;i<3;i++){
        const v=y+(i-1)*.101;
        quad([0,v-.02,-20],[8+x,v,-20],[8+x,v+.045,-20],[0,v+.07,-20],['#fffdf9','#ff9e95','#ffffff'][i]);
      }
      const z=-3.15,alt=((origin-y)/view+z*tilt)/lift-.36;
      toy('jet',x/view,alt,z,1.25+.16*sin(t),1.16*grow('wedding'));
      if(latest==='wedding')sparkle(8+x,y,progress,1.06);
    }
    if(has('zoom')){
      if(has('nuclear')){
        const x=(has('bunker')||has('mars')&&has('rave'))?.19:-.58;
        prop('tv',x,.13,1.01,.76,-.12);
      }
      else prop('tv',.34,1.34,.48,1.14,-.12,'zoom');
    }
    if(has('train')){
      slab(-4.7,.88,-2.51,6.76,.23,.82,'#938482');
      for(let i=0;i<6;i++)slab(-6.8+i,.9,-2.51,.19,.94,.83,'#664a57');
      const x=-3.67+.93*sin(.64*t);
      for(let i=0;i<2;i++)prop('train',x-1.87*i,.917,-2.58,1.14,1.26,'train');
    }
    if(has('yacht')){
      const x=4.38+.27*sin(.71*t)+3.2*sinYaw,z=-3.62+4.38*sinYaw;
      shadePatch(x,z,1.54,.38,'#f9ffff',-.187);
      prop('yacht',x,-.195+.055*sin(t*1.37),z,1.37,.18,'yacht');
    }
    if(has('rave')){
      for(const s of [-1,1]){
        const [x,y]=world(2.51+s*.39,.88,.31),a=x+s*2.1+2*sin(t*2.5);
        for(let j=-1;j<=1;j++)quad([x,y,-5],[a+j*.45,0,-5],[a+j*.45+.044,0,-5],[x+.02,y,-5],['#98fff3','#ff6fbc','#f7ff79'][j+1]);
      }
      prop('disco',has('nuclear')?2.6:2.04,.045,has('nuclear')?-.41:.22,1.28,.14*sin(3*t),'rave');
      for(let i=0;i<26;i++){
        const u=(t*.51+i*.288)%1;
        const [x,y]=world(2+1.58*cos(i*27+u),.5+u*2.1,.12);
        oval(x,y,4,.06,.03,['#fffec1','#fd58cf','#78ffef'][i%3],4);
      }
    }
  }
  function powerPlant(){
    const base=has('mars')?.59:.06,z=-.68,s=2.05;
    const k=clamp(grow('nuclear'));
    slab(base,.115,z,4.07*k,.14,2.12*k,'#39446c');
    prop('nuclear',base,.12,z,s,0,'nuclear');
    // Trails originate at the two open tower rims. Their height and drift
    // depend on time, so each cloud grows, rises and dissolves in place.
    const modelScale=s*grow('nuclear');
    for(const side of [-1,1]){
      const x=base+modelScale*(.47*side-.037);
      const y=.12+modelScale*1.52*(side<0?.86:1);
      const [a,b,d]=world(x,y,z+modelScale*side*.08);
      for(let i=0;i<11;i++){
        const p=(i/11+.35*t+.11*side+1)%1,r=(.17+.28*sin(p*PI))*k;
        const u=a+(.2*sin(i*8.43)+.65*p*p)*k,v=b-p*(h*.35);
        const c=blend('#aec6de','#f9ffff',.4+.57*p);
        oval(u,v,d+p+.03,r,r*.77,c,10);
        oval(u-.06,v-.11,d+p+.04,r*.9,r*.63,'#fffefa',10);
      }
      const [lx,ly]=world(base+side*1.7,.235,.34);
      oval(lx,ly,1,k*.103,k*.072,sin(4*t+side)>0?'#ffef31':'#f95310',8);
    }
    if(has('bunker'))prop('palace',has('zoom')?-1.11:-.55,.12,.67,.85,-.08);
  }
  function buffet(){
    prop('freegan',-4.34,.021,.29,1.81,.19,'freegan');
    // Little flies orbit the buffet. A bright wing pair keeps them readable.
    const k=clamp(grow('freegan'));
    for(let j=0;j<5;j++){
      const a=t*(1.51+.27*j)+4*j,x=-4.34+1.76*sin(a);
      const [u,v]=world(x,(3.07+.46*sin(3*a)+.28*cos(j))*k,1+.48*cos(a));
      const w=k*(.04+.022*cos(17*t+j));
      for(const side of [-1,1])oval(u+side*w,v-.042,5,w,.032,'#b8ffff',6);
      oval(u,v,5.1,.055*k,.037*k,'#151031',6);
    }
  }
  function snowfall(){
    for(let j=0;j<88;j++){
      const p=(j*.61803+t*(.077+.021*(j%4)))%1;
      const x=(j*5.658+sin(4*p+2*j)*.38+16)%16,y=p*h;
      const r=(.03+.025*(1+sin(7*t+j)))*frost;
      if(j%6){
        oval(x,y,21,r*.6,r*.6,'#ffffff',6);
        continue;
      }
      // Six arms and a twinkling core on the larger flakes.
      const radius=(.115+.082*sin(2.1*t+.7*j))*frost;
      for(let i=0;i<3;i++){
        const a=t*.73+j+i*PI/3,c=cos(a),s=sin(a);
        quad([x-radius*c,y-radius*s,21],[x-.023*s,y+.023*c,21],
             [x+radius*c,y+radius*s,21],[x+.023*s,y-.023*c,21],'#ffffff');
      }
      oval(x,y,22,r*.55,r*.55,'#bcffff',6);
    }
  }
  function climate(){
    if(has('sky')||has('cool')){
      // A comically chill sunglass sun and a shower of pale sparkles.
      const x=has('yacht')?10.83:11.65,y=h*.15+.073*frost*sin(t*1.8),z=-6;
      const scale=h*(has('cool')?(.155+.006*sin(t*2.4))*grow('cool'):.123*grow('sky'));
      toy('sun',(x-8)/view,((origin-y)/view+z*tilt)/lift-scale*.8,z,-.12+.1*sin(t),scale);
      if(frost){
        snowfall();
        if(latest==='cool'&&progress<1)sparkle(x,y,progress,2.31);
      }
      for(let j=0;j<39;j++){
        const alt=(j*.618+t*.24)%1,a=.074*sin(alt*PI),x=8+7.9*cos(j*2.4)+sin(t+j)*.26,y=alt*h;
        oval(x,y,21,a,a*.21,'#f9ffff',4);oval(x,y,21,a*.23,a,'#d4ffff',4);
      }
    }
    if(has('fan')){
      prop('fan',5.69,0,.02,1.64,-.45-.42*sin(t*2.47),'fan');
      for(let j=0;j<9;j++){
        const u=(t*1.32+j*.26)%1, [x,y]=world(5.61-u*2,1.74+sin(3*j)*.48,.48);
        oval(x,y,5,.3*(1-u),.024,'#f5ffff',8);
      }
    }
    if(has('mars')){
      const x=has('nuclear')?-1.83:-1.46,z=.28,bob=.25+.17*sin(t*1.77),boost=.96*(latest==='mars'?progress*progress:1);
      const height=bob+boost;
      prop('rocket',x,height,z,1.89,.1,'mars');
      for(let j=0;j<14;j++){
        const u=(t*2+j*.186)%1;
        const [a,b]=world(x+u*.64*sin(j),height*(1-u)+.07,z);
        oval(a,b,2,.14+.16*u,.33,j%3?'#ff671c':'#ffda52',7);
        const [c,d]=world(x+1.1*u*sin(j*4),.12+.21*u,z+.23*cos(j));
        oval(c,d,2,.19+.16*u,.114+.15*u,j%3?'#fff0d4':'#ffccaa',8);
      }
    }
    if(has('saint')){
      for(const s of [-1,1])prop('windmill',s*2.65,0,-1.91,s<0?2.19:1.93,-.08*s,'saint');
    }
  }
  function render(state={}){
    W=canvas.width;H=canvas.height;if(!W||!H)return;
    h=16*H/W;px=W/16;used=0;
    const picks=state.picks||[];
    active=new Set(picks);
    if(has('saint'))for(const id of ['wedding','cult','yacht'])active.delete(id);
    latest=picks.at(-1);
    t=state.reduced?0:state.time||0;
    progress=state.reduced?1:clamp(state.progress??1);
    heat=clamp((state.heat||0)/1.5)*1.5;
    const phone=clamp((h-6.72)/4);
    const pitch=.488+.165*phone;
    origin=h*(.666+.004*phone);view=mix(1,1.11,phone);
    tilt=sin(pitch);lift=cos(pitch);
    yaw=(state.angle||0)*.49;cosYaw=cos(yaw);sinYaw=sin(yaw);
    frost=has('cool')?clamp(grow('cool')):0;
    backdrop(has('sky')?.94*grow('sky'):frost,.292+.046*phone);
    street();travel();climate();flush();
  }
  // Frame the projected silhouette itself so horizontal and tall models both fill a card.
  function thumbnail(kind){
    W=canvas.width;H=canvas.height;used=0;t=0;
    view=px=1;origin=0;tilt=sin(.34);lift=cos(.34);
    toy(kind,0,0,0,kind==='cow'||kind==='dog'?.54:-.43,1);
    if(!used)return false;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let i=0;i<used;i+=6){
      left=Math.min(left,verts[i]);right=Math.max(right,verts[i]);
      top=Math.min(top,verts[i+1]);bottom=Math.max(bottom,verts[i+1]);
    }
    const scale=.94*Math.min(W/(right-left),H/(bottom-top));
    for(let i=0;i<used;i+=6){
      verts[i]=W/2+scale*(verts[i]-(left+right)/2);
      verts[i+1]=H/2+scale*(verts[i+1]-(top+bottom)/2);
    }
    if(display)display.data.fill(0);
    flush();
    return true;
  }
  return {render,thumbnail,gpu:!!gl};
}
