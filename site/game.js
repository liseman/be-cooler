// Shared rules used by the browser, the edge renderer and the tests.
const LIMITS = [20,30,5,8,50], START = [4,8,4,2,3];
const DIET = ['Vegan','Vegetarian','Fish, no meat','Light meat','Regular meat','Heavy meat'];
const ART = ['Poolside apocalypse','Grill sergeant','Gas guzzler','Private jet','Planet daycare','Eco messiah','Weather control','Ice age'];
const STYLE = ['blatant hypocrisy','fake environmental virtue','corporate PR spin','dark deadpan','obnoxious brag'];
function validMix(m){return Array.isArray(m)&&m.length===5&&m.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=LIMITS[i])}
function footprint([f,m,d,k]){
  const food=.365*[2.47,4.16,4.74,5.37,7.04,10.24][d];
  const parts=[f*.604,m*.4,food,k*.4*food];
  return {parts,total:parts.reduce((x,y)=>x+y,0)};
}
function rng(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let n=Math.imul(seed^seed>>>15,1|seed);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}}
// Smooth small samples, reward public posts and subsequent play separately.
// Each style learns across illustrations; each illustration learns across styles.
function taste(rows){
  const classes=Array.from({length:13},()=>({n:0,w:0}));
  for(const r of rows||[]){
    const votes=4*r.verified+.25*Math.max(0,r.reported-r.verified)+Math.min(3*r.drafts,.45*r.visits+.8*r.remixes);
    for(const idx of [r.art,8+r.style]){classes[idx].n+=r.shows;classes[idx].w+=votes}
  }
  return classes.map(({n,w})=>Math.min(4,Math.max(.32,(3+w)/(20+Math.max(n,w/7))/.15)));
}
function draw(mix,focus,seed,rows,prior=-1){
  const [f,m,d,k,c]=mix, t=footprint(mix).total,rand=rng(seed),weights=taste(rows);
  const chance=[1+f*.2,d>=3?(d-2)*1.3:0,m?1+m/6:0,f?1+f/4:0,k?1+k/2:0,(d<=2||t<6)?3:0,c?1+Math.min(c,15)/4:0,c>=t?5:0];
  const boost=[[3,0],[2],[1,5],[4],[6,7]][focus]||[];
  function choose(base,offset){
    const explore=rand()<.22;
    const p=base.map((w,i)=>w*(explore?1:weights[offset+i]));
    let v=rand()*p.reduce((a,b)=>a+b,0);return Math.max(0,p.findIndex(w=>(v-=w)<0));
  }
  const art=choose(chance.map((w,i)=>w*(boost.includes(i)?11:1)*(i===prior?.06:1)),0);
  return {mix,art,style:choose([1,1,1,1,1],8),seed};
}
// Each row is set-up | punchline. Curly alternatives provide a second layer of variation.
function roast(card,attempt=0){
  const {seed,art,style,mix}=card,[f,m,d,k,c]=mix;
  const random=rng(seed+Math.imul(attempt,90149)),pick=a=>a[Math.floor(random()*a.length)];
  const flights=f+' ROUND TRIP'+(f===1?'':'S'),kids=k+(k===1?' KID':' KIDS'),mi=m+',000 MILES',cred=c+' COOLING CREDIT'+(c===1?'':'S');
  const tons=footprint(mix).total.toFixed(1);
  const rows=[
    [f?"{I GAVE UP STRAWS|I QUIT PLASTIC STRAWS|I SWITCHED TO PAPER STRAWS|I BANNED PLASTIC FORKS|I BOUGHT A METAL STRAW|I BROUGHT MY OWN STRAW|I RECYCLED ONE BOTTLE}|AND FLEW TO {BALI|FIJI|MAUI|CANCUN|TAHITI|HAWAII|PHUKET|CABO|IBIZA|ARUBA|TULUM|GOA|KEY WEST|BARBADOS} TO THANK THE TURTLES":"I QUIT FLYING|THE OCEAN'S COMING TO ME",
     "I'M SAVING THE {REEFS|RAINFOREST|WHALES|POLAR BEARS}|AS MY {LOCK SCREEN|DESKTOP WALLPAPER|ZOOM BACKGROUND}",
     "THE PLANET'S ON FIRE|{GREAT LIGHTING THOUGH|WE CALL IT A SOFT LAUNCH|BUT LOOK AT THAT ENGAGEMENT}",
     "MY RETIREMENT PLAN|{INLAND BEACHFRONT|OCEAN VIEWS IN NEVADA|SCUBA DIVING IN MIAMI}",
     "I GOT A "+tons+" TON FOOTPRINT|{AND A PAPER STRAW|BUT MY TOTE IS ORGANIC|AND A REUSABLE ALIBI}"],
    ["I DON'T EAT {BEEF|MEAT} ON MONDAYS|{I DOUBLE UP ON TUESDAYS|I MEAL PREP AT 11:59}",
     "I EAT LOCAL|{THE COW LIVED RIGHT THERE|THE DRIVE-THRU IS NEXT DOOR|MY BUTCHER LIVES UPSTAIRS}",
     "OUR COWS ARE CARBON NEUTRAL|{WE FIRED THE ACCOUNTANT|WE STOPPED COUNTING|WE ROUNDED DOWN}",
     "THIS BURGER IS PLANT BASED|{THE COW WAS VEGAN|THE COW ATE GRASS|JUST GIVE IT A GENERATION}",
     "MY PROTEIN GOAL|{IS MEASURED IN ACRES|HAS A METHANE PLUME|HAS ITS OWN ZIP CODE}"],
    [mi+" A YEAR|{I WALK TO THE GAS PUMP|BUT I TAKE THE STAIRS|I BIKE ON EARTH DAY}",
     "I CARPOOL|{WITH MY EMOTIONAL BAGGAGE|WITH MY GYM BAG|WITH MY REUSABLE BAGS}",
     "I CUT MY COMMUTE IN HALF|{I DRIVE TWICE AS FAST|I STOPPED GOING HOME}",
     "THE WALK TO MY CAR|{IS MY DAILY CLIMATE ACTION|COUNTS AS ACTIVE TRANSIT|WAS BRUTAL}",
     "I DRIVE "+mi+" A YEAR|{TO FIND FREE PARKING|TO MY SPIN CLASS|TO BUY LOCAL}"],
    [d<2?"I DON'T EAT MEAT|{I RUN ON JET FUEL|I PREFER KEROSENE|I EAT FREQUENT FLYER MILES}":flights+" A YEAR|{BUT I RECYCLE THE BOARDING PASS|I BRING MY OWN FORK|I SKIP THE LITTLE NAPKINS}",
     "I ALWAYS FLY ECONOMY|{FOR THE PLANET, OBVIOUSLY|MY BANK INSISTS|MY CARD GOT DECLINED}",
     "I FLEW TO A CLIMATE SUMMIT|{THE WIFI AT HOME WAS FINE|TO DISCUSS REMOTE WORK|TO PRESENT ON ZOOM}",
     "I'M IN A LONG DISTANCE THING|{WITH THE DUTY FREE SHOP|WITH THE OZONE LAYER|WITH A HOTEL BUFFET}",
     flights+" THIS YEAR|{GLOBAL WARMING, GLOBAL ENTRY|MY LUGGAGE HAS STATUS|THE PILOT CALLS ME DAD}"],
    ["I WANT A BETTER WORLD|{SO I MADE MORE LANDLORDS|SO I HIRED "+kids+" TO FIX IT|I DELEGATED IT TO "+kids+"}",
     "I MADE "+kids+"|{TO TAKE OUT THE RECYCLING|TO REUSE ONE STROLLER|TO INHERIT MY TOTE BAGS}",
     "I HAVE "+kids+"|{THAT'S ORGANIC GROWTH|MY STARTUP MAKES TAXPAYERS|UNPAID CLIMATE INTERNS}",
     "I LEFT MY KIDS {A BEACH HOUSE|WATERFRONT PROPERTY}|{IT USED TO BE INLAND|THEY'LL NEED A SNORKEL}",
     "I'M RAISING "+kids+"|{AND THE SEA LEVEL|AND THE COST OF LIVING|AND A SHITLOAD OF CHICKEN NUGGETS}"],
    [f?"I'M A CLIMATE ROLE MODEL|{PLEASE IGNORE MY FLIGHTS|AT SEA LEVEL ONLY|UNTIL BOARDING GROUP ONE}":"NO FLIGHTS THIS YEAR|{MY PASSPORT EXPIRED|I WASN'T INVITED|MY PAROLE OFFICER INSISTED}",
     d<2?"I QUIT MEAT|{I STILL ROAST PEOPLE|I LIVE OFF MORAL SUPERIORITY|NOW I GRILL MY FRIENDS}":"MY FOOTPRINT IS TINY|{MY EGO IS DOING THE HEAVY LIFTING|MY ACCEPTANCE SPEECH ISN'T}",
     "MY CARBON FOOTPRINT IS "+tons+" T|{I EXPECT A STATUE|MY EGO NEEDS ITS OWN AUDIT|THE PRESS RELEASE IS 80 PAGES}",
     "I DID EVERYTHING RIGHT|{STILL SHARE A PLANET WITH YOU|THEN I MET YOUR DAD'S TRUCK|NOBODY CLAPPED}",
     "I SAVE THE PLANET|{FOR THE SUPERIORITY COMPLEX|FOR THE DATING PROFILE|MOSTLY TO BE INSUFFERABLE}"],
    [f?"I FLY BOTH WAYS|{ONE PLANE, ONE BALLOON|AIRLINES AND WEATHER BALLOONS|COACH AND STRATOSPHERE}":"I DON'T FLY|{MY SULFUR DOES|MY BALLOONS DO}",
     "I GOT "+cred+"|{I'M IN MY VILLAIN ERA|SOMEBODY TELL THE SUN|HOLD MY BEER, NOAA}",
     "I PAID $"+c+" TO {DIM THE SUN|MESS WITH THE SKY}|{MY HOA WAS NOT CONSULTED|MY LANDLORD CAN'T STOP ME|THE SUN HAS NO LOBBYISTS}",
     "THEY SAID TOUCH GRASS|{I TOUCHED THE STRATOSPHERE|I TOUCHED THE THERMOSTAT|I BOUGHT A BALLOON}",
     "MY GEOENGINEERING BUDGET|{IS $"+c+" AND A GOD COMPLEX|IS $"+c+". YOUR MOVE, UN|COSTS LESS THAN THERAPY}"],
    ["I BOUGHT "+cred+"|{THE CO2 IS STILL THERE|MY EGO STILL RUNS HOT|NOW WHAT ABOUT MY EXHAUST}",
     "I PUT THE SUN ON NOTICE|{IT HAS 30 DAYS TO RESPOND|FOR $"+c+"|IT LEFT ME ON READ}",
     "WE'RE PILOTING AN ICE AGE|{STRICTLY A SOFT LAUNCH|IN A VERY SMALL BETA|PLEASE WEAR LAYERS}",
     "THEY SAID HELL WOULD FREEZE OVER|{I ASKED FOR A QUOTE|I SET UP AUTOPAY|I ASKED FOR A BULK DISCOUNT}",
     "I SPENT $"+c+" ON COOLING|{NOW I AM THE WEATHER|I WANT A PENGUIN|I DEMAND A SKI RESORT}"]
  ];
  let line=rows[art][style];
  // A fresh comedian, job and venue once the concise first picks have circulated.
  if(attempt>=3){
    const subject=[
      [flights,tons+' TONS A YEAR',cred],
      ['I EAT MEAT','I BUY BEEF',DIET[d].toUpperCase()],
      ['I DRIVE '+mi,mi+' A YEAR',mi+' ON GAS'],
      [flights,flights+' A YEAR',f+' RETURN FLIGHTS'],
      [kids,'I HAVE '+kids,'I FEED '+kids],
      [DIET[d].toUpperCase()+' DIET',tons+' TONS A YEAR',flights],
      [cred,'$'+c+' TO DIM THE SUN','$'+c+' ON BALLOONS'],
      [cred,'$'+c+' ON COOLING',tons+' TONS A YEAR']
    ];
    const target=pick(subject[art]);
    const bits=[
      [target,pick(['I BLAME MY ','AT LEAST I RECYCLE MY ','I OFFSET IT WITH MY ','BUT I SHARE MY '])+pick(['YOGA MAT','COFFEE CUP','TESLA','ECO ANXIETY','TOTE BAG','CARBON GUILT','EX','DIVIDENDS','GREY WATER','EMOTIONAL BAGGAGE'])],
      [target,pick(['MY TOTE BAG IS SWEATING','MY PR TEAM JUST QUIT','BUT I COMPOST MY RECEIPTS','I ROUND DOWN TO ZERO','SOUNDS BETTER IN METRIC','THE TURTLES SENT A LAWYER','I BLAME THE PREVIOUS TENANT','THE JURY IS STILL OUT','BEATS GOING TO THERAPY'])],
      [target,pick(['NET ZERO BY ','I BLAME ','SPONSORED BY ','BANNED IN ','CANCELLED BY ','CERTIFIED BY ','OFFSET WITH '])+pick(['BIG KALE','MY EX','THE JET LOBBY','BIG OAT MILK','GOOD VIBES','CORPORATE YOGA','MY LIFE COACH','THE DOG','A PAPER STRAW','THE GROUP CHAT','PRIVATE EQUITY','TAX CREDITS','MY DAD'])],
      [target,pick(['MY ','EVEN MY ','NOW MY '])+pick(['YACHT','PR TEAM','SUV','INFLUENCER','BARISTA','PILOT','BURGER','COMPOST BIN','TOTE BAG','PENSION FUND','GURU','THERAPIST','DOG','CARBON OFFSET'])+pick([' IS IN THERAPY',' HAS A LAWYER',' HAS A PODCAST',' WANTS A RAISE',' LIED UNDER OATH',' IS A CLIMATE REFUGEE',' NEEDS AN OFFSET',' HAS A PUBLICIST',' BOUGHT A BUNKER'])],
      [target,pick(['I DESERVE A ','SOMEONE GET ME A ','ALL I GOT WAS A ','WHERE IS MY ','MY OTHER RIDE IS A '])+pick(['YACHT','PRIVATE JET','GOLDEN TOTE BAG','VEGAN MEDAL','SPEEDBOAT','TAX BREAK','HOTTER PLANET','BRONZE STATUE','NOBEL PRIZE','BULK DISCOUNT','REALITY SHOW','FLAME THROWER'])]
    ];line=bits[style].join('|');
  }
  const [top,bottom]=line.replace(/\{([^}]+)\}/g,(_,choices)=>pick(choices.split('|'))).split('|');
  return {...card,top,bottom};
}
