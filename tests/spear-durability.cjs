const assert=require('node:assert/strict');
const {Game,SPEAR_DRAIN_CHANCE,SPEAR_DURABILITY_STEP,SPEAR_DPS_PER_PICKUP}=require('../survival.js');
const Story=require('../story-campaign.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
function game(rank=7){const g=new Game(()=>.99);g.start({mode:'survival'});g.arena={...g.arena,obstacles:[]};Object.assign(g.player,{x:1000,y:1000,weapon:'spear',angle:0,hp:50,invincible:999});g.weaponLevels.spear=rank;g.queue=['crab'];g.spawnTimer=999;g.xpNeeded=1e9;g.powers.freeze=999;g.refreshStats();return g;}
function pickup(g,id='spear'){g.addDrop(id,g.player.x,g.player.y);assert(g.pickup());}
function foe(g,dx=150,dy=-54){assert(g.spawn('corruptedHen'));const e=g.enemies.at(-1);Object.assign(e,{x:g.player.x+dx,y:g.player.y+dy,warmup:0,hp:10000,maxHp:10000,xp:0});return e;}
function advance(g,seconds){for(let t=0;t<seconds-1e-8;t+=1/120)g.update(Math.min(1/120,seconds-t));}
near(SPEAR_DRAIN_CHANCE,.15);assert.equal(SPEAR_DURABILITY_STEP,5);assert.equal(SPEAR_DPS_PER_PICKUP,10);
// Exact RNG boundary applies only after confirmed direct damage, with 1 HP at VII and no drain at lower ranks.
for(const [rank,roll,healed]of [[7,.149999,1],[7,.15,0],[7,.99,0],[6,0,0]]){const g=game(rank);const e=foe(g);g.random=()=>roll;g.fire();advance(g,.3);near(g.player.hp,50+healed);assert(e.hp<e.maxHp);}
const chance=game(),b={spearVII:true,spearDrainHP:1},e={hp:9,objective:false};let healed=0;
for(let i=0;i<10000;i++){chance.player.hp=50;chance.random=()=>(i+.5)/10000;chance.spearImpact(b,e,10);healed+=chance.player.hp-50;}assert.equal(healed,1500,'Drain chance is not exactly 15%');
const protectedHit=game();protectedHit.random=()=>{throw Error('Blocked hit rolled a drain');};protectedHit.spearImpact(b,{hp:10},10);near(protectedHit.player.hp,50);protectedHit.spearImpact(b,{hp:9,objective:true},10);near(protectedHit.player.hp,50);
// Durability begins only after VII; twenty genuine duplicates add 5% and 10 base DPS each, then stop.
const growth=game(6);pickup(growth);assert.equal(growth.weaponLevels.spear,7);near(growth.player.spearDurability,0);near(growth.player.damage,250);near(growth.spearStyle().glow,0);
for(let i=1;i<=20;i++){pickup(growth);near(growth.player.spearDurability,i*5);near(growth.spearBonusDps,i*10);near(growth.player.damage,250+i*10);near(growth.player.hp,50);near(growth.player.maxHp,i===20?200:100);assert.equal(growth.player.spearBonusGranted,i===20);near(growth.spearDrainHP,i===20?2:1);}
near(growth.player.damage,450);near(growth.spearStyle().glow,14);assert.equal(growth.spearStyle().glowColor,'#f4cc63');
for(let i=0;i<3;i++)pickup(growth);near(growth.player.spearDurability,100);near(growth.spearBonusDps,200);near(growth.player.damage,450);near(growth.player.maxHp,200);near(growth.player.hp,110);
// The HP reward belongs to the run; swapping or re-equipping a dropped spear cannot farm progress or the bonus.
const swap=game();pickup(swap);near(swap.player.spearDurability,5);pickup(swap,'bow');swap.drops=[];pickup(swap);near(swap.player.spearDurability,5);near(swap.player.damage,260);
pickup(growth,'bow');near(growth.player.maxHp,200);growth.drops=[];pickup(growth);near(growth.player.maxHp,200);near(growth.player.damage,450);growth.beginWave();near(growth.player.spearDurability,100);near(growth.player.maxHp,200);growth.start({mode:'survival'});near(growth.player.spearDurability,0);near(growth.player.maxHp,100);assert(!growth.player.spearBonusGranted);
// Fortified drain stays at 15%; elemental DOT/chain damage adds no independent healing.
const full=game();for(let i=0;i<20;i++)pickup(full);const target=foe(full);full.random=()=>.149999;full.fire();advance(full,.3);near(full.player.hp,52);assert(target.hp<target.maxHp);full.random=()=>.15;full.fire();advance(full,.3);near(full.player.hp,52);
full.collectWildcard('spearBurn');full.activateSpearCard('spearBurn');assert.equal(full.spearStyle().color,'#ff794a');assert.equal(full.spearStyle().glow,14);full.random=()=>.1;full.fire();advance(full,.3);near(full.player.hp,54);const before=full.player.hp;full.enemyTick(target,5);near(full.player.hp,before);
// In-flight damage, glow and healing retain their launch snapshot when a later pickup completes durability.
const snapshot=game();for(let i=0;i<19;i++)pickup(snapshot);snapshot.fire();const flying=snapshot.bullets[0];near(flying.damage,440);near(flying.spearDrainHP,1);near(flying.spearGlow,0);pickup(snapshot);near(snapshot.player.damage,450);snapshot.fire();near(snapshot.bullets.at(-1).damage,450);near(snapshot.bullets.at(-1).spearDrainHP,2);near(snapshot.bullets.at(-1).spearGlow,14);
// These optional player fields round-trip through Story checkpoints without re-awarding +100 max HP.
const storage={value:null,getItem(){return this.value;},setItem(_,v){this.value=v;}},store=new Story.Store(storage),saved=new Story.Game(()=>.5);saved.startStory(store);saved.weaponLevels.spear=7;Object.assign(saved.player,{spearDurability:100,spearBonusGranted:true,maxHp:200,hp:75});assert(store.checkpoint(saved));const resumed=new Story.Game(()=>.5);resumed.startStory(new Story.Store(storage),true);near(resumed.player.spearDurability,100);near(resumed.player.maxHp,200);near(resumed.player.hp,75);
const legacy=JSON.parse(storage.value);delete legacy.checkpoint.player.spearDurability;delete legacy.checkpoint.player.spearBonusGranted;storage.value=JSON.stringify(legacy);const old=new Story.Game(()=>.5);old.startStory(new Story.Store(storage),true);near(old.player.spearDurability,0);assert(!new Story.Store(storage).readOnly);
for(const [durability,bonus]of [[101,true],[-5,false],[50,true],[100,false],['100',true]]){const bad=JSON.parse(JSON.stringify(legacy));bad.checkpoint.player.spearDurability=durability;bad.checkpoint.player.spearBonusGranted=bonus;storage.value=JSON.stringify(bad);assert(new Story.Store(storage).readOnly);}
console.log('PASS: exact 15% direct-hit VII drain and 2 HP at full; blocked/lower-rank/DOT exclusion; twenty 5%/10-DPS duplicates, no upgrade healing, capped 450 base DPS and one-time +100 max HP; gold/element glow, swap/wave/reset behavior, launch snapshots and checkpoint compatibility/validation.');
