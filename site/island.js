// Be Cooler. Orthographic tabletop with one shared camera for drawing and picking.
// Meshes use +Y for altitude and +Z toward the viewer. Coordinates returned to
// the controls are in backing-store pixels, even on a high-DPI screen.
function lifeScene(canvas) {
  'use strict';
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  const ctx=gl?null:canvas.getContext('2d');
  const plots=[],offers=[],meshCache=new Map(),swatches=new Map();
  const {sin,cos,PI,hypot,floor}=Math,T=2*PI,clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  let seed=371,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let verts=new Float32Array(18*28000),used=0,display,depth,viewport;
  let W,H,px,h,t,heat,water,view,tilt,lift,origin;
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
  // Each toy is authored once. Recenter at ground level and measure it so a
  // windmill and a tiny dog can be offered on identically sized pedestals.
  function model(kind){
    if(meshCache.has(kind))return meshCache.get(kind);
    const faces=[];
    const face=(a,b,c,color,k)=>faces.push([a,b,c,shade(color,k)]);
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
    lifeToy(kind,box,ball,rod);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const f of faces)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      lo[k]=Math.min(lo[k],f[j][k]);hi[k]=Math.max(hi[k],f[j][k]);
    }
    const m={faces,w:hi[0]-lo[0],d:hi[2]-lo[2],height:hi[1]-lo[1],x:(lo[0]+hi[0])/2,y:lo[1],z:(lo[2]+hi[2])/2};
    meshCache.set(kind,m);return m;
  }
  // Project world coordinates in a view 16 units wide. The game and the
  // miniature use the very same point transform for hit testing.
  function point(x,y,z){return [8+view*x,origin+view*(z*tilt-y*lift),z*lift+y*tilt]}
  function place(x,z,a){return [x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]}
  function toy(kind,x,y,z,yaw,scale,tint=0){
    const m=model(kind),co=cos(yaw)*scale,si=sin(yaw)*scale;
    for(const f of m.faces){
      const c=tint?blend(f[3],'#fafec1',tint):f[3];
      for(let j=0;j<3;j++){
        const p=f[j],a=p[0]-m.x,b=p[2]-m.z;
        vertex(point(x+a*co+b*si,y+(p[1]-m.y)*scale,z+b*co-a*si),c);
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
    const hot=clamp((heat-.33)*.93),hr=h*horizon;
    const sky=blend(blend('#ff7290','#68d1fa',chill),'#ed4868',hot);
    const rim=blend(blend('#ffda8a','#fff8c0',chill),'#ffa24d',hot);
    const sea=blend('#52e6dc','#fb9f84',hot),deep=blend('#0375b6','#5552a4',hot);
    strip(0,hr+.04,sky,rim,-45);
    strip(hr,h+.04,sea,deep,-43);
    // A warm sunset with a moving reflection strip on the water.
    const sx=horizon<.25?13.18:11.65,sy=hr*.535,rad=hr*.305;
    for(let i=5;i>=1;i--)oval(sx,sy,-44+i*-.10,rad*(1+i*.105),rad*(1+i*.105),blend(blend(sky,rim,.55),'#fff584',.73-i*.13),42);
    oval(sx,sy,-44,rad,rad,'#fff697',42);
    if(heat>=.95){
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
        const col=blend('#ffefe2','#ffc097',hot*.46);
        oval(x+offset*s,y+v*s,-43.73,s*sr,s*sr*.59,col,11);
      }
      oval(x+s*.12,y+s*.236,-43.7,s*1.11,s*.135,'#ffdece',14);
      oval(x+s*1.58,y+s*.205,-43.7,s*.24,s*.047,'#ffe5d5',8);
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
        tri([x-1.28,base,z],top,split,j?'#b87593':'#ff9e83');
        tri(split,top,[x+1,base,z],j?'#926298':'#d87c88');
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
  // Uneven repeated cross sections form a faceted beach, soil, and turf lip.
  const wriggle=Array.from({length:36},()=>rand()-.5);
  function rimPoint(i,r,y,yaw,bend=.092){
    const u=i*T/36+yaw,d=r+(.56*cos(5*u-5*yaw)+.36*sin(3*u-3*yaw)+wriggle[i%36])*bend;
    return point(d*sin(u),y,d*cos(u));
  }
  function rimLayer(a,b,y,v,base,angle,irregular=true){
    const rr=irregular?.092:0;
    let p=rimPoint(0,a,y,angle,rr),q=rimPoint(0,b,v,angle,rr);
    for(let i=1;i<=36;i++){
      const c=rimPoint(i,a,y,angle,rr),d=rimPoint(i,b,v,angle,rr);
      const l=1-.114*sin((i-.5)*T/36+angle)+.046*wriggle[i%36];
      tri(p,q,c,shade(base,l));tri(q,c,d,shade(base,l-.026));p=c;q=d;
    }
  }
  function shore(angle,chill,placing){
    const arid=clamp((heat-.41)*1.04);
    const grass=blend('#9bd941','#dfa74b',arid);
    water=-.60+clamp(heat*.75)*.51-.047*chill+.025*sin(t*2.1);
    const reach=clamp((-water-.05)/.52),edge=2.96+.56*reach;
    const shadeColor=blend('#0e8da3','#705498',arid),foam=blend('#fffbd8','#c4faff',chill);
    for(let i=0;i<4;i++){
      const r=edge+.14+i*.16+.06*cos(2*t+i);
      const p=point(0,water,0);
      oval(p[0],p[1],-20-i,r*view,(r+.09)*tilt*view,blend(shadeColor,'#46d8cd',i*.23),34);
    }
    for(let i=0;i<13;i++){
      const wave=(t*.52+i*.375)%1,rad=edge+.06+wave*.61;
      const a=i*T/13+sin(t*.9+i)*.18;
      ring(0,water+.005,0,rad,rad,blend(foam,'#56daca',wave),.023+(1-wave)*.041,8,a,a+.16+.16*sin(t*.75+i));
    }
    rimLayer(edge,2.91,water+.01,-.056,'#ffce78',angle);
    rimLayer(2.91,2.85,-.056,-.012,blend('#70b334','#c6823b',arid),angle);
    rimLayer(2.85,2.74,-.012,0,blend('#b8eb59','#f5be59',arid),angle);
    ring(0,0,0,2.835,2.835,grass,0,36);
    // Sun-bleached stepping stones and tufts beyond the plots.
    for(let i=0;i<7;i++){
      const u=angle+(i+.5)*T/7;
      for(let j=0;j<4;j++){
        const r=.79+j*.46,a=u+.03*cos(j*1.8);
        ring(r*sin(a),.009,r*cos(a),.19,.153,blend(grass,'#ffeda9',.58),0,7);
      }
      for(let j=0;j<3;j++){
        const a=u+.05*j-.055,r=2.56+.11*cos(i*13+j),x=r*sin(a),z=r*cos(a);
        const c=j===1?'#fff5b7':blend('#549f37','#a56132',arid);
        tri(point(x-.095,.016,z),point(x-.027,.185-j*.019,z),point(x+.07,.021,z),c);
      }
    }
    for(const [i,u] of [1.14,1.37,4.98,5.47,2.85,3.31,.42].entries()){
      const r=edge+.09+.24*sin(i*3.51),a=angle+u;
      const x=r*sin(a),z=r*cos(a),s=.08+.086*(1+cos(i*5.12));
      ring(x,water+.018,z,s*1.31,s*1.09,foam,0,10);
      const peak=point(x+.12*s,water+s*.98,z-.17*s);
      for(let j=0;j<7;j++){
        const b=j*T/7;
        tri(peak,point(x+cos(b)*s,water+.025,z+sin(b)*s),point(x+cos(b+T/7)*s,water+.025,z+sin(b+T/7)*s),shade('#9d7f73',.92-.28*cos(b)));
      }
    }
    for(const k of [-1,1]){
      const [x,z]=place(2.01*k,-1.93,angle),m=model('palm');
      const s=Math.min(1.72/m.w,(placing?1.17:view>1?1.37:2.04)/m.height);
      ring(x,.019,z,.36,.25,blend(grass,'#418538',.6),0,11);
      toy('palm',x,-.01,z,angle+k*.41+.04*sin(t),s);
    }
    const cabin=model('home'),houseSize=Math.min(1.75/cabin.w,1.85/cabin.height)*(placing?.67:1);
    ring(0,.011,0,.96,.85,blend(grass,'#578536',.6),0,16);
    toy('home',0,.022,0,angle-.22,houseSize);
  }
  function podium(i,kind,hover){
    const x=i?5.13:-5.13,z=1.88,bob=.051*sin(t*1.87+i*2.11);
    const y=(z*tilt-h*.12)/lift+bob+(hover?.12:0);
    const lower=i?'#6041ab':'#de5e28',side=i?'#a77afd':'#ffb313',cap=i?'#e5d4ff':'#fff0ab';
    const r=hover?2.09:2.02;
    const p=point(x,water,z);
    oval(p[0],p[1]+.19,-22,r+.23,r*tilt+.14,'#1889a8',36);
    oval(p[0],p[1]+.13,-21,r+.12,r*tilt+.06,'#117c95',36);
    for(let j=0;j<3;j++)ring(x,water,z,r+.16+.06*j,r+.14+.06*j,'#a8f8ff',.031,10,t*.27+j*2.06,t*.27+j*2.06+1.34);
    function tier(y1,r1,y2,r2,c){
      for(let j=0;j<36;j++){
        const a=j*T/36,b=(j+1)*T/36;
        quad(point(x+r1*cos(a),y1,z+r1*sin(a)),point(x+r1*cos(b),y1,z+r1*sin(b)),
          point(x+r2*cos(b),y2,z+r2*sin(b)),point(x+r2*cos(a),y2,z+r2*sin(a)),shade(c,.96-.18*cos(a)));
      }
    }
    tier(y-.46,r-.18,y-.34,r,lower);
    tier(y-.34,r,y-.11,r,side);
    tier(y-.11,r,y,r-.095,hover?'#fffcfa':cap);
    ring(x,y,z,r-.093,r-.093,hover?'#fffde7':cap,0,36);
    ring(x,y+.009,z,r-.23,r-.23,side,.048,36);
    ring(x+.08,y+.025,z+.025,1.34,.82,blend(cap,lower,.31),0,24);
    ring(x,y+.029,z,1.13,.65,blend(cap,lower,.43),0,24);
    const m=model(kind),s=Math.min(3.26/m.w,2.68/m.d,2.69/m.height)*(hover?1.08:1);
    const a=(i?-1:1)*(.42+.17*sin(t*.96+i*.48));
    const base=y+.04+(hover?.14:0);
    toy(kind,x,base,z,a,s);
    const mid=point(x,base+m.height*s*.42,z);
    offers[i]=[mid[0]*px,mid[1]*px];
    if(hover){
      for(let j=0;j<4;j++){
        const u=t*1.25+j*T/4,cx=mid[0]+1.89*cos(u),cy=mid[1]+1.57*sin(u);
        oval(cx,cy,15,.22,.05,'#fffbd4',4);oval(cx,cy,15,.054,.23,'#fffbd4',4);
      }
    }
  }
  function render(state={}){
    const {angle=0,items=[],options=[],hover=-1,from=0,credits=0,placing=false,highlight=-1,
      ghost=null,reduced=false,newest=items.length-1}=state;
    const progress=clamp(state.progress??1),zoom=options.length===0;
    W=canvas.width;H=canvas.height;if(!W||!H)return;
    h=H*16/W;px=W/16;used=0;offers.length=0;
    t=reduced?0:(state.time||0);heat=clamp((state.heat||0)/1.45)*1.45;
    const chill=clamp(Math.sqrt(credits)/4);
    const pitch=placing?.805:zoom?.61:.493;
    tilt=sin(pitch);lift=cos(pitch);
    origin=h*(placing?.504:zoom?.527:.557);
    view=zoom?Math.min(1.83,h/(placing?6.38:6.10)):1;
    backdrop(chill,zoom?(placing?.116:.164):.312);shore(angle,chill,placing);
    for(let i=0;i<7;i++){
      const u=angle+i*T/7,x=2.04*sin(u),z=2.04*cos(u);
      const center=point(x,.047,z);
      plots[i]=[center[0]*px,center[1]*px];
      const occupied=!!items[i],selected=placing&&!occupied&&i===highlight;
      const empty=placing?'#ffe249':blend('#b9e65c','#f6c862',clamp(heat));
      const color=occupied?'#ffe3a2':selected?'#fffae2':empty;
      ring(x,.018,z,.82,.82,occupied?'#aa8146':placing?'#966731':'#6d9c37',0,24);
      ring(x,.035,z,.763,.763,color,0,24);
      if(!occupied){
        const edge=selected?'#ff622c':placing?'#fff9cf':'#edffac';
        ring(x,.042,z,.701,.701,edge,selected?.084:.046,24);
        if(selected)ring(x,.053,z,.848+.04*sin(t*5),.848+.04*sin(t*5),'#fffa9e',.043,24);
      }
      const kind=items[i]||(selected?ghost:null);
      if(!kind)continue;
      const m=model(kind),sc=Math.min(1.38/m.w,1.34/m.d,1.28/m.height);
      const p=i===newest&&occupied&&!reduced?progress:1;
      const ease=p*p*(3-2*p),arc=sin(p*PI);
      const x0=(from?5.13:-5.13)/view;
      const yaw=angle-i*.06+sin(i*4)*.19+arc*(from?-1:1)*.66;
      const zz=mix(1.68,z,ease),size=sc*(1+.95*(1-ease));
      const ceiling=(origin/view+zz*tilt-.11-size*(m.height*lift+m.d*tilt*.38))/lift;
      const base=.065+Math.min(arc*1.66,Math.max(0,ceiling-.065))+(selected?.14+.035*sin(3*t):0);
      ring(x+.046,.044,z,.63,.46,blend(color,'#5f451f',.26),0,20);
      toy(kind,mix(x0,x,ease),base,zz,yaw,size,selected?.32:0);
    }
    if(chill>0){
      for(let j=0;j<4+chill*12;j++){
        const u=j*2.407+t*.35,alt=(j*.327+t*.31)%1,r=2.6+.35*sin(j*1.29);
        const [x,y,z]=point(r*cos(u),.39+1.87*alt,r*sin(u));
        const a=.095*view*sin(alt*PI);
        oval(x,y,z,a,a*.31,'#e8ffff',4);oval(x,y,z,a*.29,a*1.37,'#ddffff',4);
      }
    }
    for(let i=0;i<options.length;i++)podium(i,options[i],hover===i);
    flush();
  }
  return {render,gpu:!!gl,plots,offers};
}
