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
  if(card.life)return lifeRoast(card,attempt);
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

// One path is an ordered list of decisions. Both clients replay the same rules.
const LIFE_FAMILIES=[
 ['bike','truck','scooter'],['vegan','steak','burger'],['zoom','wedding','train'],
 ['dog','twins','baby'],['rave','yacht','cult'],['tree','sky','fan'],['saint','mars','bunker']
];
function habit(name,group,green,change={}){return {name,group,green,change}}
const LIFE_ITEMS={
 freegan:habit('Freeganism',5,true),nuclear:habit('Nuclear startup',0,true),cool:habit('Cooling Credits',6,true),
 vegan:habit('Vegan podcast',5,true,{d:0}),burger:habit('Drive-thru diet',1,false,{d:4}),steak:habit('Steak subscription',1,false,{d:5}),
 bike:habit('Bike commute',5,true),truck:habit('Giant pickup',2,false,{m:12}),scooter:habit('Gas scooter',2,false,{m:3}),
 wedding:habit('Bali wedding',3,false,{f:2}),train:habit('Wedding train',2,true,{m:.5}),zoom:habit('Wedding on Zoom',0,true),
 dog:habit('Rescue dog',0,true),twins:habit('Twins',4,false,{k:2}),baby:habit('One kid',4,false,{k:1}),
 rave:habit('Forest rave',2,true,{m:.5}),yacht:habit('Yacht parties',3,false,{f:5}),cult:habit('Silence cult',3,false,{f:3}),
 tree:habit('Reforestation',5,true),sky:habit('Cooling Credits',6,false,{c:8}),fan:habit('Desk fan',0,true),
 saint:habit('Flight ban',5,true,{cancel:true}),mars:habit('Mars training',3,false,{f:6}),bunker:habit('Luxury bunker',2,false,{m:3})
};
function lifeState({picks,v}){
 // Compare the first decision with a regular meat diet. Mileage is in thousands.
 const mix=[0,0,4,0,0];
 for(const id of picks){
   const a=LIFE_ITEMS[id].change;
   if(a.cancel)mix[0]=0;
   mix[0]+=a.f||0;mix[1]+=a.m||0;mix[2]=a.d??mix[2];mix[3]+=a.k||0;mix[4]+=a.c||0;
   if(v===2||v===3){
     // The retreat changes the scale of the Thermostat Fund.
     if(id==='sky')mix[4]=picks.includes('yacht')?50:picks.includes('cult')?12:8;
     // A pickup opens the farther bunker supply route.
     if(id==='bunker'&&picks.includes('truck'))mix[1]+=3;
   }
 }
 if(v===3&&picks.includes('cool'))mix[4]=creditCount(mix);
 return {mix,tons:Math.round(footprint(mix).total*100)/100};
}
// One Cooling Credit per modeled ton for one year, based on Make Sunsets'
// estimate for CO₂. This game uses CO₂e as a proxy. Simulations are not purchases.
function creditCount(mix){return Math.ceil(footprint(mix).total)}
function creditLabel(count){return count+' Cooling Credit'+(count===1?'':'s')}
function creditURL(mix){
 if(!validMix(mix))throw Error('Invalid footprint');
 const count=creditCount(mix);
 if(!Number.isSafeInteger(count)||count<1)throw Error('Invalid purchase quantity');
 // One-time variant. Open only after an explicit click on the store link.
 return 'https://makesunsets.com/cart/45146081165632:'+count+'?storefront';
}
function yearPrompt(picks){
 if(!picks.length)return {...lifePrompt([]),hint:'Pick your dinner. Live a year. Find out what it takes to offset your warming.'};
 if(picks.length<5)return lifePrompt(picks);
 const {mix,tons}=lifeState({v:3,picks}),[flights,,diet,kids]=mix,has=id=>picks.includes(id);
 const guest=has('twins')?'the twins':has('baby')?'the baby':'the dog';
 const q=(question,hint,...options)=>({question,hint,options:options.map(([id,label,sub])=>({id,label,sub}))});
 if(picks.length===5){
   const mars=['mars','Take '+guest+' to Mars','Six more flights just to get through astronaut camp.'];
   const bunker=['bunker','Build a bunker with a spa',has('truck')?'Drive the pickup 6,000 more miles a year.':'Drive 3,000 more miles a year for supplies.'];
   const stay=['saint',flights?'Cancel every flight':'Swear off flying',flights?'Refund '+flights+' round trips. Give the runway to wind turbines.':'Build a wind farm. Preach from the roof.'];
   if(has('yacht'))return q('Your yacht has a carbon leak.', 'You flew to a boat five times. Even the captain thinks you need an exit strategy.',bunker,stay,mars);
   if(has('cult'))return q('The cult predicted the apocalypse.', 'Your guru broke his vow of silence to sell you a seat off Earth. Do you buy it?',mars,stay);
   return q('The forest filed a noise complaint.', 'Your rave woke up 40,000 trees. Where will you hide from the class action?',bunker,mars);
 }
 if(picks.length===6){
   const due=creditCount(mix);
   const line=has('saint')?'You grounded every plane. You still eat.':has('bunker')?'You buried the house. The exhaust got out.':'You left for Mars. Your exhaust stayed here.';
   return q('Earth sent the bill.',line+' How will you offset the warming from '+tons.toFixed(2)+' t CO₂e this year?',
    ['freegan','Go freegan','Scavenge 1,095 meals '+(diet===5?'behind the steakhouse.':diet===4?'behind the drive-thru.':'from the co-op dumpster.')],
    ['nuclear','Start a nuclear company',has('dog')?'Make the dog CFO. Raise a few billion.':kids===2?'Put the twins in charge of splitting things.':'Your kid starts college. You’re still raising money.'],
    ['cool','Get '+creditLabel(due),'$'+due+' for one year. Keep your weekends.']);
 }
 throw Error('Story complete');
}
function lifePrompt(picks){
 const has=id=>picks.includes(id),last=picks.at(-1);
 const q=(question,hint,...options)=>({question,hint,options:options.map(([id,label,sub])=>({id,label,sub}))});
 if(!picks.length)return q('What’s for dinner?','Pick one. Your world changes with every choice. Seven decisions get you roasted.',
  ['vegan','Go vegan','Start a podcast before the tofu cools.'],
  ['burger','Live at the drive-thru','The cashier knows your blood type.'],
  ['steak','Subscribe to a cow','A steak a day. Free shipping.']);
 if(picks.length===1){
   if(last==='vegan')return q('How do you blow the savings?','Going vegan saved 1.67 tons a year. Your podcast already has a sponsor.',
    ['wedding','Fly to Bali','Upstage your ex at their wedding.'],
    ['truck','Buy a huge pickup','That tofu won’t haul itself.'],
    ['twins','Have twins','Double your audience.'],
    ['bike','Keep the savings','Cycle to work. Tell everyone twice.']);
   if(last==='burger')return q('They won’t serve pedestrians.','The drive-thru gave you a lifetime discount. They insist you arrive on wheels.',
    ['bike','Pedal up to the window','Do the engine noise yourself.'],
    ['truck','Buy a lifted pickup','Look down on the menu. Literally.'],
    ['scooter','Get a gas scooter','The milkshake goes in the helmet.']);
   return q('Who gets the other half?','You bought a whole cow. The freezer is full and the butcher wants his driveway back.',
    ['dog','Adopt the hungriest dog','He signs for the steak deliveries.'],
    ['baby','Make a tiny carnivore','Start a family plan.'],
    ['truck','Buy a pickup','Turn the commute into a meat route.']);
 }
 const diet=has('vegan')?'tofu':has('steak')?'ribeye':'drive-thru fries';
 const heir=has('twins')?'the twins':has('baby')?'the baby':'the dog';
 const ride=has('bike')?'bike':has('truck')?'pickup':'scooter';
 
 const hasFamily=LIFE_FAMILIES[3].some(has),hasTravel=LIFE_FAMILIES[2].some(has);
 // Decisions 2–4 form a braid. Each branch resolves a different problem next.
 if(picks.length===2){
   switch(last){
    case 'wedding':return q('Your hot date wants a family.','You flew to Bali to make your ex jealous. Now your date is browsing school districts.',
     ['twins','Go straight to twins','Buy the family pack of tofu.'],['dog','Adopt a dog together','He gets both your last names.'],['baby','Make one new listener','Launch the parenting podcast.']);
    case 'twins':return q('How do you move the fan club?','Two vegan babies. Four hundred pounds of crap. One daycare across town.',
     ['bike','Get a cargo bike','Install two screaming GPS units.'],['truck','Buy a monster truck','The stroller gets its own lane.']);
    case 'baby':return q('Your ex invited the baby to Bali.','You’re the plus-one. The baby has strong opinions on the airline menu.',
     ['zoom','Stay on Zoom','Mute everything except the chewing.'],['wedding','Fly to the wedding','Request a bassinet and a ribeye.'],['train','Take the reception train','Test the quiet car.']);
    case 'dog':return q('The dog got a job at the butcher’s.','He earns more than you do. How are you getting him to work?',
     ['scooter','Buy a scooter with a sidecar','He insists on driving.'],['bike','Bike him to work','Give his steak its own basket.'],['truck','Get the company pickup','His name goes on the door.']);
    case 'bike':return q('Who rides in the basket?',has('vegan')?'Your vegan podcast needs a cohost who can’t quit.':'The drive-thru offers a family meal. You’ll need a family.',
     ['dog','Adopt a rescue dog','He works for '+diet+'.'],['baby','Have one kid','Install a tiny bike seat.'],['twins','Have twins','Turn the bike into a minivan.']);
    case 'scooter':return q('Your ex is getting married in Bali.','The scooter doesn’t float. Your ex has generously offered to put a laptop on a chair.',
     ['zoom','Accept the chair','Join on Zoom from the drive-thru.'],['wedding','Fly to Bali twice','The rehearsal needs closure too.']);
    case 'truck':return q('You bought a truck for '+diet+'.',has('vegan')?'The bed is empty. Your subscribers demand evidence that you need it.':'The passenger seat has a better healthcare plan than you do. Who gets it?',
     ['twins','Manufacture a carpool','Have twins. Claim the HOV lane.'],['dog','Get a huge dog','His emotional support vehicle.'],['baby','Have one kid','Justify the extended cab.']);
   }
 }
 if(picks.length===3){
   if(!hasTravel){
     const hook=has('twins')?'The invite says no kids. Your '+ride+' seats two of them.':{baby:'Your baby has a passport before it has teeth.',dog:'Your dog ate the invitation. You memorized it first.',bike:'Your dog can’t pedal across the Pacific.',truck:'Your dog wants to expense the trip.',scooter:'The dog’s sidecar won’t fit in the overhead bin.'}[last];
     const remote=['zoom','Crash it on Zoom','Put '+heir+' on the big screen.'];
     const local=['train','Take the train','Drive 500 miles to catch it for the local reception.'];
     const air=['wedding','Fly to Bali twice','Bring a hotter date to both ceremonies.'];
     const offers=has('twins')?[remote,air]:has('dog')?[air,local,remote]:[local,air];
     return q('Your ex is getting married in Bali.',hook,...offers);
   }
   if(!hasFamily){
     return last==='zoom'?q('You forgot to mute yourself.','Everyone heard you say “I could start a better family by Tuesday.” It’s Monday.',
      ['dog','Adopt a dog tonight','He gets your ex’s side of the bed.'],['twins','Commit to twins','Get two little witnesses.']):
      q('Your Bali date wants commitment.','Your scooter was a hit. Your date has drawn up a seating chart.',
       ['baby','Have a baby','Your scooter gets a sidecar.'],['dog','Adopt a dog','Buy him matching goggles.']);
   }
   const hook={dog:'Your dog is too big for the Bali tote bag.',baby:'The baby refuses to ride in a podcast tote bag.',twins:'The twins are too big to share a suitcase.',zoom:'Your baby just ate the Zoom cable. Back to the office.',wedding:'You came home with a baby, jet lag and no car seat.',train:'The conductor banned your baby for life.'}[last];
   return q('How do you get around now?',hook,
    ['bike','Pedal a cargo bike','Leg day. Every day.'],['truck','Get the giant pickup','Seat '+heir+' above the traffic.'],
    ...(has('twins')?[]:[['scooter','Buy a scooter','Put '+heir+' in a sidecar.']]));
 }
 if(picks.length===4){
   const rave=['rave','Rave in the woods','Drive 500 miles for a little peace.'];
   const cult=['cult','Join a silence cult','Fly to three retreats. Never shut up about it.'];
   const yacht=['yacht','Find yourself on a yacht','Five round trips to the same boat.'];
   const [hook,...options]={
    wedding:['You saw your ex move on in Bali. Your therapist suggests a small change of scenery.',yacht,cult],
    zoom:['Your ex muted you on Zoom. Do you go louder or pay to stay muted?',rave,cult],
    train:['You drove 500 miles to catch a train. You deserve a drink somewhere wildly inconvenient.',rave,yacht],
    twins:['The twins found a drum kit. You can still hear them from the driveway.',cult,rave],
    baby:['The baby sleeps in 11-minute shifts. Your therapist says to try a retreat.',cult,yacht],
    dog:['The dog got custody of the bed. You need a new place to sleep.',yacht,rave],
    truck:['The pickup got stuck in a parking garage. You’re ready to become a boat person.',yacht,rave],
    scooter:['You just overtook a marriage counselor on your scooter. He yelled “get help.”',cult,rave],
    bike:['You’ve been hauling '+heir+' uphill on a bike. It’s time to let somebody else sweat.',rave,yacht,cult]
   }[last];
   return q('Pick your midlife crisis.',hook,...options);
 }
 if(picks.length===5){
   const sky=['sky','Buy a dimmer for the sun','Simulate '+(last==='yacht'?50:last==='cult'?12:8)+' Cooling Credits. The CO₂ stays.'];
   const fan=['fan','Appoint a desk fan','Your climate secretary has three speeds.'];
   const trees=['tree','Fund a new forest','Demand naming rights to every tree.'];
   if(last==='rave')return q('The woods are suing you.','Your rave kept 40,000 trees awake. They’ll settle out of court for shade.',trees,sky);
   if(last==='cult')return q('The cult made you a prophet.','You stayed silent through three retreats. Your followers demand a miracle before lunch.',sky,fan,trees);
   return q('Your yacht club wants the ocean colder.','Five flights to the boat earned you a seat on the climate committee. What’s your plan?',fan,sky);
 }
 if(picks.length===6){
   const {mix:[flights,,,,credits]}=lifeState({v:2,picks});
   const mars=['mars','Train to flee to Mars','Six flights to astronaut camp. Pack the '+diet+'.'];
   const bunker=['bunker','Build a luxury bunker','A private spa. A '+(has('truck')?'6,000':'3,000')+'-mile annual supply run.'];
   const stay=['saint',flights?'Cancel every flight':'Ban flying for life',flights?'Refund '+flights+' round trips. Rewind the travel chaos.':'Build a turbine. Preach from the roof.'];
   if(last==='sky')return q('The sun has filed for divorce.',credits+' Cooling Credits later, it wants the house. Who gets custody of '+heir+'?',
     ['mars','Take '+heir+' to Mars','Six flights to astronaut camp.'],['bunker','Move underground with '+heir,bunker[2]],...(flights?[['saint','Cancel every flight','Refund '+flights+' round trips for joint custody.']]:[]));
   if(last==='tree')return q('Your forest voted you out.','The trees investigated your '+ride+' and your habit of eating '+diet+'. They demand a concession.',stay,bunker);
   return q('The fan staged a coup.','Your climate secretary just declared martial law. You have ten minutes to get '+heir+' out.',mars,['saint','Turn the fan into a turbine','Ground all '+flights+' round trips. Put the dictator to work.']);
 }
 throw Error('Story complete');
}
// Historical cards keep their stored caption and mix. Only their old offer
// order and shape are needed to validate them, including on a reroll.
function legacyOffers(seed,i){
 const [low,high,alt]=LIFE_FAMILIES[i],rand=rng((seed^Math.imul(i+1,9973))>>>0);
 const options=i===5?[rand()<.5?low:alt,high]:[low,rand()<.68?high:alt];
 return rand()<.5?options:options.reverse();
}
function validLife(life){
 if(!life||!Array.isArray(life.picks)||life.picks.length!==7)return false;
 const {v,picks,seed,slots}=life;
 if(v===2||v===3)return seed===undefined&&slots===undefined&&Array.from(picks).every((id,i)=>
   typeof id==='string'&&(v===3?yearPrompt:lifePrompt)(picks.slice(0,i)).options.some(o=>o.id===id));
 return v===undefined&&Number.isInteger(seed)&&seed>=0&&seed<=4294967295&&
   Array.isArray(slots)&&slots.length===7&&new Set(slots).size===7&&slots.every(n=>Number.isInteger(n)&&n>=0&&n<7)&&
   Array.from(picks).every((id,i)=>legacyOffers(seed,i).includes(id));
}
function lifeDraw(life,seed,rows,prior=-1,style=0){
 const state=lifeState(life),choices=(life.v===3?life.picks.slice(0,6):life.picks).filter(id=>!life.picks.includes('saint')||!LIFE_ITEMS[id].change.f);
 const weights=taste(rows),rand=rng(seed),explore=rand()<.22;
 const votes=Array(8).fill(0);
 for(const id of choices){const item=LIFE_ITEMS[id];votes[item.group]+=item.green?1:1.45}
 const odds=BASE.map((base,i)=>votes[base]*(i<8?.28:1)*(i===prior?0:1)*(explore?1:weights[i]));
 let cursor=rand()*odds.reduce((a,b)=>a+b,0);
 const art=odds.findIndex(w=>(cursor-=w)<0);
 return {art,style,mix:state.mix,seed,life};
}

