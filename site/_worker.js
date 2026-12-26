// Shared rules used by the browser, the edge renderer and the tests.
const LIMITS = [365,999.999,5,100,999999], START = [4,8,4,2,3];
const DIET = ['Vegan','Vegetarian','Fish, no meat','Light meat','Regular meat','Heavy meat'];
const ART = [
 "Poolside apocalypse",
 "Grill sergeant",
 "Gas guzzler",
 "Private jet",
 "Planet daycare",
 "Eco messiah",
 "Weather control",
 "Ice age",
 "Persian meltdown",
 "Cheeseburger cat",
 "Getaway raccoon",
 "First class chihuahua",
 "Jurassic carpool",
 "Saint Broccoli",
 "Balloon baroness",
 "Après-ski penguins",
 "Rome on fire",
 "Feast of kings",
 "Let them eat exhaust",
 "Knight in coach",
 "Possum daycare",
 "Peloton alpaca",
 "Mission control",
 "Frozen assets",
 "Tiny arms, big problem",
 "Tricera-chops",
 "Veloci-rider",
 "Ptero-passenger",
 "Dino groceries",
 "Jurassic kale",
 "Raptor research",
 "T-rex on ice",
 "Extinction event",
 "Five-foot frank",
 "Cadillac family",
 "Last call",
 "Baby boom",
 "One little pea",
 "Weather report",
 "Cold storage",
 "Rooftop vacation",
 "King of steak",
 "Frog in traffic",
 "First class goose",
 "Fleece family",
 "Worm salad",
 "Mole scientist",
 "Penguin patrol",
 "Fox on fire",
 "Ham sandwich",
 "Canary commute",
 "Winged commuter",
 "Hydra daycare",
 "Broccoli battle",
 "Weather wizard",
 "Ice giant",
 "Hot as hell",
 "Troll banquet",
 "Viking pickup",
 "Long-haul longship",
 "Skeleton school run",
 "Vegan vampire",
 "Storm lab",
 "Yeti bar",
 "Fan club",
 "Werewolf steakhouse",
 "Swamp SUV",
 "Mummy in coach",
 "Zombie twins",
 "Turtle café",
 "Octopus balloons",
 "Walrus on ice",
 "Pool shark",
 "Lobster dinner",
 "Fish truck",
 "Captain Dolphin",
 "Seahorse dad",
 "Sea cow buffet",
 "Martian research",
 "Frozen astronaut",
 "Cosmic popcorn",
 "Orbital burger",
 "Moon donuts",
 "Space tourist",
 "Alien daycare",
 "Robot gardener",
 "Planetary override",
 "Snow monkey",
 "Kabuki heat wave",
 "Demon barbecue",
 "Samurai scooter",
 "Airport heron",
 "Fox tea party",
 "Tofu champion",
 "Fuji launch",
 "Snow globe",
 "Desert marathon",
 "Beef press",
 "Pocket racer",
 "Business class",
 "Duckling coach",
 "Kale medal",
 "Sun archer",
 "Snow goalie",
 "Volcano golf",
 "Burger cannibal",
 "Turbo snails",
 "Jet-setting duck",
 "Spider shoes",
 "Carrot rebellion",
 "Professor Owl",
 "Frosty alpaca",
 "Soft serve",
 "Backyard bear"
];
const BASE=ART.map((_,i)=>i%8);
const EXTRA=[
 "I HAVE NINE LIVES|I ASSUMED THE PLANET DID TOO",
 "I DON'T EAT RED MEAT|I HAVE THEM COOK IT LONGER",
 "I DO ALL MY SHOPPING SECONDHAND|I DRIVE A V8 BETWEEN DUMPSTERS",
 "I FIT IN A CARRY-ON|I BROUGHT THE WHOLE FUCKING JET",
 "I FINALLY GOT A CARPOOL GOING|I HAD TO BREED THE WHOLE THING",
 "I GAVE UP MEAT FOR FORTY DAYS|I'VE PREACHED ABOUT IT FOR YEARS",
 "MY LANDLORD WOULDN'T FIX THE AC|SO I WENT OVER HIS HEAD",
 "I BOUGHT A LIFETIME SKI PASS|THEY MEANT THE GLACIER'S",
 "I DIDN'T FIDDLE WHILE ROME BURNED|I WAS TRYING TO FIND MY ANGLE",
 "I DECREED MEATLESS MONDAYS|FOR THE PEASANTS",
 "I TOLD THEM TO TAKE THE TRAIN|IT CLEARED THE ROADS BEAUTIFULLY",
 "I FLEW WITH ZERO CHECKED BAGS|I WORE THE ENTIRE IRON AGE",
 "MY KIDS ASKED ABOUT THEIR FUTURE|I DID THE POSSUM THING",
 "MY BIKE HAS ZERO EMISSIONS|I PERSONALLY DO NOT",
 "I PUT THE SKY ON AUTOPAY|MY CARD JUST GOT DECLINED",
 "I ASKED THE BOARD FOR NET ZERO|THEY HEARD ABSOLUTE ZERO",
 "I SET MY CLIMATE TARGETS|JUST OUT OF REACH",
 "I'M A STRICT HERBIVORE|THIS IS MY CHEAT EON",
 "I EVOLVED THE PERFECT RUNNING LEGS|THEN I FINANCED A DIRT BIKE",
 "I WAS BORN WITH WINGS|I'M 600 MILES SHORT OF GOLD",
 "I BROUGHT MY OWN SHOPPING BAGS|AND A NEW GENERATION OF SHOPPERS",
 "I WENT VEGAN TO SAVE THE FOREST|I FINISHED IT BY LUNCH",
 "MY EXTINCTION PREVENTION PLAN|REQUIRES A VERY RELIABLE KNOT",
 "I WANTED TO CUT MY FOOTPRINT|NOW IT'S PERFECTLY PRESERVED",
 "I'M TOLD IT'S A NATURAL CYCLE|WHAT A FUCKING RELIEF",
 "I CUT BACK TO ONE HOT DOG A WEEK|WE NEVER DISCUSSED LENGTH",
 "I TAKE THE KIDS ON SCENIC DRIVES|WHILE WE STILL HAVE SCENERY",
 "I LEFT THE SEAT BELT SIGN ON|THIS IS MY FIRST EXTINCTION",
 "I AIMED FOR REPLACEMENT LEVEL|I GOT A STARTING FIVE",
 "I MADE A SUSTAINABLE DINNER|I CAN'T KEEP THIS UP",
 "I USED TO PREDICT THE WEATHER|NOW I TAKE REQUESTS",
 "I MOVED INTO A SMALLER HOME|THE LIGHT GOES OFF WHEN I GET IN",
 "I GOT MY KIDS A WATERFRONT HOME|ALL I HAD TO DO WAS WAIT",
 "I CUT RED MEAT OUT OF MY DIET|I'M WEARING IT INSTEAD",
 "I CAN FEEL THE WATER GETTING HOT|I STILL WANT HEATED SEATS",
 "I NO LONGER FLY IN A V|I FLY IN 1A",
 "I DON'T LOSE SLEEP OVER THE PLANET|I JUST COUNT MY KIDS",
 "I ORDERED ORGANIC|THE PROTEIN IS STILL MOVING",
 "I HAVEN'T SEEN DAYLIGHT IN YEARS|I'VE BEEN PUT IN CHARGE OF THE SUN",
 "I USED TO SKI OUT MY FRONT DOOR|NOW I FLY TO A MALL IN DUBAI",
 "I BOUGHT A PERSONAL FAN|THAT'S MY WHOLE ADAPTATION PLAN",
 "I WANTED A SEAT AT THE TABLE|I SHOULD HAVE BEEN MORE SPECIFIC",
 "I QUIT MY JOB AT THE COAL MINE|THE COMMUTE WAS WORSE",
 "I THOUGHT ETERNITY WAS LONG|THEN I CHECKED A BAG",
 "I COUNT HEADS FOR TAX CREDITS|AND BODIES FOR MY FOOTPRINT",
 "THEY TOLD ME TO EAT MORE GREENS|THAT'S MY FUCKING COUSIN",
 "I LEARNED TO CONTROL THE WEATHER|IT WAS EASIER THAN FLYING LESS",
 "I INSTALLED A SELF-FILLING HOT TUB|IT'S ME",
 "I VISITED EARTH FROM HELL|I MISS THE DRY HEAT",
 "I DON'T HAVE A HOUSE OR A CAR|I'M MAKING UP FOR IT WITH DINNER",
 "I BOUGHT THIS TRUCK FOR PILLAGING|TODAY I'M RAIDING TRADER JOE'S",
 "I SWORE OFF PLANES THIS YEAR|I FOUND A LOOPHOLE AT 30000 FEET",
 "I SAID I'D FIX IT IN MY LIFETIME|THEN I FOUND A LOOPHOLE",
 "I GAVE UP RED MEAT IN 1482|I STILL BRING IT UP AT DINNER",
 "I COULD SET THE AC TO 75|OR REWIRE THE FUCKING SKY",
 "I ASKED FOR EXTRA ICE|THEY BROUGHT ME THE LAST OF IT",
 "I'M A CLIMATE INFLUENCER|ALL MY FANS RUN ON COAL",
 "I'M VEGAN 29 DAYS A MONTH|THEN THE DAMN FULL MOON HITS",
 "I LIVE IN A CARBON SINK|I DRIVE A CARBON FAUCET",
 "I FLEW COACH TO CUT MY FOOTPRINT|THE SARCOPHAGUS FLEW FIRST",
 "RAISING TWINS ON A DYING PLANET|I'M THE ONE WHO LOOKS DEAD",
 "I QUIT PLASTIC STRAWS|THEY'RE STILL IN MY DIET",
 "I APPROVED MY OWN CLIMATE PLAN|EIGHT HANDS IN FAVOR",
 "I BOOKED AN ICE HOTEL|BY CHECKOUT IT WAS A CRUISE",
 "I INVESTED IN HOT TUBS|THE OCEAN UNDERCUT ME",
 "I NEVER EAT SEAFOOD|I KNOW TOO MANY PEOPLE",
 "I FINANCED THIS TRUCK FOR 7 YEARS|THE COAST HAD 6",
 "I FLY OVER MY NATURAL HABITAT|TO GET TO A NICER ONE",
 "I WANTED A KID TO SAVE THE REEF|I HAD 600 JUST TO BE SAFE",
 "I STARTED EATING LOCAL|THE LOCALS CALLED IT HABITAT LOSS",
 "I ASKED WHO RUNS EARTH'S CLIMATE|NOBODY ANSWERED. SO I DO NOW",
 "I SET THE THERMOSTAT TO 72|THAT WAS KELVIN",
 "I BROUGHT UNPOPPED CORN|EARTH DID THE REST",
 "I TOOK MY BURGER TO ZERO G|CLOSEST I'VE COME TO NET ZERO",
 "I'VE HAD THE MOON FOR TEN MINUTES|IT ALREADY NEEDS ONE MORE LANE",
 "I FLEW TO SPACE TO FIND MYSELF|TURNS OUT I'M THE PROBLEM",
 "I PROMISED EACH KID THE WORLD|SHIT. NOW I NEED SIX WORLDS",
 "MY LETTUCE GETS A CUP OF WATER|MY DATA CENTER GETS THE RIVER",
 "I SET THE PERFECT TEMPERATURE|EVERYONE AGREES. BY LAW.",
 "I BOOKED A POLAR PLUNGE|IT'S A HOT SPRING NOW",
 "I PLAYED A CLIMATE DENIER|THE SWEAT WASN'T ACTING",
 "I WENT TO HELL FOR EATING BEEF|THEY DO A GREAT RIBEYE",
 "I MASTERED THE ART OF STILLNESS|ON A SIX-LANE HIGHWAY",
 "I WAS BORN WITH WINGS|I STILL PAY TO BOARD EARLY",
 "I STARTED A WILDLIFE SANCTUARY|THE TAX FORM CALLS THEM DEPENDENTS",
 "I ORDERED MY TOFU EXTRA FIRM|I WAS THE ONE WHO FOLDED",
 "I PAID $%C TO SAVE FUJI'S SNOW|MY SELFIES WERE GETTING DEPRESSING",
 "I KEPT A LITTLE PIECE OF WINTER|I HAVE TO SHAKE IT NOW",
 "I WENT FOR A CARBON-FREE RUN|MY SHOES ARE CARBON NOW",
 "I CAN BENCH 300 POUNDS|CAN'T CUT ONE OUNCE OF BEEF",
 "I DOWNSIZED FOR THE PLANET|MY EGO'S IN THE SUPPORT TRUCK",
 "I WENT FULLY REMOTE|MY OFFICE STILL BURNS JET FUEL",
 "I GOT MY DUCKS IN A ROW|NOW THEY ALL NEED A RIDE TO SOCCER",
 "I SKIPPED ONE BURGER|PLEASE RISE FOR MY NATIONAL ANTHEM",
 "I DID MY OWN CLIMATE RESEARCH|THE PLUNGER IS PEER REVIEWED",
 "I GOT MY FIRST CLEAN SHEET|IT'S THREE FEET DEEP",
 "I WATCHED THE MOUNTAIN ERUPT|AND ASKED IF I GET A FREE DROP",
 "I TOLD THEM I ONLY EAT LOCAL|THIS GUY WAS IN THE SAME BAG",
 "I BOUGHT A CAR THAT DOES 180|THE SNAIL JUST HONKED AT ME",
 "I FLY PRIVATE FOR THE LEGROOM|LOOK AT MY FUCKING LEGS",
 "MY KIDS HAVE TINY FOOTPRINTS|EIGHT APIECE",
 "I WENT VEGAN TO AVOID THE GUILT|THE CARROT WOULD LIKE A WORD",
 "I'M A NOCTURNAL GEOENGINEER|GUESS WHY I WANT THE SUN DIMMED",
 "I CAN'T FEEL MY FACE|BUT MY SWEATER BUSINESS IS BOOMING",
 "I MADE A FIVE-YEAR CLIMATE PLAN|I HAVE ABOUT FOUR MINUTES",
 "I CARE DEEPLY ABOUT THE FOREST|IT GIVES MY STEAK THAT SMOKY TASTE"
];
const STYLE = ["scene roast","fake virtue","corporate spin","dark deadpan","obnoxious brag","Change my mind","Nobody / Me","POV","Starter pack","Hard pass / Hell yes","Distracted boyfriend","Two buttons","Is this a…?","Expectation / Reality","Galaxy brain","Surprised face","This is fine"];
function validMix(m){return Array.isArray(m)&&m.length===5&&m.every((v,i)=>(i===1?Number.isFinite(v)&&Math.abs(1000*v-Math.round(1000*v))<1e-7:Number.isInteger(v))&&v>=0&&v<=LIMITS[i])}
function footprint([f,m,d,k]){
  const food=.365*[2.47,4.16,4.74,5.37,7.04,10.24][d];
  const parts=[f*.604,m*.4,food,k*.4*food];
  return {parts,total:parts.reduce((x,y)=>x+y,0)};
}
function rng(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let n=Math.imul(seed^seed>>>15,1|seed);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}}
// Smooth small samples, reward public posts and subsequent play separately.
// Each style learns across illustrations; each illustration learns across styles.
function taste(rows){
  const classes=Array.from({length:ART.length+STYLE.length},()=>({n:0,w:0}));
  for(const r of rows||[]){
    const votes=4*r.verified+.25*Math.max(0,r.reported-r.verified)+Math.min(3*r.drafts,.45*r.visits+.8*r.remixes);
    for(const idx of [r.art,ART.length+r.style]){if(!classes[idx])continue;classes[idx].n+=r.shows;classes[idx].w+=votes}
  }
  return classes.map(({n,w})=>Math.min(4,Math.max(.32,(3+w)/(20+Math.max(n,w/7))/.15)));
}
function chances(mix){
  const [f,m,d,k,c]=mix,t=footprint(mix).total;
  return [1+f*.2,d>=3?(d-2)*1.3:0,m?1+m/6:0,f?1+f/4:0,k?1+k/2:0,(d<=2||t<6)?3:0,c?1+Math.min(c,15)/4:0,c>=t?5:0];
}
function draw(mix,focus,seed,rows,prior=-1){
  const rand=rng(seed),weights=taste(rows),chance=chances(mix);
  const boost=[[3,0],[2],[1,5],[4],[6,7]][focus]||[];
  function choose(base,offset){
    const explore=rand()<.22;
    const p=base.map((w,i)=>w*(explore?1:weights[offset+i]));
    let v=rand()*p.reduce((a,b)=>a+b,0);return Math.max(0,p.findIndex(w=>(v-=w)<0));
  }
  const art=choose(BASE.map((b,i)=>chance[b]*(boost.includes(b)?11:1)*(i===prior?.06:1)),0);
  return {mix,art,style:choose([3.5,1,1,1,1,...Array(STYLE.length-5).fill(.38)],ART.length),seed};
}
// Each row is set-up | punchline. Curly alternatives provide a second layer of variation.
function roast(card,attempt=0){
  const {seed,art:scene,style,mix}=card,art=BASE[scene],[f,m,d,k,c]=mix;
  const random=rng(seed+Math.imul(attempt,90149)),pick=a=>a[Math.floor(random()*a.length)];
  const flights=f+' ROUND TRIP'+(f===1?'':'S'),kids=k+(k===1?' KID':' KIDS'),mi=Math.round(m*1000).toLocaleString('en-US')+' MILES',cred=c+' COOLING CREDIT'+(c===1?'':'S');
  const tons=footprint(mix).total.toFixed(1);
  if(card.flight){
    const {score,survived}=card.flight;
    const evidence=pick([tons+' TONS',mi,flights,DIET[d].toUpperCase(),kids]);
    const verdict=pick(survived?["I OUTRAN MY FOOTPRINT","I SURVIVED THE CLIMATE CRISIS","I SAVED MY OWN ASS","I BEAT GLOBAL WARMING","I FLEW FOR THIRTY SECONDS"]:["I CRASHED A BALLOON","I RAN INTO MY OWN LIFESTYLE","I DIED DOING WHAT I LOVE","MY CLIMATE PLAN JUST EXPLODED","I FAILED THE VIBE CHECK"]);
    const punch=pick(survived?["THE GLACIER DIDN'T","MY CO2 IS STILL UP THERE","SOMEBODY TELL THE NOBEL COMMITTEE","NOBODY CHECK ON THE OCEAN","AND ALL I GOT WAS THIS DAMN MEME"]:["AT LEAST I LANDED LOCALLY","THEY'RE CALLING IT DEGROWTH","I BLAME THE PREVIOUS GENERATION","PUT THAT ON MY ESG REPORT","I FINALLY STOPPED FLYING"]);
    return {...card,top:attempt<3?score+' PTS. '+verdict:score+' POINTS. '+evidence+'.',bottom:attempt<3?punch:verdict};
  }
  if(style>=5)return familiar(card,attempt,pick,scene,art,flights,mi,kids,cred,tons);
  if(!attempt&&scene>=8&&style===0){const [top,bottom]=EXTRA[scene-8].replace('%C',c).split('|');return {...card,top,bottom}}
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

// Recognizable text structures with original dialogue. No borrowed pictures.
// A scene supplies a hand-written punchline. Other formats draw on the player's actual choices.
function familiar(card,attempt,pick,scene,art,flights,mi,kids,cred,tons){
 const [f,m,d,k,c]=card.mix;
 const topic=[tons+' TONS A YEAR',DIET[d].toUpperCase()+' DIET',mi+' A YEAR',flights,kids,DIET[d].toUpperCase()+' DIET','$'+c+' TO DIM THE SUN',cred][art];
 const ballot=[
 ["THE OCEAN IS A LANDLORD","FLOODS ARE FREE POOLS","NEVADA IS A BEACH TOWN"],
 ["A COW IS A SALAD IN ESCROW","STEAK IS AGED GRASS","BEEF IS A SECONDHAND VEGETABLE"],
 ["GAS IS VINTAGE FERN JUICE","MY SUV IS A WALK-IN PURSE","BIKE LANES ARE LOADING ZONES"],
 ["A RED-EYE IS PUBLIC TRANSIT","JET FUEL IS A BUSINESS EXPENSE","ECONOMY IS A FLYING CARPOOL"],
 ["KIDS ARE A PYRAMID SCHEME","I BREED CLIMATE ACTIVISTS","MY KIDS ARE A DIY PENSION"],
 ["SMUGNESS IS A RENEWABLE","KALE IS A PERSONALITY","TOFU IS MY SUPPORT ANIMAL"],
 ["THE SUN NEEDS A SAFE WORD","THE SKY IS A FIXER-UPPER","THE SUN SHOULD HAVE A DIMMER"],
 ["WINTER SHOULD BE ON DEMAND","ICE IS A SUBSCRIPTION SERVICE","GLACIERS NEED A UNION"]
 ][art];
 const action=[
 ["CUT EMISSIONS","BUY THE NEXT BEACH INLAND","THE TIDE HAS MY ADDRESS"],
 ["EAT A BEAN","EAT THE BEAN'S NATURAL PREDATOR","THE COW HAD A GAS PROBLEM"],
 ["WALK TWO BLOCKS","DRIVE TO A TREADMILL","THERE'S TRAFFIC AND IT'S ME"],
 ["GET ON A TRAIN","FLY TO A MINDFULNESS RETREAT","THE SKY HAS A HANGOVER"],
 ["FIX THE PLANET","MAKE SOMEONE WHO HAS TO","THEY WANT A FUTURE AND A PONY"],
 ["EAT IN PEACE","READ MY DIET ALOUD AT DINNER","NOBODY ASKED WHAT I EAT"],
 ["TURN DOWN THE AC","INSTALL A DIMMER ON THE SUN","THE SKY HAS NO UNDO BUTTON"],
 ["SAVE THE GLACIER","PUT WINTER ON MY CREDIT CARD","THE ICE CUBE HAS A PUBLICIST"]
 ][art];
 // Additional paired setups keep the format recognizable on repeated deals.
 const alt=[
   ['CALL MY SENATOR','BUY A SNORKEL FOR MY DOG','MY ZIP CODE IS A REEF'],
   ['ORDER THE SALAD','SAY THE COW ATE ONE FOR ME','MY BURGER NEEDS A PASTURE'],
   ['BUY A BIKE','TOW IT TO A BIKE PATH','MY TANK COSTS MORE THAN MY RENT'],
   ['MAKE A VIDEO CALL','FLY TO A MEETING ABOUT ZOOM','MY MILES EXPIRE BEFORE THE CO2'],
   ['LEAVE A LEGACY','LEAVE THE BILL TO MY KIDS','THEY ALL WANT THEIR OWN PLANET'],
   ['SKIP THE BEEF','HAVE BEEF WITH EVERYONE','MY DIET BECAME MY WHOLE BIO'],
   ['CHANGE A LIGHTBULB','CHANGE THE BIG ONE OUTSIDE','THE SUN FILES A GRIEVANCE'],
   ['BUY A FREEZER','PUT THE SKY ON AUTOPAY','WINTER HAS IN-APP PURCHASES']
 ][art];
 const [sane,chaos,consequence]=pick([action,alt]);
 const numerical=[tons+' TONS IS A LIGHT SNACK','STEAK IS A FORM OF RECYCLING',mi+' IS A SHORT WALK',f+(f===1?' FLIGHT IS':' FLIGHTS ARE')+' A STAYCATION',kids+(k===1?' IS':' ARE')+' A CLIMATE POLICY',DIET[d].toUpperCase()+' IS A RELIGION','THE SUN OWES ME $'+c,'WINTER IS WORTH $'+c][art];
 const claim=pick([...ballot,numerical]);
 const who=pick(['MY EX','MY HOA','MY MOM','MY BOSS','MY DAD','MY PR TEAM','MY DATE','MY SHRINK','THE IRS','MY LAWYER','MY BANK','MY DOG','MY LANDLORD','THE UN']);
 const extra=scene>=8?EXTRA[scene-8].replace('%C',c).split('|'):[topic,consequence];
 const [setup,punch]=extra;
 const wild=attempt>1;
 const sticker=pick(['A TOTE BAG','A PODCAST','A TAX DODGE','A MELTDOWN','A LAWSUIT','A RING LIGHT','A BUNKER','A GOD COMPLEX','AN NDA','A PAPER STRAW','A PRESS RELEASE']);
 const pair=[
   [claim,wild?'CHANGE MY MIND, '+who:'CHANGE MY MIND'],
   [wild?'NOBODY. ESPECIALLY '+who+'.':pick(['NOBODY.','ABSOLUTELY NOBODY.','NOT ONE SOUL.']),'ME AT '+pick(['2 AM','BRUNCH','COP','WORK','DINNER','THERAPY','CUSTOMS'])+': '+claim],
   [wild?'POV: '+who+' SEES '+topic:'POV: '+setup,wild?pick([chaos,consequence,claim]):punch],
   [topic+' STARTER PACK',pick([sticker+' AND '+who,who+', '+sticker+' AND DENIAL',sticker+' AND ZERO CONSEQUENCES'])],
   [(wild?who+': ':'HARD PASS: ')+sane,'HELL YES: '+chaos],
   [(wild?who+': ':'MY DATE: ')+sane,'ME EYEING: '+chaos],
   [(wild?who+' / 1: ':'BUTTON 1: ')+sane,'BUTTON 2: '+chaos],
   [wild?who+' SEES '+topic:topic,'IS THIS '+pick(['NET ZERO','A CARBON SINK','A TAX WRITE-OFF','A GREEN JOB','CLEAN TECH','CLIMATE LEADERSHIP','A CIRCULAR ECONOMY','AN OFFSET','MINIMALISM','A HATE CRIME','DEGROWTH','A LIFESTYLE BRAND'])+'?'],
   [(wild?who+' EXPECTS: ':'EXPECTATION: ')+sane,'REALITY: '+chaos],
   [(wild?who+': ':'SMALL BRAIN: ')+sane,'GALAXY BRAIN: '+(wild?pick([claim,chaos]):chaos)],
   [wild?who+' LIKES '+topic:topic,'SHOCKED WHEN '+consequence],
   [wild?who+': '+consequence:consequence,pick(['THIS IS FINE','THIS IS FINE. I BROUGHT '+sticker,'THIS IS FINE. ASK '+who,'THIS IS FINE. I HAVE '+sticker])]
 ][card.style-5];
 return {...card,top:pair[0],bottom:pair[1]};
}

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

// Shared, dependency-free browser and Worker renderer.
// gen-og.cjs prepares the original 232-color scene, 8 overlay colors,
// 16 caption grays and a 256-entry shadow map. Every request gets a fresh copy.
const bcCardFiles = new Map();
async function bcCardFile(env, origin, basename) {
  const url = origin + '/og/' + basename + '.bin';
  const read = async () => {
    const req = new Request(url);
    const res = env ? await env.ASSETS.fetch(req) : await fetch(req);
    if (!res.ok) throw new Error('Missing card asset ' + basename);
    return new Uint8Array(await res.arrayBuffer());
  };
  if (env) return read();
  // Browsers keep the last 12 files hot. A long session never pins all 114
  // half-megabyte scenes. Eviction does not interrupt a render in progress.
  let file = bcCardFiles.get(url);
  if (file) bcCardFiles.delete(url);
  else file = read().catch(err => {
    if (bcCardFiles.get(url)===file) bcCardFiles.delete(url);
    throw err;
  });
  bcCardFiles.set(url,file);
  if(bcCardFiles.size>12) bcCardFiles.delete(bcCardFiles.keys().next().value);
  return file;
}

function bcCaption(indices, shadow, font, text, row) {
  const glyphs = [];
  for (let code=32, pos=0; code<=126; code++) {
    if (code>=97 && code<=122) continue;
    const advance = font[pos++]/3, width = font[pos++];
    glyphs[code] = {advance, width, pos};
    pos += width*88;
    if (pos > font.length) throw new Error('Invalid card font');
  }
  const line = text.toUpperCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"')
    .replace(/[—–−]/g,'-').replace(/…/g,'...').replace(/₂/g,'2').replace(/×/g,'X')
    .replace(/[^ -~]/g,'?').slice(0,80);
  const chars = Array.from(line, ch => glyphs[ch.charCodeAt(0)]);
  const span = chars.reduce((n,g)=>n+g.advance,0);
  const scale = Math.min(1,728/span);
  const mask = new Uint8Array(744*88);
  let start = (744-span*scale)/2;
  // Resample horizontally so long lines fit while retaining the cap height.
  for (const glyph of chars) {
    const left = start - 6*scale;
    const end = left + (glyph.width-1)*scale;
    for (let x=Math.ceil(left); x<end; x++) {
      const u=(x-left)/scale, col=Math.floor(u), f=u-col;
      for(let y=0, p=glyph.pos+col, k=x; y<88; y++,p+=glyph.width,k+=744) {
        const v = font[p] + (font[p+1]-font[p])*f;
        if(v>mask[k]) mask[k]=v;
      }
    }
    start += glyph.advance*scale;
  }
  for(let y=0, k=0; y<88; y++) {
    for(let x=0, p=(row+y)*1024+140; x<744; x++,p++,k++) {
      const v=mask[k];
      if (v>=124) indices[p]=240+Math.max(0,Math.round((v-128)*15/127));
      else if (v>24) indices[p]=shadow[indices[p]];
    }
  }
}

async function renderCard(env, origin, card) {
  if (!Number.isInteger(card.art) || card.art<0 || card.art>=114) throw new RangeError('Invalid artwork');
  const [raw,font] = await Promise.all([
    bcCardFile(env,origin,card.art), bcCardFile(env,origin,'anton')
  ]);
  if (raw.length!==525312) throw new Error('Invalid card data');
  const palette = raw.slice(0,768), shadow=raw.subarray(768,1024), indices=raw.slice(1024);
  if (typeof paintEdition==='function') paintEdition(indices,palette,1024,512,card);
  bcCaption(indices,shadow,font,card.top,0);
  bcCaption(indices,shadow,font,card.bottom,424);
  return {indices,palette,width:1024,height:512};
}

const bcPngCRC = Uint32Array.from({length:256},(_,i)=>{
  for (let j=0;j<8;j++) i=(i>>>1)^((i&1)?0xedb88320:0);
  return i;
});

// Use DEFLATE stored blocks for predictable edge CPU even on noisy artwork.
// 512 rows × 1025 bytes, split into 16 blocks of 32 rows. Under 515 KiB total.
function bcEncodePNG({indices,palette}) {
  const size=1025*512+16*5+6;
  const bytes=new Uint8Array(8+4*12+13+768+size);
  const view = new DataView(bytes.buffer);
  bytes.set([137,80,78,71,13,10,26,10]);
  let pos=8, start;
  function begin(type,len) {
    view.setUint32(pos,len);
    start=pos+4;
    for(let i=0;i<4;i++) bytes[pos+4+i]=type.charCodeAt(i);
    pos+=8;
  }
  function finish() {
    let crc=-1;
    for(let i=start;i<pos;i++) crc=(crc>>>8)^bcPngCRC[(crc^bytes[i])&255];
    view.setUint32(pos,~crc);
    pos+=4;
  }
  begin('IHDR',13);
  bytes.set([0,0,4,0,0,0,2,0,8,3,0,0,0],pos);
  pos+=13;
  finish();
  begin('PLTE',768);
  bytes.set(palette,pos);
  pos+=768;
  finish();
  begin('IDAT',size);
  bytes.set([120,1],pos);
  pos+=2;
  let a=1,b=0;
  for(let y=0;y<512;y++) {
    if(y%32===0) {
      bytes[pos++]=y===480?1:0;
      view.setUint16(pos,1025*32,true);
      view.setUint16(pos+2,~(1025*32),true);
      pos+=4;
    }
    pos++; // Filter none (zero).
    b+=a;
    for(let i=y*1024,end=i+1024;i<end;i++) {
      const value=indices[i];
      bytes[pos++]=value;
      a+=value;
      b+=a;
    }
    a%=65521;
    b%=65521;
  }
  view.setUint16(pos,b);
  view.setUint16(pos+2,a);
  pos+=4;
  finish();
  begin('IEND',0);
  finish();
  return bytes;
}

async function socialPNG(env, origin, card) {
  const pixels = await renderCard(env,origin,card);
  return new Response(bcEncodePNG(pixels), {headers:{
    'Content-Type':'image/png', 'Cache-Control':'public, max-age=86400',
    'X-Content-Type-Options':'nosniff'
  }});
}

// Prepended to the Pages worker. All identities are random browser/link IDs.
const bcReady = new WeakSet();
const BCCOUNT = 114, BCSTYLES = 17;
async function metrics(request, env, ctx) {
  const url = new URL(request.url), db = env.DB;
  const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const fail = (status, error) => json({ ok: false, error }, status);
  const stats = url.pathname === "/api/stats", taste = url.pathname === "/api/taste";
  const register = url.pathname === "/api/register";
  if (!stats && !taste && !register && url.pathname !== "/api/event") return fail(404, "Unknown endpoint");
  if (request.method !== (stats || taste ? "GET" : "POST")) return fail(405, "Method not allowed");
  if (!db) return fail(503, "Metrics storage unavailable");
  const validID = id => typeof id === "string" && /^[a-f0-9]{12}$/.test(id);
  let id = url.searchParams.get("id"), event, player, post, art, style;
  if (stats && id !== null && !validID(id)) return fail(400, "Invalid link");
  if (!stats && !taste) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail(403, "Invalid origin");
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return fail(415, "Send JSON");
    if (+request.headers.get("Content-Length") > 2048) return fail(413, "Event too large");
    try {
      const text = await request.text();
      if (text.length > 2048) return fail(413, "Event too large");
      ({ event, player, id, post, art, style } = JSON.parse(text));
    } catch { return fail(400, "Malformed event"); }
    if (register) event = "play";
    if (!["play","show","draft","copy","visit","remix","said","claim"].includes(event) ||
        typeof player !== "string" || !/^[a-f0-9]{16}$/.test(player)) return fail(400, "Invalid event or player");
    if (event !== "play" && event !== "show" && !validID(id)) return fail(400, "Invalid link");
    if (event === "show" || (["draft","copy"].includes(event) && (art !== undefined || style !== undefined))) {
      if (!Number.isInteger(art) || art < 0 || art >= BCCOUNT || !Number.isInteger(style) || style < 0 || style >= BCSTYLES)
        return fail(400, "Invalid art or style");
    }
  }
  const sql = (query, ...args) => args.length ? db.prepare(query).bind(...args) : db.prepare(query);
  try {
    if (!bcReady.has(db)) {
      const schema = await db.batch([
        sql("CREATE TABLE IF NOT EXISTS bc_players (edition INTEGER PRIMARY KEY, player TEXT UNIQUE NOT NULL)"),
        sql("CREATE TABLE IF NOT EXISTS bc_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, draft INTEGER DEFAULT 0, copy INTEGER DEFAULT 0, reported INTEGER DEFAULT 0, post_id TEXT UNIQUE, art INTEGER, style INTEGER)"),
        sql("CREATE TABLE IF NOT EXISTS bc_visits (id TEXT NOT NULL, visitor TEXT NOT NULL, remix INTEGER NOT NULL, PRIMARY KEY (id, visitor))"),
        sql("CREATE TABLE IF NOT EXISTS bc_shown (art INTEGER, style INTEGER, shows INTEGER NOT NULL, PRIMARY KEY (art, style))"),
        sql("PRAGMA table_info(bc_shares)")
      ]);
      // A previous worker may have collected shares before variant tracking.
      const missing = ["art","style"].filter(name => !schema[4].results.some(column => column.name === name));
      if (missing.length) await db.batch(missing.map(name => sql("ALTER TABLE bc_shares ADD COLUMN " + name + " INTEGER")));
      bcReady.add(db);
    }
    if (taste) {
      // Aggregate links separately from visits so popular links still count as one draft.
      const groups = await db.batch([
        sql("SELECT art, style, shows FROM bc_shown"),
        sql("SELECT art, style, sum(draft) AS drafts, count(post_id) AS verified, sum(reported) AS reported " +
          "FROM bc_shares WHERE art IS NOT NULL GROUP BY art, style"),
        sql("SELECT art, style, count(*) AS visits, sum(remix) AS remixes " +
          "FROM bc_visits JOIN bc_shares USING (id) WHERE art IS NOT NULL GROUP BY art, style")
      ]);
      // Persisted IDs stay unchanged. Materialize only observed pairs in art-major order.
      const pairs = [];
      for (const group of groups) for (const row of group.results) {
        const key = row.art*BCSTYLES + row.style;
        pairs[key] ??= { art: row.art, style: row.style, shows: 0, drafts: 0, verified: 0, reported: 0, visits: 0, remixes: 0 };
        Object.assign(pairs[key], row);
      }
      const rows = pairs.filter(r => r.shows || r.drafts || r.verified || r.reported || r.visits || r.remixes);
      return json({ ok: true, rows });
    }
    if (stats) {
      // Keep global denominators when inspecting one link. Never return visitor or post IDs.
      const list = "SELECT s.id, art, style, draft, copy, reported, post_id IS NOT NULL AS verified, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id) AS visitors, " +
        "(SELECT count(*) FROM bc_visits WHERE id=s.id AND remix=1) AS remixes FROM bc_shares s ";
      const [posts, attention, details] = await db.batch([
        sql("SELECT (SELECT count(*) FROM bc_players) AS players, " +
          "count(DISTINCT owner) FILTER (WHERE draft=1) AS draftPlayers, count(*) FILTER (WHERE draft=1) AS draftLinks, " +
          "count(*) FILTER (WHERE copy=1) AS copyLinks, count(DISTINCT owner) FILTER (WHERE reported=1) AS reportedPlayers, " +
          "count(*) FILTER (WHERE reported=1) AS reportedLinks, count(DISTINCT owner) FILTER (WHERE post_id IS NOT NULL) AS verifiedPlayers, " +
          "count(post_id) AS verifiedPosts FROM bc_shares"),
        sql("SELECT count(DISTINCT visitor) AS visitors, count(*) AS visits, count(*) FILTER (WHERE remix=1) AS remixes, " +
          "count(post_id) AS verifiedVisits, count(post_id) FILTER (WHERE remix=1) AS verifiedRemixes " +
          "FROM bc_visits JOIN bc_shares USING (id)"),
        id ? sql(list + "WHERE s.id=?", id) : sql(list + "ORDER BY s.rowid DESC LIMIT 100")
      ]);
      const sums = posts.results[0];
      const shares = details.results.map(row => ({ ...row, draft: !!row.draft, copy: !!row.copy,
        reported: !!row.reported, verified: !!row.verified }));
      return json({ ok: true, ...sums, ...attention.results[0],
        verifiedShareRate: sums.players ? sums.verifiedPlayers / sums.players : 0, shares });
    }

    const play = () => sql("INSERT OR IGNORE INTO bc_players (player) VALUES (?)", player);
    if (register) {
      // rowid aliases the integer primary key, and also works with the original player-only table.
      const [,result] = await db.batch([play(), sql("SELECT rowid AS edition FROM bc_players WHERE player=?", player)]);
      return json({ ok: true, edition: result.results[0].edition });
    } else if (event === "play") {
      await play().run();
    } else if (event === "show") {
      await sql("INSERT INTO bc_shown (art,style,shows) VALUES (?,?,1) ON CONFLICT(art,style) DO UPDATE SET shows=shows+1", art, style).run();
    } else if (event === "draft" || event === "copy") {
      const [write] = await db.batch([
        sql("INSERT INTO bc_shares (id,owner,art,style," + event + ") VALUES (?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET " +
          event + "=1, art=coalesce(art,excluded.art), style=coalesce(style,excluded.style) WHERE owner=excluded.owner",
          id, player, art ?? null, style ?? null),
        sql("INSERT OR IGNORE INTO bc_players (player) SELECT owner FROM bc_shares WHERE id=? AND owner=?", id, player)
      ]);
      if (!write.meta.changes) return fail(409, "Link in use");
    } else if (event === "visit" || event === "remix") {
      // A remix implies a visit, even when those events arrive out of order.
      const writes = [sql("INSERT INTO bc_visits (id,visitor,remix) SELECT id,?,? FROM bc_shares WHERE id=? AND owner<>? " +
        "ON CONFLICT(id,visitor) DO UPDATE SET remix=1 WHERE excluded.remix=1 AND remix=0", player, +(event === "remix"), id, player)];
      if (event === "remix") writes.push(play());
      await db.batch(writes);
    } else if (event === "said") {
      const write = await sql("UPDATE bc_shares SET reported=1 WHERE id=? AND owner=? AND draft=1", id, player).run();
      if (!write.meta.changes) return fail(403, "Draft not found");
    } else {
      const match = typeof post === "string" && /^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{0,19})\/?(?:[?#]\S*)?$/i.exec(post.trim());
      if (!match) return fail(400, "Paste a public X post link");
      const [,user,number] = match;
      const share = await sql("SELECT post_id FROM bc_shares WHERE id=? AND owner=? AND draft=1", id, player).first();
      if (!share) return fail(403, "Draft not found");
      if (share.post_id === number) return json({ ok: true, verified: true });
      if (share.post_id) return fail(409, "Draft already verified");
      // Only query X. Never load a submitted URL, execute markup or store a handle.
      const endpoint = new URL("https://publish.x.com/oembed");
      endpoint.search = new URLSearchParams({ url: "https://x.com/" + user + "/status/" + number,
        hide_thread: "true", omit_script: "true", dnt: "true" });
      let html;
      try {
        const response = await fetch(endpoint, { redirect: "error", signal: AbortSignal.timeout(6000) });
        if (response.status === 404) return fail(422, "Post is not publicly accessible");
        if (!response.ok) return fail(503, "X verification unavailable");
        html = (await response.json()).html;
      } catch { return fail(503, "X verification unavailable"); }
      const body = typeof html === "string" && html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      const text = body && body.replace(/<[^>]*>/g, "").replace(/&#(?:35|x23);/gi, "#");
      if (!text || !new RegExp("(?:^|[^a-z0-9_])#bc" + id + "(?![a-z0-9_])|/s/" + id + "/[a-z0-9_-]+", "i").test(text))
        return fail(422, "Could not find this meme’s tag in the public post");
      const write = await sql("UPDATE OR IGNORE bc_shares SET post_id=? WHERE id=? AND owner=? AND (post_id IS NULL OR post_id=?)",
        number, id, player, number).run();
      if (!write.meta.changes) return fail(409, "Post or draft already claimed");
      return json({ ok: true, verified: true });
    }
    return json({ ok: true });
  } catch {
    return fail(503, "Metrics storage unavailable");
  }
}

const bcCardsReady=new WeakSet();
const bcJSON=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function ensureDeck(db){
  if(bcCardsReady.has(db))return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS memes (number INTEGER PRIMARY KEY AUTOINCREMENT,code TEXT UNIQUE,caption TEXT UNIQUE NOT NULL,card TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS inference (day TEXT PRIMARY KEY,n INTEGER NOT NULL)')
  ]);
  bcCardsReady.add(db);
}
async function invent(env,config){
  if(!env.AI)return;
  const {mix:[f,m,d,k,c],art,style}=config;
  // The model only sees enumerated choices. No form text or identifiers.
  const ticket=await env.DB.prepare("INSERT INTO inference VALUES(date('now'),1) ON CONFLICT(day) DO UPDATE SET n=n+1 WHERE n<450 RETURNING n").first();
  if(!ticket)return;
  const prompt="Write one two-line meme in English. Roast my own climate hypocrisy. Setup in line 1, an unexpected specific punchline in line 2. No labels or explanation. Return only SETUP|PUNCHLINE, max 32 characters per line. No invented figures, slurs, hashtags or links. Be blunt and funny, not preachy. Style: "+STYLE[style]+". Image: "+ART[art]+". Use one fact from my year: "+f+" round trip flights, "+Math.round(m*1000)+" gas miles, "+DIET[d]+" diet, "+k+" kids, $"+c+" on cooling balloons.";
  const out=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages:[{role:'user',content:prompt}],max_tokens:64,temperature:.74});
  let r=out.response||out.choices?.[0]?.message?.content||'';
  if(typeof r!=='string')return;
  r=r.replace(/^(?:TOP|BOTTOM)(?: TEXT| LINE)?:\s*/gim,'').replace(/[.]{3}|…/g,'..').replace(/[:;]/g,',').trim();
  let lines=String(r).toUpperCase().replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/[“”"*]/g,'').trim().split(/\s*\|\s*|\n+/).map(s=>s.trim());
  if(lines.length!==2||lines.some(s=>!/^[A-Z0-9 ',.!?$%&+()-]{4,39}$/.test(s))||lines[0]===lines[1])return;
  if((lines.join(' ').match(/\$[\d,.]+/g)||[]).some(value=>Number(value.slice(1).replaceAll(',',''))!==c))return;
  if(/\b(THOUSANDS|MILLIONS|PUNCHLINE|SETUP|AS AN AI)\b/.test(lines.join(' ')))return;
  return {...config,top:lines[0],bottom:lines[1],ai:true};
}
async function deal(req,env){
  if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers.get('Content-Type')||'')||(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin))return bcJSON({error:'Invalid request'},400);
  if(+req.headers.get('Content-Length')>1000)return bcJSON({},413);
  const raw=await req.text();if(raw.length>1000)return bcJSON({},413);let v;try{v=JSON.parse(raw)}catch{return bcJSON({},400)}
  if(!v||!validMix(v.mix)||!Number.isInteger(v.art)||!ART[v.art]||!Number.isInteger(v.style)||!STYLE[v.style]||!Number.isInteger(v.seed)||v.seed<0||v.seed>4294967295)return bcJSON({error:'Invalid roll'},400);
  const {mix,seed,style,art}=v, config={mix,seed,style,art};
  if(v.flight!==undefined){
    const score=v.flight?.score,survived=v.flight?.survived;
    if(!Number.isInteger(score)||score<0||score>6000||score%20!==0||typeof survived!=='boolean')return bcJSON({error:'Invalid flight'},400);
    config.flight={score,survived};
  }
  const db=env.DB;
  await ensureDeck(db);
  let ai=null, timer;
  if(v.invent===true&&!config.flight&&!v.lock&&style<5){
    try{ai=await Promise.race([invent(env,config),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5500)})])}
    catch{ai=null}finally{clearTimeout(timer)}
  }
  const code=crypto.randomUUID().replaceAll('-','').slice(0,20);
  const skip=new Set();
  for(let i=0;i<14;i++){
    const r=(i===0&&ai)||roast({...config,style:v.lock||style>=5||i<3?style:(style+i)%5},i);
    if(i===13)r.bottom=r.bottom.slice(0,34).trim()+' #'+code.slice(0,9).toUpperCase();
    const key=(r.top+'|'+r.bottom).replace(/[^A-Z0-9|]/g,'');
    if(skip.has(key))continue;
    skip.add(key);
    const saved=await db.prepare("INSERT OR IGNORE INTO memes (code,caption,card) VALUES(?,?,?) RETURNING number").bind(code,key,JSON.stringify(r)).first();
    if(saved)return bcJSON({...r,number:saved.number,code});
  }
  return bcJSON({error:'Please roll again'},409);
}
async function lookup(env,code){
  if(!env.DB)return null;
  await ensureDeck(env.DB);
  const row=await env.DB.prepare('SELECT number,card FROM memes WHERE code=?').bind(code).first();
  return row?{...JSON.parse(row.card),number:row.number,code}:null;
}
function escapeMeta(s){return s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
async function serve(request,env,ctx){
  const url=new URL(request.url),path=url.pathname;
  if(path==='/api/deal')return deal(request,env);
  if(path.startsWith('/api/'))return metrics(request,env,ctx);
  const shot=path.match(/^\/card\/([0-9a-f]{20})\.png$/);
  const share=path.match(/^\/s\/([0-9a-f]{12})\/([0-9a-f]{20})\/?$/);
  if(!shot&&!share&&path!=='/')return env.ASSETS.fetch(request);
  const card=shot||share?await lookup(env,shot?shot[1]:share[2]):null;
  if((shot||share)&&!card)return new Response('This roast is missing. <a href="/">Make another</a>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
  if(shot)return socialPNG(env,url.origin,card);
  const page=await env.ASSETS.fetch(new Request(url.origin+'/'));
  const title=escapeMeta(card?card.top+' / '+card.bottom:'Be Cooler — Your carbon footprint, roasted');
  const pic=url.origin+(card?'/card/'+card.code+'.png':'/poster.png');
  const meta='<meta property="og:title" content="'+title+'"><meta property="og:image" content="'+pic+'"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="512"><meta name="twitter:image" content="'+pic+'"><meta name="twitter:title" content="'+title+'"><meta name="twitter:image:alt" content="'+title+'"><meta property="og:url" content="'+escapeMeta(url.origin+path)+'">';
  const html=(await page.text()).replace('<!--SOCIAL-->',()=>meta).replace('<!--DEAL-->',()=>'<script id="dealt" type="application/json">'+JSON.stringify(card).replace(/</g,'\\u003c')+'</script>');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(req,env,ctx){try{return await serve(req,env,ctx)}catch{return bcJSON({error:'Service unavailable'},503)}}};
