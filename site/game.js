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