// The two IDs on each joke are receipts, not suggestions. Both must be in
// the player's history. Selection never interpolates player-supplied words.
const LIFE_BITS = [
  ['bike','vegan','I CYCLE TO WORK AND HOST A VEGAN PODCAST','MY LEGS ARE TIRED. YOUR EARS ARE WORSE'],
  ['bike','steak','I PEDAL TO WORK ON A STEAK DIET','MY BIKE RUNS ON 100% GRASS-FED ME'],
  ['bike','burger','I BIKE TO THE DRIVE-THRU','THEY MAKE ME DO THE ENGINE NOISE'],
  ['truck','vegan','MY PICKUP HAS SIX SEATS','THAT\'S TWICE MY VEGAN PODCAST AUDIENCE'],
  ['truck','steak','I BOUGHT A TRUCK TO HAUL A COW','THE STEAK BOX FITS IN THE GLOVE BOX'],
  ['truck','burger','MY TRUCK IS TOO TALL FOR THE DRIVE-THRU','I HAD TO WALK. I\'M SUING'],
  ['scooter','vegan','I RECORD MY VEGAN PODCAST ON A SCOOTER','THE ENGINE GETS BETTER REVIEWS'],
  ['scooter','steak','I DOWNSIZED TO A SCOOTER','MY DINNER STILL WEIGHS HALF A TON'],
  ['scooter','burger','I SCOOT TO THE DRIVE-THRU','I STILL HAVE GAS AFTER LUNCH'],

  ['bike','wedding','I PEDAL TO WORK TO SAVE THE PLANET','I FLEW TO BALI TO RUIN MY EX\'S WEDDING'],
  ['bike','train','I BIKED TO WORK. TOOK THE WEDDING TRAIN','I SWEAT THROUGH TWO SUITS FOR THE PLANET'],
  ['bike','zoom','I BIKED HOME FOR MY EX\'S ZOOM WEDDING','I BLAMED THE WIND FOR THE TEARS'],
  ['truck','zoom','I WATCHED MY EX GET MARRIED ON ZOOM','ONLY PLACE I COULD PARK THE DAMN TRUCK'],
  ['truck','wedding','I LEFT MY TRUCK HOME FOR THE BALI WEDDING','THEY WOULD NOT LET ME CHECK IT'],
  ['truck','train','I TOOK THE TRAIN TO A WEDDING','MY TRUCK WAS TOO WIDE FOR THE AISLE'],
  ['scooter','zoom','MY SCOOTER MADE IT TO WORK','I ONLY MADE IT TO THE WEDDING IN 720P'],
  ['scooter','wedding','I SCOOT TO WORK. I FLY TO BALI','THE WEDDING WAS OUTSIDE THE RENTAL ZONE'],
  ['scooter','train','MY SCOOTER AND THE WEDDING TRAIN','BOTH GOT PASSED BY A GUY IN LYCRA'],

  ['bike','twins','I BIKE TO WORK. THEN I HAD TWINS','MY BIKE IS A FUCKING MINIVAN NOW'],
  ['bike','dog','I CHOSE A BIKE AND A DOG OVER KIDS','MY COMMUTE NOW INVOLVES BAGGING SHIT'],
  ['bike','baby','I HAD A BABY AND KEPT CYCLING','MY BIKE HAS A REAR-FACING SCREAMER'],
  ['truck','twins','I NEEDED TWINS TO JUSTIFY MY TRUCK','THE BACK SEAT IS FINALLY AT CAPACITY'],
  ['truck','dog','I BOUGHT A GIANT TRUCK FOR MY DOG','HE STILL SITS ON MY LAP'],
  ['truck','baby','MY KID\'S FIRST WORD WAS TRUCK','SECOND WORD WAS OVERCOMPENSATING'],
  ['scooter','twins','ONE SCOOTER. TWO BABIES','I SEEM TO HAVE FUCKED UP THE MATH'],
  ['scooter','dog','I GOT A DOG AND A SCOOTER','MY DOG IS FASTER AND HAS BETTER BRAKES'],
  ['scooter','baby','I GOT A SCOOTER AND A BABY','THE CAR SEAT HAS NOWHERE TO GO'],

  ['bike','cult','I BIKE TO WORK IN TRAFFIC','THEN FLY ACROSS THE WORLD FOR QUIET'],
  ['bike','rave','I CYCLE TO WORK AND RAVE IN THE WOODS','MY CALVES HAVE A BETTER LIFE THAN I DO'],
  ['bike','yacht','I BIKE TO WORK FOR THE OCEAN','THEN FLY OUT TO DO SHOTS ON IT'],
  ['truck','cult','I FLEW TO A SILENT RETREAT','MY TRUCK WAS AUDIBLE FROM THERE'],
  ['truck','rave','MY TRUCK PULLED UP TO THE FOREST RAVE','THE DJ ASKED WHAT TRACK THAT WAS'],
  ['truck','yacht','GAS PICKUP. JET. YACHT.','I PISS OFF THE LAND, SEA AND AIR'],
  ['scooter','cult','I RODE A SCOOTER TO SAVE ON GAS','SPENT THE SAVINGS FLYING TO SIT STILL'],
  ['scooter','rave','I RIDE A SCOOTER TO A FOREST RAVE','I PARK IT NEXT TO THE OTHER TRIPS'],
  ['scooter','yacht','I TAKE A SCOOTER TO WORK','THE YACHT IS STRICTLY WEEKENDS'],

  ['bike','sky','I BIKE TO WORK. I PAID TO DIM THE SUN','ANYTHING TO AVOID BUYING SUNSCREEN'],
  ['bike','tree','I BIKE TO WORK AND FUND REFORESTATION','MY SHADED COMMUTE IS DUE IN 30 YEARS'],
  ['bike','fan','I CYCLE TO WORK FOR THE PLANET','MY DESK FAN DOES THE LAST MILE'],
  ['truck','sky','I PAID TO DIM THE SUN','MY TRUCK WAS ALREADY BLOCKING IT'],
  ['truck','tree','I SPONSORED A FOREST FOR MY PICKUP','NOW I NEED A ROAD THROUGH IT'],
  ['truck','fan','I DRIVE A TRUCK THE SIZE OF A HOUSE','MY CLIMATE PLAN IS A SIX-INCH FAN'],
  ['scooter','sky','I RIDE A SCOOTER AND TINKER WITH THE SKY','TWO WHEELS. ONE GOD COMPLEX'],
  ['scooter','tree','I FUNDED A FOREST AND RIDE A SCOOTER','LOOKING FOR SOMEWHERE TO DUMP IT'],
  ['scooter','fan','I BOUGHT A DESK FAN AND A SCOOTER','SAME MOTOR. DIFFERENT COMMUTE'],

  ['bike','mars','I CYCLE TO WORK TO SAVE EARTH','I FLY TO MARS TRAINING JUST IN CASE'],
  ['bike','bunker','I BIKE TO WORK TO FIGHT CLIMATE CHANGE','I DRIVE TO MY BUNKER TO WAIT IT OUT'],
  ['bike','saint','I BIKE TO WORK AND WON\'T FLY','MY QUADS JUST FILED FOR ASYLUM'],
  ['truck','mars','I DRIVE A TRUCK AND TRAIN FOR MARS','FINALLY A PARKING SPACE BIG ENOUGH'],
  ['truck','bunker','I DRIVE MY TRUCK TO THE DOOM BUNKER','I LIKE TO HELP THINGS ALONG'],
  ['truck','saint','I SWORE OFF PLANES','MY TRUCK DOES THE DAMAGE AT SEA LEVEL'],
  ['scooter','mars','I RIDE A SCOOTER AND TRAIN FOR MARS','MY RANGE ANXIETY HAS GONE INTERPLANETARY'],
  ['scooter','bunker','I TAKE A SCOOTER TO WORK','FOR THE APOCALYPSE I STILL DRIVE'],
  ['scooter','saint','I GAVE UP FLYING','MY SCOOTER IS NOW BOARDING GROUP ONE'],

  ['vegan','zoom','I BROUGHT MY VEGAN PODCAST TO THE WEDDING','THE HOST MUTED ME'],
  ['vegan','wedding','I FLEW TO BALI FOR MY EX\'S WEDDING','RELAX. I ORDERED THE VEGAN MEAL'],
  ['vegan','train','I TOOK THE WEDDING TRAIN','A CAPTIVE AUDIENCE FOR MY VEGAN PODCAST'],
  ['steak','zoom','I ATE STEAK AT MY EX\'S ZOOM WEDDING','BOTH OF US TRADED UP'],
  ['steak','wedding','I FLEW TO BALI FOR THE WEDDING','MY RIBEYE HAD A SHORTER LAYOVER'],
  ['steak','train','I TOOK THE TRAIN TO SAVE A LITTLE CARBON','I GET IT BACK IN MONTHLY STEAK SHIPMENTS'],
  ['burger','zoom','I ATTENDED A WEDDING FROM THE DRIVE-THRU','I SAID I DO WANT FRIES'],
  ['burger','wedding','I FLEW TO MY EX\'S WEDDING IN BALI','I MISSED MY DRIVE-THRU MORE THAN MY EX'],
  ['burger','train','I TOOK THE TRAIN TO A WEDDING','IT PASSED MY DRIVE-THRU. I WAVED'],

  ['vegan','twins','I HAD TWINS','MY VEGAN PODCAST NOW HAS TWO LISTENERS'],
  ['vegan','dog','I MADE THE DOG MY VEGAN COHOST','HE ATE THE GUEST'],
  ['vegan','baby','I HAD A BABY','MY VEGAN PODCAST FINALLY HAS A SUBSCRIBER'],
  ['steak','twins','I HAD TWINS ON A CARNIVORE DIET','THE BUTCHER JUST PAID OFF HIS MORTGAGE'],
  ['steak','dog','I CHOSE A DOG OVER A KID','THE STEAK SUBSCRIPTION WAS HIS IDEA'],
  ['steak','baby','I HAVE A STEAK SUBSCRIPTION AND A BABY','GUESS WHICH ONE I PLANNED FOR'],
  ['burger','twins','I HAD TWINS AND LIVE AT THE DRIVE-THRU','THEY THINK THE SPEAKER IS THEIR DAD'],
  ['burger','dog','I GOT A DOG INSTEAD OF KIDS','HE STILL DEMANDS A HAPPY MEAL'],
  ['burger','baby','I RAISE MY KID IN THE DRIVE-THRU','FIRST WORDS WERE MAKE IT A COMBO'],

  ['vegan','cult','I FLEW TO A SILENT RETREAT','HARDEST WEEK OF MY VEGAN PODCAST'],
  ['vegan','rave','I TOOK MY VEGAN PODCAST TO A FOREST RAVE','EVEN THE TREES WANTED ME TO SHUT UP'],
  ['vegan','yacht','I FLEW TO A YACHT PARTY','MY VEGAN PODCAST IS ABOUT SACRIFICE'],
  ['steak','cult','I FLEW TO A SILENT RETREAT','THE STEAK BOX KEEPS SHOWING UP AT HOME'],
  ['steak','rave','I GET STEAK DELIVERED TO THE FOREST RAVE','MY DEALER SELLS GRAMS. I BUY POUNDS'],
  ['steak','yacht','I FLEW TO A YACHT PARTY WITH MY STEAK BOX','THEY CALLED IT SURF AND TURF'],
  ['burger','cult','I BROKE MY VOW OF SILENCE','THE DRIVE-THRU GUY COULD NOT SEE ME NOD'],
  ['burger','rave','I RAVE IN THE WOODS TILL DAWN','THEN HIT THE DRIVE-THRU IN MY LEAF COSTUME'],
  ['burger','yacht','I FLEW TO A YACHT PARTY','MY DRIVE-THRU HABIT HAS A WAKE NOW'],

  ['vegan','sky','I PAID TO DIM THE SUN','MY VEGAN PODCAST ONLY DIMS THE MOOD'],
  ['vegan','tree','I SPONSORED A FOREST','FINALLY SOME GROWTH FOR MY VEGAN PODCAST'],
  ['vegan','fan','I RUN A VEGAN PODCAST','I HAD TO BUY MY ONLY FAN'],
  ['steak','sky','I PAID TO TURN DOWN THE SUN','I LIKE MY PLANET MEDIUM RARE'],
  ['steak','tree','I FUNDED A FOREST AND A STEAK SUBSCRIPTION','I CALL IT A ROTATING CROP'],
  ['steak','fan','I GET STEAK DELIVERED AND RUN A DESK FAN','METHANE IS A PROBLEM IN MY OFFICE TOO'],
  ['burger','sky','I ASKED THE DRIVE-THRU TO HOLD THE SUN','THEY SAID THAT COSTS EXTRA'],
  ['burger','tree','I SPONSORED A TREE FOR THE DRIVE-THRU','THE COW NEEDED SOMEWHERE TO HAUNT ME'],
  ['burger','fan','I BOUGHT A FAN FOR MY DESK','IT BLOWS THE DRIVE-THRU SMELL INTO HR'],

  ['vegan','mars','I HAVE A VEGAN PODCAST AND TRAIN FOR MARS','EARTH HAS HEARD ENOUGH'],
  ['vegan','bunker','I BUILT A SOUNDPROOF DOOM BUNKER','THE NEIGHBORS PAID FOR MY VEGAN STUDIO'],
  ['vegan','saint','I QUIT FLYING AND WENT VEGAN','MY PODCAST AUDIENCE QUIT LISTENING'],
  ['steak','mars','I TRAIN FOR MARS ON A STEAK SUBSCRIPTION','I LIKE MY PLANETS RED TOO'],
  ['steak','bunker','I MOVED MY STEAK DELIVERY TO THE BUNKER','PLEASE KNOCK. DO NOT RING THE SIREN'],
  ['steak','saint','I QUIT FLYING','THE COW STILL HAS A ONE-WAY TICKET'],
  ['burger','mars','I TRAIN FOR MARS AT THE DRIVE-THRU','I CAN ALREADY EAT IN A SEALED VEHICLE'],
  ['burger','bunker','I GOT A DOOM BUNKER WITH A DRIVE-THRU','THE END OF DAYS IS A COMBO NOW'],
  ['burger','saint','I QUIT FLYING BUT KEPT THE DRIVE-THRU','I STILL GET MY MEALS THROUGH A WINDOW'],

  ['zoom','twins','I WATCHED MY EX GET MARRIED ON ZOOM','I PUT BOTH TWINS ON UNMUTE'],
  ['zoom','dog','I GOT A DOG AND ZOOMED INTO MY EX\'S VOWS','WE BOTH HOWLED'],
  ['zoom','baby','I MUTED MYSELF FOR MY EX\'S WEDDING','STILL LOOKING FOR THE BUTTON ON MY BABY'],
  ['wedding','twins','MY EX GOT MARRIED IN BALI','I GOT TWINS AND JET LAG'],
  ['wedding','dog','I FLEW TO BALI TO WATCH MY EX MOVE ON','MY DOG WAS RIGHT. I SHOULD HAVE STAYED'],
  ['wedding','baby','I FLEW TO MY EX\'S WEDDING IN BALI','MY PLUS ONE STILL NEEDS BURPING'],
  ['train','twins','I HAVE TWINS AND A WEDDING TRAIN TICKET','THE QUIET CAR IS A HOSTAGE SITUATION'],
  ['train','dog','I TOOK THE TRAIN TO MY EX\'S WEDDING','MY DOG HAD TO REGISTER ME AS SUPPORT'],
  ['train','baby','I HAVE A BABY AND A WEDDING TRAIN TICKET','NOBODY\'S LOOKING FOR THE QUIET CAR NOW'],

  ['zoom','cult','I WAS ON MUTE FOR MY EX\'S WEDDING','I PAID FOR THREE FLIGHTS TO DO IT AGAIN'],
  ['zoom','rave','I WAS ON MUTE FOR MY EX\'S WEDDING','THE FOREST RAVE WAS NOT'],
  ['zoom','yacht','MY EX GOT A ZOOM CALL FOR THE PLANET','MY YACHT GURU GOT FIVE FLIGHTS'],
  ['wedding','cult','I FLEW TO BALI FOR MY EX\'S WEDDING','IT TOOK THREE RETREATS TO SHUT ME UP'],
  ['wedding','rave','I FLEW TO MY EX\'S WEDDING IN BALI','THEN SCREAMED IN THE WOODS TO TECHNO'],
  ['wedding','yacht','I FLEW TO BALI TO SEE MY EX GET MARRIED','FIVE YACHT TRIPS TO PROVE I\'M OVER IT'],
  ['train','cult','I TOOK THE TRAIN TO MY EX\'S RECEPTION','THEN FLEW TO THREE QUIET CARS WITH GURUS'],
  ['train','rave','I TOOK THE TRAIN TO A RECEPTION','I DROVE 500 MILES TO THE FOREST RAVE'],
  ['train','yacht','I DROVE 500 MILES TO THE TRAIN','AND TOOK FIVE PLANES TO A BOAT'],

  ['zoom','sky','I FOUND THE MUTE BUTTON AT MY EX\'S VOWS','NOW I WANT ONE FOR THE SUN'],
  ['zoom','tree','I PLANTED A FOREST FOR MY EX\'S WEDDING','IT LOOKS AMAZING AS MY ZOOM BACKGROUND'],
  ['zoom','fan','I WATCHED MY EX GET MARRIED ON ZOOM','EVEN MY DESK FAN TURNED AWAY'],
  ['wedding','sky','I FLEW TO BALI TO UPSTAGE MY EX','I EVEN PAID TO RUIN THE LIGHTING'],
  ['wedding','tree','I FLEW TO BALI TO WATCH MY EX MOVE ON','I NAMED A FOREST AFTER MYSELF TO COPE'],
  ['wedding','fan','I FLEW TO A WEDDING IN BALI','MY CLIMATE SECRETARY IS A DESK FAN'],
  ['train','sky','I DROVE 500 MILES TO CATCH A TRAIN','THEN HIRED SOMEONE TO FIX THE SKY'],
  ['train','tree','I FUNDED A FOREST AND TOOK THE TRAIN','THOSE 500 GAS MILES WERE A WARMUP'],
  ['train','fan','I DROVE 500 MILES TO A TRAIN STATION','MY CLIMATE SECRETARY JUST BLOWS AIR'],

  ['zoom','mars','I COULDN\'T FLY TO MY EX\'S WEDDING','I WAS SAVING MY MILES FOR MARS'],
  ['zoom','bunker','I WATCHED MY EX GET MARRIED ON ZOOM','FROM THE SPA IN MY DOOM BUNKER'],
  ['zoom','saint','I GAVE UP FLYING FOR THE PLANET','WATCHING MY EX ON MUTE WAS A BONUS'],
  ['wedding','mars','I FLEW TO BALI TO SEE MY EX GET MARRIED','TURNS OUT I NEED MORE SPACE. LIKE MARS'],
  ['wedding','bunker','I SHOWED UP AT MY EX\'S WEDDING','THE BUNKER IS FOR THE DAY PHOTOS DROP'],
  ['train','mars','I DROVE 500 MILES TO THE TRAIN','YOU SHOULD SEE MY ROUTE TO MARS'],
  ['train','bunker','I DROVE 500 MILES TO CATCH A TRAIN','THEN BUILT A BUNKER TO HIDE THE RECEIPTS'],
  ['train','saint','I GAVE UP PLANES FOR THE PLANET','I DROVE 500 MILES TO TELL A CONDUCTOR'],

  ['twins','cult','I HAD TWINS','NOW I TAKE THREE FLIGHTS A YEAR FOR QUIET'],
  ['twins','rave','I HAD TWINS AND WENT TO A FOREST RAVE','I NEEDED SOMEWHERE QUIETER'],
  ['twins','yacht','I HAD TWINS AND FOUND MYSELF ON A YACHT','THEY KEEP FINDING ME TOO'],
  ['dog','cult','I JOINED A SILENCE CULT AND GOT A DOG','HE KNOWS SPEAK. I DO NOT'],
  ['dog','rave','I TOOK MY DOG TO A RAVE IN THE WOODS','HE BROUGHT HIS OWN GLOW STICK'],
  ['dog','yacht','I LEFT THE HOUSE TO MY DOG','MY YACHT GURU GETS THE REST'],
  ['baby','cult','I HAD A BABY AND JOINED A SILENCE CULT','THE BABY DIDN\'T JOIN'],
  ['baby','rave','I PICKED A RAVE AND A NEWBORN','I\'M NEVER SLEEPING AGAIN'],
  ['baby','yacht','I HAD A KID AND FLEW TO A YACHT RETREAT','I\'M HEALING FROM WHAT I DID TO MY SAVINGS'],

  ['twins','sky','I HAD TWINS AND PAID TO DIM THE SUN','THE BLACKOUT CURTAINS WEREN\'T ENOUGH'],
  ['twins','tree','I HAD TWINS AND ADOPTED A FOREST','ONLY ONE OF THOSE DEALS GIVES ME SHADE'],
  ['twins','fan','I MADE TWO PEOPLE TO INHERIT THE PLANET','I PUT A DESK FAN IN CHARGE OF IT'],
  ['dog','sky','I GAVE MY DOG THE HOUSE','NOW I\'M GETTING HIM PLANETARY AC'],
  ['dog','tree','I FUNDED A FOREST FOR MY DOG','HE\'S NAMING EACH TREE PERSONALLY'],
  ['dog','fan','MY DOG GETS THE HOUSE','MY DESK FAN GETS A CABINET POSITION'],
  ['baby','sky','I HAD A KID AND PAID TO DIM THE SUN','ANYTHING FOR A LONGER NAP'],
  ['baby','tree','I HAD A BABY AND ADOPTED A FOREST','I ONLY NAMED ONE OF THEM AFTER ME'],
  ['baby','fan','I PROMISED MY KID A COOLER PLANET','I GOT THEM A DESK FAN WITH A TITLE'],

  ['twins','mars','I HAD TWINS AND SIGNED UP FOR MARS','NOW I NEED A THREE-SEATER ROCKET'],
  ['twins','bunker','I HAD TWINS AND BOUGHT A LUXURY BUNKER','THE SPA IS ADULTS ONLY'],
  ['twins','saint','I HAD TWINS AND QUIT FLYING','THE ENTIRE CABIN THANKED ME'],
  ['dog','mars','MY DOG THINKS I\'M GOING FOR A WALK','I\'M TRAINING FOR MARS'],
  ['dog','bunker','MY DOG GETS THE HOUSE','I GET THE BUNKER WITH A SPA'],
  ['dog','saint','I GAVE UP FLYING AND ADOPTED A DOG','HE TOOK STAY VERY SERIOUSLY'],
  ['baby','mars','I HAD A BABY AND STARTED MARS TRAINING','IT\'S MY TURN TO TAKE SPACE'],
  ['baby','bunker','I HAD A KID AND BOUGHT A LUXURY BUNKER','THE SCHOOL DISTRICT IS JUST US'],
  ['baby','saint','I HAD A BABY AND QUIT FLYING','YOU\'RE WELCOME, EVERYONE IN ECONOMY'],

  ['cult','sky','THREE FLIGHTS TO A SILENCE CULT','NOW I\'M TRYING TO MUTE THE SUN'],
  ['cult','tree','I FLEW TO THREE SILENCE RETREATS','THE TREES I SPONSORED DID IT FOR FREE'],
  ['cult','fan','I FLEW TO THREE SILENCE RETREATS','MY DESK FAN STILL WON\'T SHUT UP'],
  ['rave','sky','I PAID TO DIM THE SUN','I WASN\'T DONE RAVING IN THE WOODS'],
  ['rave','tree','I SPONSORED A FOREST AND THREW A RAVE','I WANTED THE TREES TO DROP SOMETHING'],
  ['rave','fan','I DROVE TO A RAVE IN THE WOODS','MY DESK FAN DID THE AFTERPARTY'],
  ['yacht','sky','I FLEW TO A YACHT TO FIND INNER PEACE','THEN I PAID TO CHANGE THE OUTSIDE'],
  ['yacht','tree','I TOOK FIVE FLIGHTS TO A YACHT','MY FOREST IS A CHARACTER WITNESS'],
  ['yacht','fan','I FLEW TO A YACHT FIVE TIMES','MY CLIMATE PLAN IS A DESK FAN'],

  ['cult','mars','I FLEW TO THREE SILENT RETREATS','I HEAR MARS IS EVEN QUIETER'],
  ['cult','bunker','I FLEW TO THREE SILENCE RETREATS','THEN BOUGHT MY OWN UNDERGROUND'],
  ['rave','mars','I RAVE IN THE WOODS AND TRAIN FOR MARS','I\'M LOOKING FOR A BETTER DROP'],
  ['rave','bunker','I RAVE IN A FOREST AND OWN A DOOM BUNKER','I\'M HUGE IN THE UNDERGROUND SCENE'],
  ['rave','saint','I SWORE OFF FLYING','I GET HIGH IN THE WOODS NOW'],
  ['yacht','mars','I FLEW TO A YACHT TO FIND MYSELF','MY GURU SAYS TRY MARS NEXT'],
  ['yacht','bunker','I FLEW TO A YACHT AND BOUGHT A BUNKER','I\'M DIVERSIFIED ACROSS SEA LEVELS'],

  ['sky','mars','I PAID TO DIM THE SUN AND TRAIN FOR MARS','I\'M LEAVING EARTH WITH THE LIGHTS OFF'],
  ['sky','bunker','I BOUGHT A LUXURY BUNKER','I ALSO PAID TO DIM THE UPSTAIRS LIGHT'],
  ['sky','saint','I QUIT FLYING AND BOUGHT COOLING CREDITS','I STILL GET TO MESS WITH THE SKY'],
  ['tree','mars','I FUNDED A FOREST AND TRAIN FOR MARS','I\'M GROWING A PLAN B ON PLAN A'],
  ['tree','bunker','I PAID TO PUT TREES IN THE GROUND','AND A BUNKER IN CASE THEY FUCK IT UP'],
  ['tree','saint','I FUNDED A FOREST AND QUIT FLYING','I EXPECT MY STATUE TO BE LOCALLY SOURCED'],
  ['fan','mars','I LEFT A DESK FAN IN CHARGE OF EARTH','I HAVE A SIX-FLIGHT EXIT STRATEGY'],
  ['fan','bunker','YOU GET A DESK FAN','I GET A LUXURY DOOM BUNKER'],
  ['fan','saint','I GAVE UP FLYING','MY DESK FAN IS STILL CLEARED FOR TAKEOFF'],

  // The last act can call back to any of the 18 earlier decisions.
  ['bike','freegan','I BIKE TO THE DUMPSTER FOR DINNER','FINALLY. A RECYCLING PROGRAM WITH PEDALS'],
  ['truck','freegan','I BOUGHT A PICKUP TO HAUL GROCERIES','THE GROCERY STORE HAD ALREADY CHUCKED THEM'],
  ['scooter','freegan','I RIDE MY SCOOTER TO THE DUMPSTER','THE HELMET DOUBLES AS A SALAD BOWL'],
  ['vegan','freegan','MY VEGAN PODCAST HAS A NEW SPONSOR','THE DUMPSTER BEHIND WHOLE FOODS'],
  ['steak','freegan','I CANCELED MY STEAK SUBSCRIPTION','I FOLLOW THE DELIVERY GUY TO THE DUMPSTER'],
  ['burger','freegan','I STILL EAT AT THE DRIVE-THRU','I JUST USE THE BIG GREEN BOX OUT BACK'],
  ['zoom','freegan','I WATCHED MY EX GET MARRIED ON ZOOM','I ATTENDED THE BUFFET IN THE DUMPSTER'],
  ['wedding','freegan','I FLEW TO BALI FOR MY EX\'S WEDDING','CAUGHT THE BOUQUET IN THE DUMPSTER'],
  ['train','freegan','I DROVE 500 MILES TO CATCH A TRAIN','MY DINING CAR IS A DUMPSTER'],
  ['twins','freegan','I HAD TWINS AND TOOK UP DUMPSTER DIVING','THEY\'RE BOTH IN PRIVATE SCHOOL NOW'],
  ['dog','freegan','I USED TO YELL AT MY DOG FOR EATING TRASH','NOW I YELL AT HIM TO SAVE ME SOME'],
  ['baby','freegan','I BABYPROOFED THE TRASH CAN','THAT\'S MY FUCKING LUNCH'],
  ['cult','freegan','I JOINED A SILENCE CULT AND EAT TRASH','THE RACCOONS CAN HEAR ME CHEW'],
  ['rave','freegan','I WENT DUMPSTER DIVING AFTER THE RAVE','FINALLY. A BAGGIE WITH FOOD IN IT'],
  ['yacht','freegan','I FLY TO YACHT PARTIES AND EAT TRASH','THE HORS D\'OEUVRES ARE FROM LAST TUESDAY'],
  ['saint','freegan','I GAVE UP FLYING AND STARTED EATING TRASH','I MISS THE LEGROOM. THE FOOD\'S THE SAME'],
  ['mars','freegan','I TRAIN FOR MARS BY EATING FROM A BIN','SEALED MEALS. HOSTILE ATMOSPHERE'],
  ['bunker','freegan','MY LUXURY BUNKER HAS A WALK-IN PANTRY','THE CITY EMPTIES IT EVERY THURSDAY'],
  ['bike','nuclear','I BIKE TO MY NUCLEAR POWER STARTUP','I\'M THE ONE WHO SHOWS UP SWEATING'],
  ['truck','nuclear','I STARTED A NUCLEAR POWER COMPANY','MY PICKUP STILL RUNS ON DINOSAURS'],
  ['scooter','nuclear','I RUN A NUCLEAR STARTUP AND A GAS SCOOTER','ONE OF THEM STARTS ON THE FIRST TRY'],
  ['vegan','nuclear','I QUIT MEAT AND FOUNDED A NUCLEAR STARTUP','I TOLD YOU I\'M INTO PLANTS'],
  ['steak','nuclear','I STARTED A NUCLEAR POWER COMPANY','I LIKE MY STEAK ONE ATOM PAST RARE'],
  ['burger','nuclear','I BUILT A REACTOR FOR THE DRIVE-THRU','THE ICE CREAM MACHINE IS STILL BROKEN'],
  ['zoom','nuclear','I WATCHED MY EX GET MARRIED ON ZOOM','THEN STARTED A COMPANY SPLITTING THINGS'],
  ['wedding','nuclear','MY EX HAD A DESTINATION WEDDING IN BALI','I ANNOUNCED MY REACTOR DURING THE VOWS'],
  ['train','nuclear','I DROVE 500 MILES TO CATCH A TRAIN','NOW INVEST IN MY NUCLEAR EFFICIENCY PLAN'],
  ['twins','nuclear','I HAD TWINS AND FOUNDED A REACTOR COMPANY','I HAVE NO BUSINESS SPLITTING ANYTHING ELSE'],
  ['dog','nuclear','I STARTED A NUCLEAR POWER COMPANY','MY CFO IS A GOOD BOY. YES HE IS.'],
  ['baby','nuclear','I HAD A KID AND STARTED A NUCLEAR COMPANY','MY FIRST TWO MELTDOWNS WERE AT 3 AM'],
  ['cult','nuclear','I JOINED A SILENCE CULT','INVESTORS LOVE MY NUCLEAR NDA'],
  ['rave','nuclear','I STARTED A NUCLEAR COMPANY AFTER A RAVE','THE DJ SAID HE NEEDED MORE POWER'],
  ['yacht','nuclear','MY YACHT CLUB BACKED MY NUCLEAR STARTUP','THEY THINK A SMALL REACTOR IS A DINGHY'],
  ['saint','nuclear','I QUIT FLYING TO START A REACTOR COMPANY','MY PITCH IS THE ONLY THING IN THE AIR'],
  ['mars','nuclear','I\'M STARTING A NUCLEAR POWER COMPANY','MY EXIT STRATEGY IS MARS'],
  ['bunker','nuclear','I FOUNDED A NUCLEAR POWER COMPANY','THE BUNKER IS TERRIBLE FOR INVESTOR TOURS'],
  ['bike','cool','I BIKE TO WORK AND BOUGHT COOLING CREDITS','ANYTHING BUT SHOWER AT THE OFFICE'],
  ['truck','cool','I BOUGHT %C COOLING CREDITS','MY TRUCK ALREADY BLOCKS HALF THE SUN'],
  ['scooter','cool','I RIDE A SCOOTER AND PAY TO DIM THE SUN','MY MID-LIFE CRISIS FINALLY HAS RANGE'],
  ['vegan','cool','I BOUGHT %C COOLING CREDITS','MY VEGAN PODCAST IS STILL INSUFFERABLE'],
  ['steak','cool','I PAY TO DIM THE SUN AND EAT STEAK DAILY','I LIKE MY PLANET MEDIUM RARE'],
  ['burger','cool','I ADDED COOLING CREDITS TO MY BURGER','THEY STILL CHARGED EXTRA FOR ICE'],
  ['zoom','cool','I MUTED MY EX\'S WEDDING ON ZOOM','NOW I\'M PAYING TO TURN DOWN THE SUN'],
  ['wedding','cool','I FLEW TO MY EX\'S WEDDING IN BALI','THEN PAID TO RUIN THE LIGHTING'],
  ['train','cool','I DROVE 500 MILES TO A TRAIN STATION','%C COOLING CREDITS AND WE\'RE STILL LATE'],
  ['twins','cool','I GOT %C COOLING CREDITS FOR MY TWINS','THEY STILL FIGHT OVER THE THERMOSTAT'],
  ['dog','cool','I BOUGHT %C COOLING CREDITS','MY DOG STILL WANTS THE WINDOW DOWN'],
  ['baby','cool','I PAID TO DIM THE ENTIRE FUCKING SUN','THE BABY STILL WOKE UP AT FIVE'],
  ['cult','cool','I TOOK THREE FLIGHTS TO A SILENCE CULT','NOW I\'M PAYING TO SHUT THE SUN UP'],
  ['rave','cool','I PAID TO DIM THE SUN FOR A YEAR','THE FOREST RAVE WAS JUST GETTING GOOD'],
  ['yacht','cool','I FLEW TO A YACHT FIVE TIMES','MY BAR TAB INCLUDES %C COOLING CREDITS'],
  ['saint','cool','I QUIT FLYING AND BOUGHT COOLING CREDITS','I STILL HAVE A THING FOR THE STRATOSPHERE'],
  ['mars','cool','I\'M TRAINING FOR MARS','I PAID TO TURN THE LIGHTS OFF ON EARTH'],
  ['bunker','cool','I BOUGHT A BUNKER AND COOLING CREDITS','I\'M AIR CONDITIONING THE UPSTAIRS TOO']
];

