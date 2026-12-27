// Chunky miniature props. Directions use x right, y up, z toward viewer.
// Geometry is emitted once per kind, with the bottom of each model at y=0.
function lifeToy(kind,box,ball,rod,rotor=()=>{},face=()=>{},rect=()=>{}){
  const ink='#17172c',navy='#263659',glass='#154675',chrome='#a6c8de',snow='#fffdf5',
    cream='#fff1cc',cyan='#7ceefe',blue='#1972f4',mint='#16d8c6',leaf='#129956',
    lime='#8bda2d',pink='#ff668b',red='#fc3338',berry='#ac1640',orange='#ff702f',
    gold='#ffb518',yellow='#ffe039',grape='#8244e6',bark='#733d30',sand='#efbe7a';
  const {sin,cos,PI}=Math, sides=[-1,1];
  const gem=(x,y,z,a,b,c,color)=>ball(x,y,z,a,b,c,color,6,2);
  const bead=(x,y,z,r,color)=>ball(x,y,z,r,r,r,color,6,3);
  function wheels(x,z,r){
    for(const s of sides)for(const t of sides){
      ball(s*x,r,t*z,r*.56,r,r,ink,8,4);
      gem(s*(x+r*.48),r,t*z,r*.13,r*.55,r*.55,chrome);
    }
  }
  function ring(x,y,z,r,t,c,n){
    for(let i=0;i<n;i++){
      const a=i*PI*2/n,b=(i+1)*PI*2/n;
      rod(x+r*cos(a),y+r*sin(a),z,x+r*cos(b),y+r*sin(b),z,t,c);
    }
  }
  function sunglasses(x,y,z,w){
    box(x,y+.05*w,z,.84*w,.05*w,.045*w,ink);
    for(const s of sides){
      box(x+s*.22*w,y,z,.345*w,.196*w,.06*w,ink);
      box(x+s*.22*w-.064*w,y+.04*w,z+.035*w,.083*w,.034*w,.02*w,cyan);
    }
  }
  if(kind==='bike'){
    for(const s of sides){
      const x=s*.585;
      ring(x,.38795555,0,.33,.06,ink,12);
      for(let i=0;i<3;i++){
        const a=i*PI/3;
        rod(x-.32*cos(a),.39-.32*sin(a),0,x+.32*cos(a),.39+.32*sin(a),0,.013,chrome);
      }
      gem(x,.39,0,.078,.078,.091,gold);
    }
    // Vermilion diamond frame with a sprung saddle and flat bars.
    rod(-.585,.39,0,-.224,.889,0,.05,red);
    rod(-.585,.39,0,-.08,.35,0,.044,red);
    rod(-.08,.35,0,-.26,1.04,0,.05,berry);
    rod(-.22,.89,0,.4,.99,0,.062,red);
    rod(-.08,.35,0,.4,.93,0,.073,red);
    rod(.585,.39,0,.39,1.05,0,.052,red);
    rod(.39,1.02,0,.49,1.2,0,.045,chrome);
    rod(.49,1.2,-.26,.49,1.2,.26,.044,ink);
    ball(-.275,1.05,0,.2,.073,.125,ink,6,4);
    gem(-.08,.35,.07,.135,.135,.055,ink);
    box(.04,.24,.126,.151,.054,.155,gold);
  }else if(kind==='truck'||kind==='bus'||kind==='train'){
    const truck=kind==='truck',bus=kind==='bus',w=truck?1.32:1.12,col=truck?red:bus?gold:mint;
    wheels(w*.435,.44,truck?.27:.17);
    box(0,truck?.484:.4,0,w,truck?.43:.42,1.39,col);
    box(0,.315,.692,w*1.06,.12,.115,navy);
    box(0,.296,.759,.301,.09,.038,yellow);
    for(const s of sides){
      box(w*s*.375,.542,.704,.178,.135,.045,cream);
      box(w*s*.47,.543,.704,.055,.14,.05,orange);
    }
    if(truck){
      box(0,.485,.699,.613,.265,.055,ink);
      for(let j=-1;j<=1;j++)box(0,.489+j*.081,.731,.525,.024,.02,chrome);
      box(0,.71,.404,w,.08,.586,'#ff6041');
      box(0,.891,-.057,1.2,.49,.76,berry);
      box(0,.954,.33,1.111,.3,.025,glass);
      box(-.2,1.05,.349,.54,.04,.02,cyan);
      box(0,1.171,-.06,1.26,.109,.841,red);
      box(0,.7,-.56,1.11,.041,.25,ink);
      for(const s of sides){
        box(s*.606,.942,-.052,.025,.294,.66,glass);
        box(s*.686,.864,.26,.181,.118,.15,ink);
        box(s*.611,.756,-.519,.111,.164,.333,red);
        rod(s*.56,.56,-.405,s*.56,1.42,-.405,.074,chrome);
        gem(s*.56,1.415,-.405,.078,.031,.078,ink);
      }
    }else if(bus){
      box(0,.879,0,w,.641,1.4,gold);
      box(0,.882,.709,.98,.459,.04,glass);
      box(0,.882,.737,.033,.46,.025,ink);
      box(0,1.16,.71,.6,.113,.064,ink);
      box(0,1.245,0,1.17,.104,1.446,yellow);
      for(const s of sides){
        for(let k=-1;k<=1;k++)box(s*.563,.89,.433*k,.026,.401,.353,navy);
        box(s*.566,.517,0,.034,.084,1.39,ink);
        box(s*.438,1.162,.706,.11,.095,.034,red);
        box(s*.636,.92,.641,.132,.2,.106,ink);
      }
      box(0,.531,.711,.533,.185,.065,navy);
      box(0,.548,.749,.434,.033,.023,chrome);
    }else{
      // Commuter train with destination board and a roof pantograph.
      box(0,.852,0,1.12,.64,1.4,snow);
      box(0,.894,.7,1.08,.51,.091,navy);
      box(0,.884,.75,.875,.313,.034,glass);
      box(-.183,.977,.768,.392,.05,.022,cyan);
      box(0,1.105,.755,.368,.061,.022,gold);
      box(0,1.206,0,1.11,.12,1.4,mint);
      for(const s of sides){
        box(s*.561,.911,0,.031,.355,1.324,navy);
        box(s*.574,.678,0,.033,.061,1.35,mint);
        box(s*.583,.895,.16,.033,.586,.303,blue);
        rod(-.255,1.25,s*.216,.126,1.489,s*.216,.031,red);
      }
      box(.122,1.506,0,.107,.037,.789,ink);
    }
  }else if(kind==='scooter'){
    for(const s of sides){
      ball(s*.57,.246,0,.246,.246,.116,ink,8,4);
      gem(s*.57,.246,.107,.167,.167,.052,cream);
      gem(s*.57,.246,.146,.091,.091,.04,chrome);
    }
    box(0,.33,0,1.103,.161,.441,mint);
    ball(-.4,.515,0,.468,.239,.278,mint,8,4);
    box(-.411,.75,0,.645,.156,.429,navy);
    box(-.753,.597,0,.13,.121,.284,red);
    rod(.575,.244,0,.335,1.109,0,.064,chrome);
    ball(.408,.738,0,.158,.398,.249,mint,8,4);
    rod(.338,1.14,-.351,.338,1.14,.351,.049,ink);
    ball(.41,1.13,0,.238,.178,.189,mint,8,4);
    ball(.615,1.137,0,.065,.128,.118,cream,6,4);
    for(const s of sides){
      rod(.342,1.16,s*.222,.401,1.368,s*.299,.019,chrome);
      gem(.4,1.392,s*.299,.049,.094,.107,navy);
    }
  }else if(kind==='jet'){
    // Retractable little wheels, split cockpit, swept wings and gold turbines.
    ball(0,.504,0,.235,.232,.799,snow,10,6);
    ball(0,.592,.655,.173,.077,.127,glass,8,4);
    box(0,.605,.774,.015,.098,.016,snow);
    box(0,.756,-.586,.07,.492,.182,blue);
    box(0,1.005,-.588,.082,.102,.198,red);
    box(0,.622,-.629,.865,.052,.177,snow);
    for(const s of sides){
      for(let i=0;i<4;i++)box(s*(.264+.203*i),.481+.018*i,.13-.109*i,.211,.063,.464-.07*i,snow);
      box(s*.96,.621,-.159,.061,.172,.136,s===1?red:mint);
      box(s*.53,.419,0,.07,.16,.157,chrome);
      ball(s*.53,.328,.053,.149,.147,.243,gold,8,4);
      ball(s*.53,.328,.255,.13,.128,.061,ink,8,4);
      gem(s*.53,.328,.321,.047,.047,.019,chrome);
      for(let i=0;i<4;i++)box(s*.218,.549,.251-i*.136,.022,.054,.079,blue);
      rod(s*.249,.462,-.094,s*.249,.11,-.094,.029,chrome);
      gem(s*.249,.106,-.094,.07,.106,.11,ink);
    }
    rod(0,.395,.41,0,.089,.41,.027,chrome);
    gem(0,.084,.41,.062,.084,.085,ink);
  }else if(kind==='burger'){
    ball(0,.225,0,.76,.225,.76,'#f69628',12,4);
    ball(0,.403,0,.782,.198,.782,'#642918',12,4);
    box(0,.545,0,1.358,.092,1.316,yellow);
    box(.387,.467,.658,.185,.188,.06,gold);
    box(-.517,.501,.653,.103,.11,.045,yellow);
    ball(0,.636,0,.767,.097,.767,red,12,4);
    ball(0,.74,0,.781,.108,.781,leaf,10,4);
    for(let i=0;i<10;i++){
      const a=PI*i/5;
      gem(.667*cos(a),.725+.02*(i%2),.667*sin(a),.162,.116,.159,i%2?lime:leaf);
    }
    ball(0,.899,0,.757,.401,.757,'#fba031',12,6);
    for(let i=0;i<11;i++){
      const a=2.4*i,r=.155*Math.sqrt(i+.5),y=.899+.401*Math.sqrt(1-(r/.757)**2);
      box(r*sin(a),y-.012,r*cos(a),i%2?.103:.044,.042,i%2?.048:.103,cream);
    }
  }else if(kind==='salad'){
    // Bright porcelain bowl, cherry tomatoes, leaves and croutons.
    ball(0,.45,0,.8,.45,.8,blue,12,6);
    ball(0,.602,0,.845,.208,.799,snow,12,4);
    ball(0,.729,0,.795,.183,.749,leaf,10,4);
    for(let i=0;i<10;i++){
      const a=i*.2*PI;
      ball(.524*sin(a),.855+.044*sin(3*a),.517*cos(a),.247,.269+.098*cos(3*a),.245,i%3?lime:leaf,6,3);
      if(i%2)bead(.478*sin(a+.32),1.013,.493*cos(a+.32),.161,red);
      else box(.367*sin(a+.33),1.073,.365*cos(a+.33),.154,.151,.151,gold);
    }
    ball(0,1.03,0,.356,.204,.291,leaf,7,4);
    rod(.267,1.07,-.203,.85,1.549,-.41,.05,cream);
    rod(.385,.959,-.19,.941,1.39,-.335,.053,sand);
  }else if(kind==='stroller'){
    wheels(.394,.405,.184);
    for(const s of sides){
      rod(s*.366,.174,.41,s*.366,1.233,-.718,.038,navy);
      rod(s*.366,.174,-.41,s*.366,.762,.399,.038,navy);
    }
    rod(-.427,1.241,-.723,.427,1.241,-.723,.065,ink);
    ball(0,.736,-.078,.555,.272,.637,pink,9,4);
    ball(0,.966,-.272,.553,.482,.359,berry,9,4);
    ball(0,1.164,-.208,.572,.364,.422,pink,9,4);
    ball(0,1.096,.252,.319,.305,.314,'#ffc089',8,4);
    for(const s of sides)gem(s*.121,1.139,.548,.039,.049,.035,ink);
    gem(0,1.017,.56,.105,.084,.059,mint);
    ball(0,.853,.41,.533,.169,.258,pink,8,4);
  }else if(kind==='cow'||kind==='dog'){
    const cow=kind==='cow',coat=cow?snow:'#e78c35',ears=cow?ink:bark;
    for(const s of sides)for(const t of sides){
      box(s*.251,.298,t*.361-.08,.186,.478,.19,coat);
      box(s*.251,.078,t*.361-.08,.209,.156,.219,cow?ink:cream);
    }
    ball(0,.594,-.132,.48,.372,.589,coat,8,4);
    rod(-.096,.65,-.61,-.305,1.007,-.699,.074,coat);
    gem(-.305,1.019,-.7,.106,.133,.092,cow?ink:snow);
    if(cow){
      ball(.313,.717,-.249,.175,.189,.221,ink,6,4);
      ball(-.059,.914,-.338,.203,.087,.143,ink,6,3);
    }
    box(0,.761,.26,.768,.147,.345,cow?gold:red);
    gem(0,.608,.483,.114,.137,.11,gold);
    box(0,1.029,.353,.87,.689,.604,coat);
    box(0,1.148,.66,.186,.473,.023,snow);
    for(const s of sides){
      if(cow){
        rod(.283*s,1.328,.326,.383*s,1.519,.317,.078,sand);
        gem(.543*s,1.266,.351,.209,.123,.149,ears);
      }else{
        ball(s*.431,1.113,.246,.169,.381,.203,ears,7,4);
      }
      gem(.204*s,1.15,.665,.066,.083,.05,ink);
    }
    box(0,.902,.643,cow?.788:.549,.304,.249,cow?pink:cream);
    if(cow)for(const s of sides)gem(s*.184,.926,.767,.058,.052,.019,berry);
    else{
      gem(0,1.011,.754,.129,.086,.042,ink);
      box(.066,.727,.769,.14,.17,.046,pink);
    }
  }else if(kind==='nuclear'){
    // A pair of flared cooling towers. Each horizontal band follows the
    // hyperboloid profile, including the open lip and its shadowed interior.
    const bands=[
      [0,.53,navy],[.12,.53,glass],[.19,.5,snow],[.41,.389,snow],
      [.71,.309,snow],[.97,.29,red],[1.09,.297,snow],[1.23,.312,red],
      [1.35,.335,snow],[1.46,.36,red],[1.52,.361,snow],
      [1.52,.285,glass],[1.32,.24,navy],[1.32,0,navy]
    ];
    for(const side of sides){
      const x=.47*side,k=side<0?.86:1,z=side<0?-.09:.07;
      const pt=(i,j)=>[x+k*bands[j][1]*cos(i*PI/9),k*bands[j][0],z+k*bands[j][1]*sin(i*PI/9)];
      for(let i=0;i<18;i++)for(let j=0;j<bands.length-1;j++){
        const light=j===11?1.1:.88-.23*cos((i+.5)*PI/9);
        rect(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),bands[j][2],light);
      }
      for(let i=-2;i<=2;i++)box(x+i*k*.141,.087*k,z+k*.499,.052,.118*k,.019,cyan);
    }
    // Bright yellow radiation badge with three separate dark blades.
    const badge=(a,r,z)=>[.47+r*cos(a),.661+r*sin(a),z];
    for(let i=0;i<24;i++){
      const a=i*PI/12,b=a+PI/12;
      face(badge(0,0,.483),badge(a,.268,.483),badge(b,.268,.483),ink,1);
      face(badge(0,0,.49),badge(a,.242,.49),badge(b,.242,.49),yellow,1);
      if(i%8<4)rect(badge(a,.079,.495),badge(a,.205,.495),badge(b,.205,.495),badge(b,.079,.495),ink,1);
    }
    ball(.47,.661,.497,.049,.049,.024,ink,8,4);
  }else if(kind==='freegan'){
    // Open green dumpster, hinged ribbed lid and warning stripes.
    for(const x of sides)for(const z of sides){
      ball(.68*x,.089,.309*z,.093,.089,.089,ink,8,4);
      box(.68*x,.156,.309*z,.07,.096,.07,chrome);
    }
    box(0,.497,0,1.68,.694,.867,'#05835c');
    box(0,.837,0,1.79,.119,.966,'#04b875');
    box(0,.903,0,1.68,.026,.828,ink);
    box(0,1.242,-.427,1.75,.772,.069,navy);
    for(let i=-4;i<=4;i++){
      box(i*.176,1.255,-.375,.108,.609,.044,ink);
      if(Math.abs(i)>1)box(i*.178,.446,.444,.061,.51,.043,'#19ad6b');
    }
    for(const s of sides){
      box(s*.861,.575,-.003,.098,.21,.58,navy);
      box(s*.861,.598,-.003,.123,.128,.517,yellow);
      box(.542*s,.705,.468,.478,.122,.029,yellow);
      for(let i=-1;i<=1;i++)rod(.542*s+i*.138-.047,.648,.486,.542*s+i*.138+.047,.762,.486,.029,ink);
    }
    // A white recycling triangle on the front panel.
    const label=(a,r)=>[r*sin(a),.485+r*cos(a),.47];
    for(let i=0;i<3;i++){
      const a=i*2*PI/3,b=a+2*PI/3;
      const p=label(a,.223),q=label(b,.223);
      const along=(u,v)=>[mix(p[0],q[0],u)+v*(q[1]-p[1]),mix(p[1],q[1],u)-v*(q[0]-p[0]),.47];
      function mix(x,y,u){return x+(y-x)*u}
      rect(along(.03,-.065),along(.67,-.065),along(.67,.065),along(.03,.065),snow,1);
      face(along(.65,-.17),along(.65,.17),along(.92,0),snow,1);
    }
    // Baguette, carrot, broccoli, corn and a tomato avalanche.
    rod(-.37,.87,.04,-.737,1.58,.05,.143,sand);
    bead(-.737,1.58,.05,.143,sand);
    for(let i=0;i<3;i++)rod(-.704+.096*i,1.515-.16*i,.184,-.573+.096*i,1.48-.16*i,.184,.027,cream);
    rod(.36,.93,-.06,.721,1.524,.017,.125,orange);
    for(const s of sides)rod(.721,1.524,.017,.821+.126*s,1.766,.03,.064,leaf);
    for(const s of sides)ball(-.103+s*.12,1.403,-.019,.183,.187,.185,leaf,8,4);
    ball(-.102,1.535,.014,.17,.161,.15,'#2bc753',8,4);
    ball(.341,1.29,.115,.173,.323,.169,yellow,8,4);
    for(let i=-2;i<=2;i++){
      const x=i*.308,y=.981+(i%2?.065:0);
      ball(x,y,.281,.205,.217,.195,[lime,red,orange,red,lime][i+2],8,4);
      if(i%2)for(const s of sides)gem(x+s*.052,y+.201,.289,.113,.067,.095,leaf);
    }
  }else if(kind==='rocket'){
    for(const s of sides){
      rod(.194*s,.595,0,.527*s,.118,0,.107,red);
      box(.537*s,.124,0,.179,.248,.34,red);
    }
    gem(0,.251,0,.21,.251,.211,orange);
    box(0,.314,0,.479,.169,.481,navy);
    ball(0,.839,0,.394,.669,.396,snow,10,6);
    ball(0,1.263,0,.331,.334,.331,red,10,4);
    ball(0,.961,.369,.214,.214,.075,navy,8,4);
    ball(0,.961,.429,.159,.159,.047,cyan,8,4);
    box(-.049,1,.47,.061,.043,.014,snow);
  }else if(kind==='tree'){
    rod(0,.141,0,0,.953,0,.141,bark);
    box(0,.088,0,.303,.176,.329,bark);
    for(const s of sides){
      rod(0,.406,0,.404*s,.86,.027,.072,bark);
      ball(s*.37,.966,.016,.397,.366,.453,s<0?leaf:lime,9,4);
    }
    ball(0,1.182,-.056,.521,.415,.52,'#34c443',10,4);
    for(const [x,y,z] of [[.331,1.153,.389],[-.132,1.294,.411],[-.506,.931,.434],[.662,1.01,.32]]){
      bead(x,y,z,.098,red);
      gem(x+.047,y+.106,z,.083,.04,.031,leaf);
    }
  }else if(kind==='palm'){
    rod(-.158,.112,0,.137,1.184,0,.112,bark);
    box(-.158,.083,0,.269,.166,.271,bark);
    for(let i=0;i<7;i++){
      const a=i*2*PI/7,x=.125+.453*cos(a),z=.409*sin(a);
      rod(.125,1.123,0,x,1.439,z,.116,i%2?leaf:lime);
      rod(x,1.439,z,.117+.762*cos(a),1.137+.097*sin(2*a),.68*sin(a),.113,i%2?leaf:lime);
      gem(x,1.396,z,.225,.114,.245,i%2?leaf:lime);
    }
    for(let i=-1;i<=1;i++)bead(.13+i*.19,1.133-.097*(i+1),.147,.141,'#c55f17');
  }else if(kind==='sun'||kind==='fan'){
    const sun=kind==='sun',y=sun?.799:.948;
    if(sun){
      ball(0,y,0,.58,.58,.58,yellow,12,6);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        rod(.55*cos(a),y+.55*sin(a),0,.799*cos(a),y+.799*sin(a),0,.069,gold);
      }
      sunglasses(0,.902,.559,1.16);
      rod(-.126,.628,.557,.058,.619,.55,.03,ink);
      rod(.058,.619,.55,.17,.708,.562,.03,ink);
    }else{
      ball(0,.103,0,.487,.103,.344,berry,8,4);
      box(0,.505,-.1,.168,.881,.171,red);
      ring(0,y,0,.564,.066,red,16);
      for(let i=0;i<4;i++){
        const a=PI*i*.5;
        ball(.266*cos(a),y+.266*sin(a),0,i%2?.136:.253,i%2?.253:.136,.087,cyan,7,4);
      }
      ball(0,y,.112,.14,.14,.113,navy,7,4);
    }
  }else if(kind==='yacht'){
    ball(0,.241,0,.951,.241,.478,navy,11,4);
    box(0,.379,0,1.705,.129,.85,snow);
    box(0,.455,0,1.73,.073,.853,red);
    box(-.086,.621,0,1.177,.282,.705,snow);
    box(-.086,.675,0,1.193,.118,.724,glass);
    box(-.108,.863,0,.703,.246,.555,cream);
    box(-.108,.89,0,.711,.139,.573,glass);
    box(-.11,1.011,0,.922,.074,.646,snow);
    rod(-.312,1.024,0,-.312,1.47,0,.031,ink);
    box(-.471,1.349,0,.301,.223,.028,red);
    for(let i=0;i<6;i++)gem(i*.215-.519,.314,.444,.051,.054,.035,cyan);
    for(const s of sides){
      rod(-.813,.609,.407*s,.813,.609,.407*s,.021,cream);
      for(const t of sides)rod(t*.789,.421,.404*s,t*.789,.602,.404*s,.021,cream);
    }
  }else if(kind==='home'||kind==='tent'){
    const home=kind==='home';
    const base=home?.846:.088;
    box(0,base/2,0,1.397,base,1.09,home?cream:leaf);
    // Offset courses give a readable gabled roof from any angle.
    const n=home?7:11;
    for(let i=0;i<n;i++){
      const w=1.502*(1-i/n),h=home?.093:.128;
      box(0,base+h*(i+.5),0,w,h+.002,1.19,home?red:gold);
      if(!home){
        box(0,base+h*(i+.5),.602,w*.52,h+.002,.03,navy);
        box(-w*.26,base+h*(i+.5),.616,.056,h+.002,.031,orange);
      }
    }
    if(home){
      box(.479,1.21,-.208,.237,.558,.245,bark);
      box(.479,1.482,-.208,.292,.102,.29,berry);
      for(const s of sides){
        box(s*.319,.532,.556,.224,.251,.049,glass);
        box(s*.319-.032,.58,.592,.068,.069,.024,snow);
        box(s*.319,.364,.591,.232,.052,.052,pink);
      }
      rod(-.168,.312,.563,0,.227,.562,.032,ink);
      rod(.168,.312,.563,0,.227,.562,.032,ink);
      box(.705,.303,-.151,.042,.606,.298,mint);
      gem(.737,.303,-.052,.036,.034,.031,gold);
    }else{
      for(const s of sides)rod(s*.811,.037,.689,-s*.125,1.559,.568,.037,cream);
    }
  }else if(kind==='palace'){
    box(0,.072,0,1.938,.144,1.161,cream);
    box(0,.509,-.085,1.577,.893,.87,'#ffc5c1');
    box(0,.492,.376,.319,.729,.078,navy);
    box(0,.946,0,1.711,.117,1.119,cream);
    box(0,1.034,0,1.74,.083,1.166,gold);
    ball(0,1.055,0,.472,.399,.479,gold,10,4);
    gem(0,1.46,0,.08,.135,.086,red);
    for(const s of sides){
      for(let j=0;j<3;j++){
        const x=(.281+j*.239)*s;
        box(x,.534,.446,.102,.831,.14,snow);
        box(x,.844,.443,.168,.133,.179,cream);
      }
      box(s*.769,.634,.001,.336,1.205,.679,cream);
      box(s*.77,.882,.35,.148,.243,.043,blue);
      gem(s*.768,1.25,0,.231,.348,.402,red);
    }
  }else if(kind==='pool'){
    box(0,.129,0,1.907,.258,1.433,blue);
    box(0,.26,0,1.795,.039,1.347,cyan);
    for(const s of sides){
      box(0,.309,s*.686,1.98,.117,.138,snow);
      box(.926*s,.309,0,.12,.117,1.256,snow);
    }
    ringFloat();
    function ringFloat(){
      for(let i=0;i<12;i++){
        const a=PI*i/6,b=PI*(i+1)/6;
        rod(.369+.218*sin(a),.368,.184+.218*cos(a),.369+.218*sin(b),.368,.184+.218*cos(b),.089,i%3?pink:snow);
      }
    }
    rod(-.51,.276,-.336,-.51,1.303,-.336,.04,cream);
    ball(-.51,1.299,-.336,.48,.169,.46,orange,8,4);
    gem(-.51,1.443,-.336,.128,.106,.139,yellow);
    for(const s of sides){
      rod(-.512+s*.124,.314,.633,-.512+s*.124,.627,.633,.032,navy);
      rod(-.512+s*.124,.623,.628,-.512+s*.124,.623,.404,.032,chrome);
      rod(-.512+s*.124,.631,.417,-.512+s*.124,.273,.417,.032,chrome);
    }
  }else if(kind==='tv'){
    for(const s of sides){
      rod(s*.459,.22,0,s*.623,.071,.151,.059,navy);
      box(s*.624,.055,.169,.232,.110,.25,ink);
      rod(0,1.059,0,s*.44,1.501,0,.033,chrome);
      bead(s*.44,1.502,0,.069,gold);
    }
    box(0,.678,0,1.717,1.03,.612,grape);
    box(0,.675,.296,1.602,.942,.137,navy);
    box(-.142,.687,.359,1.211,.786,.082,ink);
    for(let i=0;i<6;i++)box(-.592+.182*i,.693,.414,.183,.681,.043,[yellow,cyan,lime,pink,red,blue][i]);
    for(const s of sides)ball(.607,.821+.123*s,.374,.094,.094,.06,cream,6,4);
    for(let i=0;i<3;i++)box(.611,.388+i*.071,.379,.203,.028,.017,ink);
  }else if(kind==='windmill'){
    box(0,.066,0,.579,.132,.53,leaf);
    rod(0,.1,0,0,.957,0,.098,snow);
    box(0,.957,0,.26,.209,.407,blue);
    rotor(true);
    for(let i=0;i<3;i++){
      const a=i*PI*2/3+.229;
      for(const [start,end,r,c] of [[.027,.463,.071,snow],[.463,.599,.055,red]]){
        rod(start*sin(a),.961+start*cos(a),.242,end*sin(a),.961+end*cos(a),.243,r,c);
      }
    }
    rotor(false);
    ball(0,.963,.274,.137,.137,.128,gold,8,4);
  }else if(kind==='disco'){
    box(0,.107,0,1.342,.214,.778,navy);
    box(0,.212,0,1.339,.064,.776,pink);
    ball(0,.875,0,.635,.635,.635,grape,10,6);
    // Mirrors run around the equator, lit with candy-colored light.
    for(let row=-1;row<=1;row++)for(let i=0;i<10;i++){
      const a=i*PI/5+.156*row,r=row?.522:.582;
      box(r*sin(a),.891+row*.277,r*cos(a),.235,.198,.238,[snow,cyan,pink,mint,blue][(i+row+5)%5]);
    }
    for(const s of sides){
      box(s*.801,.437,-.075,.358,.874,.498,ink);
      for(const y of [.223,.591])gem(s*.801,y,.184,.149,.149,.049,y>.3?yellow:pink);
    }
    gem(0,1.469,0,.152,.123,.147,cyan);
  }else if(kind==='bush'||kind==='flowers'){
    for(let i=-1;i<=1;i++){
      ball(i*.233,.24-.04*i*i,0,.235,.264-.041*i*i,.246,i?leaf:lime,7,3);
      if(kind==='flowers'){
        gem(i*.23,.366,.157,.115,.121,.099,i<0?pink:i?yellow:red);
        gem(i*.23,.39,.241,.057,.052,.044,snow);
      }
    }
  }else if(kind==='mail'){
    box(0,.5,0,.117,1,.117,bark);
    box(0,1,0,.402,.372,.652,blue);
    ball(0,1.18,0,.204,.127,.355,blue,6,4);
    box(0,1.1,.334,.327,.226,.028,navy);
    box(-.21,1.3,0,.05,.66,.064,red);
    box(-.21,1.55,.12,.05,.167,.235,red);
    box(0,1,.473,.327,.026,.31,snow);
  }else if(kind==='beachBall'){
    ball(0,.29,0,.29,.29,.29,red,8,5);
    ball(0,.29,0,.312,.168,.31,yellow,8,4);
  }else if(kind==='diner'){
    box(0,.54,0,1.75,1.07,1.09,red);
    box(0,.609,.554,1.43,.493,.06,navy);
    box(0,.381,.61,1.71,.073,.263,yellow);
    box(0,.15,.562,1.71,.124,.032,cream);
    for(let i=-4;i<=4;i++)box(i*.21,1,.657,.207,.216,.61,i%2?snow:red);
    box(0,1.103,0,1.97,.092,1.33,yellow);
  }else if(kind==='bench'){
    for(const side of sides){
      for(const j of sides)box(.61*side,.291,j*.34,.11,.577,.129,bark);
      box(.61*side,.23,0,.115,.135,1.37,orange);
      box(0,.318,side*.691,1.67,.097,.26,'#d46737');
    }
    for(let i=-1;i<=1;i++)box(0,.619,.291*i,1.697,.124,.269,i?sand:'#ef9853');
    gem(.49,.714,0,.316,.04,.298,snow);
    box(-.478,.807,-.114,.172,.247,.172,red);
    box(-.45,.971,-.11,.03,.171,.03,cream);
  }else if(kind==='resident'||kind==='rider'){
    const skin='#efa56b';
    for(const s of sides){
      if(kind==='resident'){
        box(.129*s,.285,0,.16,.34,.159,skin);
        box(.129*s,.123,.048,.206,.193,.287,red);
        box(.129*s,.044,.055,.212,.08,.29,snow);
      }
      rod(.189*s,.786,.024,.352*s,.532,.15,.104,mint);
      gem(.372*s,.488,.182,.111,.119,.113,skin);
      box(.105*s,.693,.186,.066,.085,.034,yellow);
    }
    box(0,.416,0,.478,.192,.346,navy);
    box(0,.696,0,.46,.437,.354,mint);
    ball(0,1.204,.036,.408,.383,.387,skin,10,6);
    gem(0,1.098,.401,.076,.073,.063,'#e38155');
    sunglasses(0,1.194,.424,.948);
    rod(-.078,1.012,.375,.037,1.006,.371,.021,ink);
    rod(.037,1.006,.371,.099,1.047,.389,.021,ink);
    if(kind==='resident'){
      ball(0,1.48,0,.524,.058,.52,gold,10,4);
      ball(0,1.52,0,.371,.209,.369,yellow,10,4);
      ball(0,1.535,0,.376,.044,.374,red,10,4);
    }else ball(0,1.482,0,.455,.212,.452,red,10,4);
  }else if(kind==='villa'){
    box(0,.52,0,1.84,1.013,1.162,cream);
    box(0,.089,0,1.87,.153,1.192,'#ffac72');
    box(0,1.032,0,1.99,.142,1.332,'#cd3a36');
    for(let i=0;i<7;i++)box(0,1.127+i*.073,0,2.04-i*.118,.083,1.385-i*.187,i%2?'#ff4823':'#f33224');
    box(.574,1.269,-.249,.202,.676,.219,'#ed6642');
    box(.574,1.612,-.249,.277,.111,.246,cream);
    box(0,.416,.601,.409,.835,.056,navy);
    box(0,.38,.633,.327,.76,.048,mint);
    box(0,.562,.659,.228,.194,.032,glass);
    gem(.107,.347,.668,.039,.04,.038,gold);
    for(const s of sides){
      const x=s*.536;
      box(x,.561,.591,.438,.451,.066,snow);
      box(x,.571,.63,.344,.336,.034,glass);
      box(x-.05,.678,.65,.154,.027,.019,cyan);
      box(x,.571,.65,.035,.371,.029,cream);
      box(x,.309,.676,.441,.092,.159,'#c04c29');
      for(let j=-1;j<=1;j++)gem(x+j*.131,.374,.691,.085,.061,.07,j?pink:leaf);
      box(.923*s,.565,.084,.034,.46,.414,glass);
      box(.924*s,.565,.084,.04,.49,.036,cream);
    }
  }
}
