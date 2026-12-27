// A reproducible deck. Share links preserve the original offers, picks and board.
// Mix units are annual round trips, thousands of gas miles, diet tier, children, credits.
const LIFE_FUN=32, LIFE_CAP=8;
const LIFE_ROUNDS=[
 ['The commute','How do you get to work?','bike','truck','scooter'],
 ['The diet','What are you having?','vegan','steak','burger'],
 ['The destination wedding','Your ex is getting married. In Bali.','zoom','wedding','train'],
 ['The bloodline','Who inherits this mess?','dog','twins','baby'],
 ['The spiritual awakening','Where do you find yourself?','rave','yacht','cult'],
 ['The god complex','Who gets to touch the thermostat?','tree','sky','fan'],
 ['The end of the world','Civilization called. It’s leaving.','saint','mars','bunker']
];
// [toy, name, subheading, fun, virtue (1) / vice (0), artwork category, mix changes]
const LIFE_ITEMS={
 bike:['bike','Become a bike guy','Zero gas. Your coworkers get the smell.',2,1,5,{}],
 truck:['truck','Buy a truck for one','12,000 miles. The bed stays immaculate.',7,0,2,{m:12}],
 scooter:['scooter','Scoot until it rains','3,000 gas miles and a humiliating helmet.',4,0,2,{m:3}],
 vegan:['salad','Go vegan. Start a podcast.','Save a cow. Lose the group chat.',2,1,5,{d:0}],
 steak:['cow','Subscribe to a cow','Steak at every meal. Even the smoothies.',7,0,1,{d:5}],
 burger:['burger','Marry the drive-thru','Regular meat. The cashier knows your vows.',5,0,1,{d:4}],
 zoom:['tv','Cry on Zoom','Zero flights. Stay muted during the vows.',1,1,0,{}],
 wedding:['jet','Fly in with a hotter date','Two round trips. The dress rehearsal counts.',5,0,3,{f:2}],
 train:['train','Crash the local reception','Take the train. Drive 500 miles to the station.',3,1,2,{m:.5}],
 twins:['stroller','Manufacture a carpool','Two kids. Twice the tiny chicken nuggets.',6,0,4,{k:2}],
 dog:['dog','End the dynasty','Get a dog. Leave the house to him.',2,1,0,{}],
 baby:['bus','Make one taxpayer','One kid. The pension system thanks you.',4,0,4,{k:1}],
 cult:['tent','Join a silence cult','Fly to three retreats. Never shut up about them.',5,0,3,{f:3}],
 rave:['disco','Rave in the woods','500 gas miles. The trees know your secrets.',3,1,2,{m:.5}],
 yacht:['yacht','Heal on a yacht','Five flights. Your guru takes Amex.',8,0,3,{f:5}],
 tree:['tree','Adopt a forest','Fund restoration. Insist they name it after you.',3,1,5,{}],
 sky:['sun','Buy a dimmer for the sun','8 Cooling Credits. Your CO₂ stays put.',4,0,6,{c:8}],
 fan:['fan','Give the fan a promotion','Appoint a desk fan Secretary of Climate.',3,1,0,{}],
 saint:['windmill','Cancel every flight','Even the wedding. Give back the flight fun.',3,1,5,{cancel:true}],
 mars:['rocket','Train to flee to Mars','Six flights to astronaut camp. No return policy.',10,0,3,{f:6}],
 bunker:['palace','Buy a luxury bunker','3,000 gas miles. The apocalypse has a spa.',6,0,2,{m:3}]
};
function lifeOffers(seed,i){
 const [, ,low,high,alt]=LIFE_ROUNDS[i],rand=rng((seed^Math.imul(i+1,9973))>>>0);
 // First play always contrasts different impulses. Later hands vary the price of temptation.
 const options=i===5?[rand()<.5?low:alt,high]:[low,rand()<.68?high:alt];
 return rand()<.5?options:options.reverse();
}
function lifeLinks(board,slot,id){
 return [board[(slot+6)%7],board[(slot+1)%7]].filter(x=>x&&LIFE_ITEMS[x][4]!==LIFE_ITEMS[id][4]).length;
}
function lifeState(life){
 const {picks,slots}=life,board=Array(7).fill(null),mix=[0,0,0,0,0];
 let fun=0,links=0,airFun=0;
 for(const [i,id] of picks.entries()){
   const item=LIFE_ITEMS[id],a=item[6];
   if(a.cancel){mix[0]=0;fun-=airFun}
   if(a.f){mix[0]+=a.f;airFun+=item[3]}
   mix[1]+=a.m||0;mix[2]=a.d??mix[2];mix[3]+=a.k||0;mix[4]+=a.c||0;
   fun+=item[3];links+=lifeLinks(board,slots[i],id);board[slots[i]]=id;
 }
 fun+=links;
 const tons=Math.round(footprint(mix).total*100)/100,over=tons>LIFE_CAP,short=fun<LIFE_FUN;
 return {board,mix,fun,links,tons,over,short,won:!short&&!over};
}
function validLife(life){
 if(!life||!Number.isInteger(life.seed)||life.seed<0||life.seed>4294967295||
    !Array.isArray(life.picks)||!Array.isArray(life.slots)||life.picks.length!==7||life.slots.length!==7)return false;
 return life.picks.every((id,i)=>lifeOffers(life.seed,i).includes(id))&&new Set(life.slots).size===7&&life.slots.every(n=>Number.isInteger(n)&&n>=0&&n<7);
}
function lifeDraw(life,seed,rows,prior=-1,style=0){
 const state=lifeState(life),choices=life.picks.filter(id=>!life.picks.includes('saint')||!LIFE_ITEMS[id][6].f);
 const weights=taste(rows),rand=rng(seed),explore=rand()<.22;
 const votes=Array(8).fill(0);
 for(const id of choices){const item=LIFE_ITEMS[id];votes[item[5]]+=item[3]*(item[4]?1:1.3)}
 // Prefer the subject the player actually chose. Existing plays still influence the art.
 const odds=BASE.map((base,i)=>votes[base]*(i<8?.28:1)*(i===prior?0:1)*(explore?1:weights[i]));
 let cursor=rand()*odds.reduce((a,b)=>a+b,0);
 const art=odds.findIndex(w=>(cursor-=w)<0);
 return {art,style,mix:state.mix,seed,life};
}