// Short noun phrases leave space for the format even on a phone.
const LIFE_TITLES={
 bike:['MY BIKE','MY BIKE COMMUTE','BIKE SHORTS'],
 truck:['MY GAS PICKUP','MY GIANT TRUCK','MY TRUCK'],
 scooter:['MY SCOOTER','SCOOTER LIFE','SCOOTER SHAME'],
 vegan:['MY VEGAN SHOW','MY TOFU PODCAST','A VEGAN SERMON'],
 steak:['MY STEAK BOX','STEAK ON REPEAT','RIBEYE AUTOPAY'],
 burger:['THE DRIVE-THRU','MY BURGER HABIT','DRIVE-THRU BEEF'],
 zoom:['A ZOOM WEDDING','VOWS ON MUTE','MY EX ON ZOOM'],
 wedding:['VOWS IN BALI','BALI FOR MY EX','A BALI WEDDING'],
 train:['A WEDDING TRAIN','VOWS BY RAIL','500 MI TO RAIL'],
 twins:['MY TWINS','DOUBLE DAYCARE','TWO BABIES'],
 dog:['MY DOG','MY CANINE HEIR','A DOG AS MY HEIR'],
 baby:['MY BABY','ONE NEW TAXPAYER','MY ONLY CHILD'],
 cult:['A SILENCE CULT','SILENT RETREATS','FLYING FOR ZEN'],
 rave:['A FOREST RAVE','TREE TECHNO','WOODLAND EDM'],
 yacht:['YACHT THERAPY','FIVE YACHT TRIPS','A YACHT GURU'],
 sky:['DIMMING THE SUN','SKY HACKING','COOLING CREDITS'],
 tree:['MY FOREST','NEW TREES','TREE SPONSORSHIP'],
 fan:['MY DESK FAN','MINISTER FAN','A CABINET FAN'],
 mars:['MARS CAMP','MARS TRAINING','ASTRONAUT CAMP'],
 bunker:['MY BUNKER','A BUNKER SPA','DOOM IN LUXURY'],
 saint:['ZERO FLIGHTS','QUITTING PLANES','NO AIR TRAVEL'],
 freegan:['DUMPSTER DINNER','FREEGAN LIFE','TRASH BUFFET'],
 nuclear:['NUCLEAR STARTUP','MY REACTOR','ATOMIC POWER'],
 cool:['COOLING CREDITS','DIMMING THE SUN','SKY COOLING']
};
function lifeRoast(card,attempt=0){
 const roll=rng(card.seed+Math.imul(87319,attempt)),choose=pool=>pool[Math.floor(roll()*pool.length)];
 const {picks}=card.life;
 const active=new Set(picks.filter(id=>!picks.includes('saint')||!['wedding','cult','yacht'].includes(id)));
 const ending=card.life.v===3?picks.at(-1):null;
 const options=LIFE_BITS.filter(([a,b])=>active.has(a)&&active.has(b)&&(!ending||b===ending));
 const subject=id=>LIFE_ITEMS[id].group===BASE[card.art];
 // Lead with visual relevance. Odds favor an uncomfortable juxtaposition.
 const relevant=options.filter(([a,b])=>subject(a)||(!ending&&subject(b)));
 const pool=attempt<3&&relevant.length?relevant:options;
 const tension=pool.filter(([a,b])=>LIFE_ITEMS[a].green!==LIFE_ITEMS[b].green);
 const [first,second,lead,tag]=choose(tension.length&&roll()<.78?tension:pool);
 const credits=ending==='cool'?creditCount(card.mix):0;
 const fill=text=>text.replace('%C COOLING CREDITS',credits+' COOLING CREDIT'+(credits===1?'':'S'));
 const setup=fill(lead),punch=fill(tag);
 // The game displays these receipts next to the final image. Keep them in
 // the saved edition, even if the server needs several tries at a unique print.
 const caption=(top,bottom)=>({...card,top,bottom,pair:[first,second]});
 if(card.style===0&&attempt<3)return caption(setup,punch);
 const [one,two]=LIFE_ITEMS[first].green||!LIFE_ITEMS[second].green?[first,second]:[second,first];
 const a=choose(LIFE_TITLES[one]),b=choose(LIFE_TITLES[two]);
 const duo=a+' + '+b;
 const tons=footprint(card.mix).total.toFixed(1)+' TONS';
 const pick=(...strings)=>choose(strings);
 // After early repeats, pair two choices with the actual annual footprint.
 // On a final tie the server may add an edition mark. Preserve the whole joke.
 if(attempt===13)return caption(duo,'MY '+tons+' OF GOOD INTENTIONS');
 const expense=pick('BEST '+tons+' I EVER SPENT',tons+'. MY EX WAS RIGHT',tons+' AND ZERO SELF AWARENESS','I PLEAD GUILTY TO '+tons,tons+'. BUT I CAN EXPLAIN',tons+'. DO I GET MILES?',tons+'. I BLAME BOTH OF THESE');
 if(card.style===0&&attempt<7){
   const prefix=pick('CONFESSION: ','I ADMIT IT. ','MY BAD. ','FULL DISCLOSURE: ','OKAY, ');
   if((prefix+setup).length<=45)return caption(prefix+setup,punch);
   if((tons+'. '+punch).length<=45)return caption(setup,tons+'. '+punch);
 }
 const choices=[
  [duo,expense],
  ['I TELL PEOPLE ABOUT '+a,'I LEAVE OUT '+b],
  [duo,pick('MY ESG REPORT CALLS IT DIVERSITY','MY BOARD HAS VOTED TO BLAME THE SUN','I FILED IT ALL UNDER RESEARCH')],
  [setup,punch],
  [duo,tons+'. '+pick('YOU ARE WELCOME','MY AUTOGRAPH IS EXTRA','I EXPECT A PARADE','I DO PARTIES')],
  [duo,pick('THIS IS BALANCE. CHANGE MY MIND','BOTH ESSENTIAL. CHANGE MY MIND','SELF CARE. CHANGE MY MIND')],
  [pick('NOBODY.','ABSOLUTELY NOBODY.','NOT ONE PERSON ON EARTH.'),'ME: '+duo],
  ['POV: '+setup,punch],
  [pick('MY '+tons+' STARTER PACK','CLIMATE CRISIS STARTER PACK','MY MID-LIFE CRISIS STARTER PACK'),duo],
  ['HARD PASS: '+pick('A COHERENT ETHIC','MAKING SENSE','PICKING A LANE'),'HELL YES: '+duo],
  ['ME HOLDING HANDS WITH '+a,'ME CHECKING OUT '+b],
  ['BUTTON 1: '+a,'BUTTON 2: '+b+'. I HIT BOTH'],
  [duo,pick('IS THIS NET ZERO?','IS THIS A CARBON SINK?','IS THIS A TAX WRITE-OFF?','IS THIS PERSONAL GROWTH?')],
  ['EXPECTATION: JUST '+a,'REALITY: I ALSO NEED '+b],
  ['SMALL BRAIN: JUST '+a,'GALAXY BRAIN: '+b+' TOO'],
  [duo,'MY SHOCKED FACE AT '+tons],
  [duo,tons+'. '+pick('THIS IS FINE.','THIS IS FINE. SEND ICE.','THIS IS FINE. I HAVE A PLAN.')]
 ];
 let [top,bottom]=choices[card.style];
 if(card.style===7&&top.length>45)top='POV: '+duo;
 return caption(top,bottom);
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
  if(v.life!==undefined){
    if(!validLife(v.life))return bcJSON({error:'Invalid story'},400);
    const {seed,picks,slots}=v.life;
    const canonical=v.life.v===2||v.life.v===3?{v:v.life.v,picks}:{seed,picks,slots}, state=lifeState(canonical);
    if(state.mix.some((n,i)=>n!==mix[i]))return bcJSON({error:'Choices and footprint disagree'},400);
    config.life=canonical;
  }
  const db=env.DB;
  await ensureDeck(db);
  let ai=null, timer;
  if(v.invent===true&&!config.life&&!v.lock&&style<5){
    try{ai=await Promise.race([invent(env,config),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5500)})])}
    catch{ai=null}finally{clearTimeout(timer)}
  }
  const code=crypto.randomUUID().replaceAll('-','').slice(0,20);
  const skip=new Set();
  for(let i=0;i<14;i++){
    const r=(i===0&&ai)||roast({...config,style:v.lock||config.life||style>=5||i<3?style:(style+i)%5},i);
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
  if(!shot&&!share&&path!=='/'&&path!=='/mix'&&path!=='/play')return env.ASSETS.fetch(request);
  const card=shot||share?await lookup(env,shot?shot[1]:share[2]):null;
  if((shot||share)&&!card)return new Response('This roast is missing. <a href="/">Make another</a>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
  if(shot)return socialPNG(env,url.origin,card);
  const story=card?!!card.life:path!=='/mix';
  const page=await env.ASSETS.fetch(new Request(url.origin+(story?'/play':'/')));
  const title=escapeMeta(card?card.top+' / '+card.bottom:(story?'Be Cooler — Seven choices. One roast.':'Be Cooler — Your carbon footprint, roasted'));
  const pic=url.origin+(card?'/card/'+card.code+'.png':'/poster.png');
  const meta='<base href="/"><meta property="og:title" content="'+title+'"><meta property="og:image" content="'+pic+'"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="512"><meta name="twitter:image" content="'+pic+'"><meta name="twitter:title" content="'+title+'"><meta name="twitter:image:alt" content="'+title+'"><meta property="og:url" content="'+escapeMeta(url.origin+path)+'">';
  const html=(await page.text()).replace('<!--SOCIAL-->',()=>meta).replace('<!--DEAL-->',()=>'<script id="dealt" type="application/json">'+JSON.stringify(card).replace(/</g,'\\u003c')+'</script>');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(req,env,ctx){try{return await serve(req,env,ctx)}catch{return bcJSON({error:'Service unavailable'},503)}}};
