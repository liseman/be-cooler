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
