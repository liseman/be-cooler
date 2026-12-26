// Local triangle meshes, flat shading and perspective-correct WebGL depth.
// The painter path uses the same 3D vertices when a browser has disabled WebGL.
function flightScene(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  const ctx=gl?null:canvas.getContext('2d'), random=rng(321);
  const buffer=new Float32Array(18*42000), cache={}, colorCache={};
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  let at=0,mesh=[],faces=[];
  if(gl){
    const program=gl.createProgram();
    const compile=(type,src)=>{
      const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    };
    compile(gl.VERTEX_SHADER,'attribute vec3 pos, rgb; varying lowp vec3 color; void main(){ float d=7.-pos.z; gl_Position=vec4(1.63*pos.x,2.445*(pos.y-2.)+.42*d,1.009*d-.92,d);color=rgb;}');
    compile(gl.FRAGMENT_SHADER,'precision mediump float; varying lowp vec3 color; void main(){ gl_FragColor=vec4(color,1.); }');
    gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for(const [k,n] of ['pos','rgb'].entries()){
      const a=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,k*12);
    }
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(1,.72,.49,1);
  }
  const rgb=c=>colorCache[c]??=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
  function triangle(a,b,c,col,shade=1){
    const tint=rgb(col).map(v=>Math.min(1,v*shade));mesh.push([a,b,c,tint]);
  }
  function quad(a,b,c,d,col,l){triangle(a,b,c,col,l);triangle(c,d,a,col,l)}
  function box(x,y,z,w,h,d,c){
    const p=Array.from({length:8},(_,i)=>[x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d]);
    [[4,5,7,6,1],[0,1,3,2,.78],[0,2,6,4,1.08],[1,3,7,5,.72],[2,3,7,6,1.16],[0,1,5,4,.59]].forEach(([a,b,f,g,l])=>quad(p[a],p[b],p[f],p[g],c,l));
  }
  function ball(x,y,z,w,h,d,col,n=10,m=6){
    const p=(i,j)=>{const u=i*tau/n,v=(j/m-.5)*Math.PI;return [x+w*cos(u)*cos(v),y+h*sin(v),z+d*sin(u)*cos(v)]};
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1),l=.74+.43*(j+.5)/m-.15*cos((i+.5)*tau/n);
      if(j)triangle(a,b,c,col,l);
      if(j<m-1)triangle(c,e,a,col,l);
    }
  }
  function rod(x,y,z,u,v,w,r,col){
    const dx=u-x,dy=v-y,dz=w-z,len=Math.hypot(dx,dy,dz)||1,l=Math.hypot(dx,dy);
    const a=l?[dy/l,-dx/l,0]:[1,0,0],b=[-dz*a[1]/len,dz*a[0]/len,(dx*a[1]-dy*a[0])/len];
    const point=(i,isEnd)=>(isEnd?[u,v,w]:[x,y,z]).map((q,k)=>q+r*(a[k]*cos(i*tau/8)+b[k]*sin(i*tau/8)));
    for(let i=0;i<8;i++)quad(point(i),point(i+1),point(i+1,true),point(i,true),col,.9+.16*cos(i*tau/8));
  }
  function shape(kind){
    if(cache[kind])return cache[kind];mesh=[];
    if(kind==='sky'){
      for(let i=-6;i<34;i++){
        const y=1+i*1.48,t=Math.min(1,Math.max(0,i/15));
        const col='#'+[255-218*t,186-45*t,115+118*t].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
        quad([-60,y,-76],[60,y,-76],[60,y+1.51,-76],[-60,y+1.51,-76],col,1);
      }
      for(let j=-7;j<12;j++){
        const x=j*6,y=2+random()*6;
        triangle([x-9,-1.5,-54],[x,y,-54],[x+10,-1.5,-54],j%2?'#dd8094':'#ce7398');
      }
      for(let i=0;i<42;i++){
        const a=2*i/42,b=2*(i+1)/42;
        const p=u=>[18+7*cos(u*Math.PI),5+7*sin(u*Math.PI),-63];
        triangle(p(a),p(b),[18,5,-63],'#fff493');
      }
      for(const j of [3,5,7,9])box(18,j,-62,14,.16,.1,'#ffb167');
      for(let i=0;i<20;i++) {
        const x=random()*70-35,y=random()*11+5;
        if(x<8||x>25)for(let j=0;j<3;j++)ball(x+j*2,y,-51,2.8,j===1?1.16:.55,1,'#fff7ed',6,3)
      }
      quad([-60,-1.45,6],[60,-1.45,6],[60,-1.45,-64],[-60,-1.45,-64],'#2399bc');
      for(let j=0;j<6;j++){
        const y=-1.43+j*.005,z=-52+j*8;
        quad([-50,y,z],[50,y,z],[50,y,z+8],[-50,y,z+8],['#ffb88f','#f3978d','#9a9fc1','#50b8cb','#34adc8','#23a6c5'][j]);
      }
    }else if(kind==='island'||kind==='rock'){
      ball(0,-2,0,3.7,1.38,3.3,'#ffce79',7,4);ball(0,-1.5,0,3.1,1,2.8,'#69b442',7,4);
      if(kind==='island'){
        rod(0,-1,0,.55,2.2,0,.18,'#883e2c');
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          const p=(u,v,w)=>[.55+cos(a)*u+sin(a)*w,v,sin(a)*u-cos(a)*w];
          const c=i%2?'#23864e':'#58c53a';
          triangle(p(0,2.2,0),p(1,2.52,-.43),p(1,2.52,.43),c,1.1);
          triangle(p(2.2,1.75,0),p(1,2.52,-.43),p(1,2.52,.43),c,.85);
        }
      }else{
        ball(.2,-.35,0,2.02,3.6,2.1,'#8a5270',6,4);ball(.2,2,0,1.5,1.53,1.55,'#feefe1',6,4);
      }
    }else if(kind==='foam')box(0,0,0,.81,.008,.086,'#abedee');
    else if(kind==='dash')box(0,0,0,.044,.033,1.6,'#fff6d9');
    else if(kind==='shadow')ball(0,0,0,.79,.03,.68,'#167089',8,2);
    else flightModel(kind,box,ball,rod);
    return cache[kind]=mesh;
  }
  function draw(kind,x,y,z,yaw=0,roll=0,s=1){
    const a=cos(yaw),b=sin(yaw),c=cos(roll),d=sin(roll),fog=kind==='sky'?0:Math.max(0,Math.min(.84,(-z-15)/45));
    for(const f of shape(kind)){
      const r=f[3][0]*(1-fog)+fog*.99,g=f[3][1]*(1-fog)+fog*.75,l=f[3][2]*(1-fog)+fog*.65;
      const p=at;
      for(let i=0;i<3;i++){
        const v=f[i],h=(v[0]*a+v[2]*b)*s;
        buffer[at++]=x+h*c-v[1]*s*d;buffer[at++]=y+v[1]*s*c+h*d;buffer[at++]=z+(v[2]*a-v[0]*b)*s;
        buffer[at++]=r;buffer[at++]=g;buffer[at++]=l;
      }
      if(!gl)faces.push([p,kind==='sky'?p/1e6-99:(buffer[p+2]+buffer[p+8]+buffer[p+14])/3]);
    }
  }
  function render(state,demo){
    at=0;faces.length=0;
    const {distance:travel,time:t,x,y}=state;
    draw('sky',0,0,0);
    for(let i=0;i<16;i++){
      const z=(travel+i*3.9)%62.4-58;
      for(const side of [-1,1]){
        const off=side*(6.9+1.6*sin(13*i+side));
        draw('foam',side*(2+3*sin(9*i)), -1.34,z,.07*side,0,.71+.25*cos(i+side));
        if(i%2===(side>0?1:0))draw(i%5===1?'rock':'island',off,-.07,z,i*.53,0,.7+.33*sin(4*i));
      }
    }
    for(let i=0;i<17;i++){
      const z=(travel+i*3)%51-47;
      for(const side of [-1,1]){draw('dash',side*1.2,-1.01,z);draw('dash',side*3.6,-1.01,z);}
    }
    for(const obj of state.objects){
      if(obj.z>1.75||obj.collected||obj.hit)continue;
      draw('shadow',obj.x,-1.30,obj.z);
      draw(obj.kind,obj.x,obj.y+.09*sin(t*3+obj.z*.12),obj.z,obj.kind==='ice'?2.6*t:.16*sin(t+obj.z),obj.kind==='jet'?.14*cos(t):0);
    }
    draw('shadow',x,-1.28,0,0,0,1.12);
    draw('balloon',x,y,0,.22*sin(t*1.3),demo?.1*cos(t):Math.min(.32,Math.max(-.32,(x-state.lane*2.4)*.16)));
    if(gl){
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,buffer.subarray(0,at),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,at/6);
    }else{
      const w=canvas.width/2,h=canvas.height/2;
      ctx.fillStyle='#ffb48b';ctx.fillRect(0,0,2*w,2*h);
      for(const [p] of faces.sort((a,b)=>a[1]-b[1])){
        ctx.beginPath();
        for(let j=p;j<p+18;j+=6){
          const D=Math.max(.1,7-buffer[j+2]);
          ctx.lineTo(w*(1+1.63*buffer[j]/D),h*(.58-2.445*(buffer[j+1]-2)/D));
        }
        ctx.closePath();ctx.fillStyle=ctx.strokeStyle='rgb('+[3,4,5].map(k=>Math.round(buffer[p+k]*255)).join(',')+')';ctx.fill();ctx.stroke();
      }
    }
  }
  return {render,gpu:!!gl};
}
