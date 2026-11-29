/* Copyright (c) 2026 Authentically Belize Movement. See LICENSE. */
(() => {
  'use strict';
  const { WEAPONS, PERKS, POWERS } = SurvivalCore;
  const $ = id => document.getElementById(id);
  const powerArt = ARENA_READY.powers;
  function icon(ctx, images, file, x, y, size) {
    ctx.drawImage(images[file], x - size / 2, y - size / 2, size, size);
  }
  window.SurvivalUI = {
    powerArt,
    options() { return { arena: $('arenaSelect').value, mode: $('modeSelect').value }; },
    draw(game, ctx, images) {
      if (game.transformRemaining > 0) {
        ctx.fillStyle = '#001b15aa'; ctx.fillRect(0, 0, SurvivalCore.W, SurvivalCore.H);
      }
      if (game.player.weapon === 'drum' && game.drumCharge > 0) {
        ctx.save(); ctx.strokeStyle = '#ffe39888'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.arc(game.player.x, game.player.y, game.drumRadius(game.drumCharge), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (const h of game.hazards) {
        const warning = h.delay > 0;
        ctx.save(); ctx.strokeStyle = h.color; ctx.fillStyle = h.color + (warning ? '22' : '60'); ctx.lineWidth = warning ? 2 : 4;
        if (warning) ctx.setLineDash([9, 5]);
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (warning) { ctx.setLineDash([]); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - h.delay / h.warning)); ctx.stroke(); }
        ctx.restore();
      }
      for (const c of game.clouds) { ctx.save(); ctx.globalAlpha = .2; ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      for (const f of game.flashes) {
        ctx.save(); ctx.globalAlpha = Math.min(.9, f.life * 4);
        if (f.kind === 'shock') {
          ctx.strokeStyle = '#e8f5ff'; ctx.lineWidth = 3; ctx.shadowColor = '#82baff'; ctx.shadowBlur = 12;
          ctx.beginPath(); f.points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
        } else if (f.kind === 'explosion') {
          const frames = ARENA_READY.weapons.cohune.impactFrames;
          const image = frames[Math.min(frames.length - 1, Math.floor((.5 - f.life) / .5 * frames.length))];
          icon(ctx, images, image, f.x, f.y, f.r * 2);
          ctx.fillStyle = '#ffbc6133'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        } else if (f.kind === 'clawRush') {
          ctx.translate(f.x, f.y); ctx.rotate(f.angle); ctx.strokeStyle = f.color; ctx.lineWidth = 3;
          for (const offset of [0, 8, 16]) { ctx.beginPath(); ctx.arc(-f.r - offset, 0, f.r, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
        } else if (['drumCalm', 'drumBeat', 'drumFinal'].includes(f.kind)) {
          const progress = 1 - f.life / f.duration, calm = f.kind === 'drumCalm', final = f.kind === 'drumFinal';
          ctx.strokeStyle = f.color; ctx.lineWidth = calm ? 2 : final ? 22 : 5; ctx.shadowColor = f.color; ctx.shadowBlur = calm ? 5 : 16;
          ctx.globalAlpha = Math.max(0, (1 - progress) * (calm ? .65 : .9));
          const radius = Math.max(1, f.r * progress);
          ctx.beginPath(); ctx.arc(f.x, f.y, radius, 0, Math.PI * 2); ctx.stroke();
          if (final) {
            ctx.lineWidth = 3;
            for (const offset of [-32, 32]) { ctx.beginPath(); ctx.arc(f.x, f.y, Math.max(1, radius + offset), 0, Math.PI * 2); ctx.stroke(); }
          }
        } else if (f.kind === 'obsidianBurst') {
          const progress = 1 - f.life / .6; ctx.strokeStyle = '#ead8ff'; ctx.fillStyle = '#ac72da'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r * progress, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < 10; i++) { const angle = i * Math.PI / 5; ctx.save(); ctx.translate(f.x + Math.cos(angle) * f.r * progress, f.y - 20 + Math.sin(angle) * f.r * progress); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-5,-3); ctx.lineTo(-2,0); ctx.lineTo(-5,3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        } else if (f.kind === 'spearWind') {
          ctx.translate(f.x,f.y); ctx.rotate(f.angle); ctx.strokeStyle = f.color; ctx.lineWidth = 2;
          for (const offset of [-14,0,14]) { ctx.beginPath(); ctx.moveTo(-30,offset); ctx.quadraticCurveTo(0,offset-15,25,offset); ctx.stroke(); }
        } else if (f.kind === 'melt') {
          const progress = 1 - f.life / .8;
          ctx.fillStyle = '#0a3625'; ctx.strokeStyle = '#66ffc0'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(f.x, f.y + 5, f.r * (1 + progress * .4), f.r * .35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(f.x - 12 + i * 12, f.y - progress * 50); ctx.quadraticCurveTo(f.x + 7 + i * 10, f.y - progress * 50 - 12, f.x - 5 + i * 12, f.y - progress * 50 - 24); ctx.stroke(); }
        } else if (f.kind === 'nuke') {
          ctx.fillStyle = '#ffdf9a'; ctx.globalAlpha = Math.min(.5, f.life * .65); ctx.fillRect(0, 0, SurvivalCore.W, SurvivalCore.H);
        } else {
          ctx.strokeStyle = f.color; ctx.lineWidth = 4; ctx.beginPath();
          if (f.arc === null || f.arc === undefined) ctx.arc(f.x, f.y, f.r * (1 - f.life / .8), 0, Math.PI * 2);
          else ctx.arc(f.x, f.y, f.r, f.arc - Math.PI * 70 / 360, f.arc + Math.PI * 70 / 360);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const e of game.enemies) if (!e.dead && (e.statuses?.spearBurn || e.statuses?.spearPoison)) {
        ctx.save(); ctx.fillStyle = e.statuses.spearBurn ? '#ff9144' : '#9bdf63'; ctx.globalAlpha = .7;
        for (let i = 0; i < 3; i++) { const phase = (game.time * .8 + i / 3) % 1; ctx.beginPath(); ctx.arc(e.x - 10 + i * 10,e.y - 12 - phase * 30,Math.max(1,4 * (1-phase)),0,Math.PI*2); ctx.fill(); }
        ctx.restore();
      }
      for (const d of game.drops) {
        if (d.kind === 'health') {
          ctx.save(); ctx.shadowColor = '#ff4a55'; ctx.shadowBlur = 7; ctx.fillStyle = '#c62c39'; ctx.beginPath(); ctx.arc(d.x,d.y,6,0,Math.PI*2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#ffbfc3'; ctx.beginPath(); ctx.arc(d.x-1.5,d.y-2,2,0,Math.PI*2); ctx.fill(); ctx.restore(); continue;
        }
        const w = SurvivalCore.weapon(d.id), color = d.kind === 'relic' ? SurvivalCore.SPEAR_CARDS[d.id]?.color || (d.id === 'ultimateDrum' ? '#ffe197' : '#79ffc5') : d.kind === 'power' ? POWERS[d.id].color : '#ffe199';
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(d.x, d.y + 9, 25, 12, 0, 0, Math.PI * 2); ctx.stroke();
        if (d.kind === 'boot') icon(ctx, images, SurvivalCore.BOOT_ICON, d.x, d.y - 18, 52);
        else if (d.kind === 'weapon') { ctx.save(); if (d.id === 'spear') { const style = game.spearStyle(); ctx.filter = style?.filter || 'none'; ctx.shadowColor = style?.glowColor || style?.color || '#f4cc63'; ctx.shadowBlur = style?.glow || 0; } icon(ctx, images, ARENA_READY.weapons[d.id].pickup, d.x, d.y - 14, 48); ctx.restore(); }
        else if (d.kind === 'relic' && SurvivalCore.SPEAR_CARDS[d.id]) { ctx.save(); ctx.filter = SurvivalCore.SPEAR_CARDS[d.id].filter; icon(ctx,images,ARENA_READY.weapons.spear.pickup,d.x,d.y-18,56); ctx.restore(); }
        else if (d.kind === 'relic') icon(ctx, images, d.id === 'ultimateDrum' ? SurvivalCore.DRUM_ICON : SurvivalCore.JADE_ICON, d.x, d.y - 18 + Math.sin(game.time * 3) * 3, 56);
        else if (powerArt[d.id]) icon(ctx, images, d.id === 'doubleXP' ? SurvivalCore.TRIPLE_XP_ICON : powerArt[d.id].pickup, d.x, d.y - 14 + Math.sin(game.time * 3 + d.x) * 3, 48);
        else { ctx.fillStyle = color; ctx.font = 'bold 24px Arial'; ctx.textAlign = 'center'; ctx.fillText('✦', d.x, d.y); }
        const nearby = Math.hypot(d.x - game.player.x, d.y - game.player.y) <= 50;
        if (nearby || d.boss) {
          const cardName = SurvivalCore.SPEAR_CARDS[d.id]?.name.toUpperCase() || (d.id === 'ultimateDrum' ? 'GOLDEN DRUM' : 'JADE SKULL');
          const text = d.kind === 'boot' ? 'DUENDE BOOTS ' + SurvivalCore.WEAPON_RANKS[(d.rank || 2) - 1] + ' · ' + (d.rank || 2) + '× dash' : d.kind === 'relic' ? cardName + (game.wildcards.includes(d.id) ? ' · Use your saved card first' : game.wildcards.length >= SurvivalCore.WILDCARD_CAPACITY ? ' · Tool belt full' : ' · Wildcard') : d.kind === 'power' ? POWERS[d.id].name + (d.boss ? '' : ' · ' + Math.ceil(d.life) + 's') : (nearby ? 'PICK UP · ' : '') + w.name + (d.id === 'spear' && game.player.weapon === 'spear' && game.weaponLevels.spear >= 7 && game.player.spearDurability < 100 ? ' · +' + SurvivalCore.SPEAR_DURABILITY_STEP + '% DUR / +10 base DPS' : '') + ' · ' + Math.max(0, d.life).toFixed(1) + 's';
          ctx.font = '13px Arial'; ctx.textAlign = 'center'; const width = ctx.measureText(text).width + 16;
          ctx.fillStyle = '#092119ee'; ctx.fillRect(d.x - width / 2, d.y + 23, width, 22); ctx.fillStyle = color; ctx.fillText(text, d.x, d.y + 39);
        }
      }
    },
    drawPlayer(game, ctx, images, height) {
      const p = game.player;
      if (game.corruptedRemaining > 0 || game.transformRemaining > 0) {
        const changing = game.transformRemaining > 0, progress = changing ? 1 - game.transformRemaining / SurvivalCore.JADE_TRANSFORM_SECONDS : 1;
        ctx.save(); ctx.strokeStyle = '#71ffc2'; ctx.shadowColor = '#22ff9a'; ctx.shadowBlur = 13; ctx.lineWidth = 2;
        ctx.fillStyle = '#21ff9a22'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 5, 32 + progress * 12, 15 + progress * 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Jade fractures and rising spirit motes preserve Joe's complete original animation.
        ctx.beginPath(); ctx.moveTo(p.x - 9, p.y - height * .65); ctx.lineTo(p.x + 3, p.y - height * .5); ctx.lineTo(p.x - 4, p.y - height * .4); ctx.lineTo(p.x + 8, p.y - height * .27); ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const phase = (game.time * .45 + i / 7 + progress) % 1, angle = i * 2.4;
          const x = p.x + Math.cos(angle) * (24 + phase * 18), y = p.y - phase * height;
          ctx.fillStyle = '#a1ffd6'; ctx.fillRect(x, y, 3, 6);
        }
        if (changing) { ctx.globalAlpha = progress; icon(ctx, images, SurvivalCore.JADE_ICON, p.x, p.y - height - 40, 58); ctx.globalAlpha = 1; }
        ctx.shadowBlur = 0; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#baffdf';
        ctx.fillText(changing ? 'CORRUPTED JOE · AWAKENING' : 'CORRUPTED JOE · ' + Math.ceil(game.corruptedRemaining) + 's', p.x, p.y - height - (changing ? 78 : 12));
        ctx.restore();
      }
      const effects = [p.venomTime > 0 ? 'VENOM' : '', p.slowTime > 0 ? 'SLOWED' : '', game.enemies.some(e => !e.dead && e.action === 'attached') ? 'LATCHED · DASH' : ''].filter(Boolean);
      if (effects.length) { ctx.save(); ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd898'; ctx.fillText(effects.join(' · '), p.x, p.y - height - 12); ctx.restore(); }
      if (game.active('shield')) {
        const frames = ARENA_READY.powers.shield.bubbleFrames;
        ctx.save(); ctx.globalAlpha = .55; ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(images[frames[Math.floor(game.time * 8) % frames.length]], p.x - height * .58, p.y + 13 - height * 1.17, height * 1.16, height * 1.35);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.strokeStyle = '#b7fff2'; ctx.lineWidth = 2; ctx.fillStyle = '#77ffdd0a';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 13 - height / 2, height * .5, height * .62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    hud(game) {
      const w = SurvivalCore.weapon(game.player.weapon), rank = SurvivalCore.WEAPON_RANKS[game.weaponLevels[w.id] - 1], spearVII = w.id === 'spear' && game.weaponLevels.spear >= 7;
      const spearLabel = w.id === 'spear' ? (spearVII ? ' · DUR ' + game.player.spearDurability + '% · 15% DRAIN: ' + game.spearDrainHP + ' HP' : '') + (game.spearElement ? ' · ' + SurvivalCore.SPEAR_CARDS[game.spearElement].label + ' ' + Math.ceil(game.spearElementRemaining) + 's' : '') : '';
      $('weaponLabel').textContent = (spearVII ? 'Golden Fishing Spear' : w.name) + ' ' + rank + spearLabel + (w.id === 'drum' && game.drumEvolved ? ' · AWAKENED' : '') + (w.id === 'obsidian' && game.weaponLevels.obsidian >= 3 ? ' · SHARPNESS' + (game.weaponLevels.obsidian >= 7 ? ' · Special in ' + (10 - game.obsidianThrows % 10) : '') : '') + (w.wave ? game.weaponLevels.claw >= 3 ? ' · WAVES' : ' · Waves at III' : '') + (game.enduranceBonus ? ' · Endurance +' + Math.round(game.enduranceBonus*100) + '%' : ''); $('buildWeapon').textContent = (spearVII ? 'Golden Fishing Spear' : w.name) + ' ' + rank;
      $('buildStats').textContent = game.player.damage.toFixed(1) + ' damage · ' + (1 / game.player.interval).toFixed(2) + '/sec · Mobs ×' + game.waveMobMultiplier + ' · Spawn rate ×' + (1.5 ** game.difficultyTier()).toFixed(2) + (game.enduranceBonus ? ' · Endurance +' + Math.round(game.enduranceBonus*100) + '%' : '');
      $('activePowers').textContent = Object.entries(game.powers).map(([id, time]) => POWERS[id].name + ' ' + Math.ceil(time) + 's').join(' · ') || 'No temporary powers active';
      const owned = PERKS.filter(p => game.rank(p.id));
      $('buildPerks').replaceChildren(...owned.map(p => { const item = document.createElement('li'); item.textContent = p.name + ' ' + game.rank(p.id) + '/' + p.max; if (!game.compatible(p)) item.textContent += ' · dormant'; return item; }));
      $('buildEmpty').hidden = owned.length > 0; $('arenaName').textContent = game.arena.name + ' · ' + (game.totalWaves === SurvivalCore.SURVIVAL_WAVES ? 'Survival' : 'Arena Run');
      const d = game.drops.filter(d => d.kind === 'weapon' && Math.hypot(d.x - game.player.x, d.y - game.player.y) <= 36)[0];
      $('pickupHint').textContent = d ? game.commitWeapon && d.id !== game.commitWeapon ? 'Weapon locked by One Tool, One Path' : 'E · Pick up ' + SurvivalCore.weapon(d.id).name : 'E · Claim nearby weapon';
      for (const id of ['arenaSelect', 'modeSelect']) $(id).disabled = !['menu', 'victory', 'gameover'].includes(game.mode);
    },
    help: '<h2 id="overlayTitle">Find your build.</h2><div class="instructions"><p><strong>WASD / arrows:</strong> move. Mouse aims; hold left-click to attack. Space dashes; Esc pauses.</p><p><strong>E:</strong> collect a nearby weapon. Replaced weapons drop. A duplicate enhances up to VI (Drum of Calling, Obsidian and Fishing Spear reach VII); final-rank duplicates heal 10% max HP; extra Spear VII pickups first build durability to 100%. Ranks survive swapping. Floor weapons last five active seconds; intermission pauses their timer, and the next wave grants five seconds.</p><p><strong>Jaguar Spirit Claws:</strong> I–II swipe nearby enemies. At III, attacks launch full-width travelling claw waves that hit multiple mobs once each at full damage. IV–VI improve the wave. Double-click, right-click or press Q for Claw Rush: a protected charge through nearby mobs, dealing 2× damage once to each target. On touch, use CLAW RUSH. The rush has a six-second cooldown and stops at solid cover. Waves also respect cover. Harpy Eye, phantom shots, Overflow, poison and burn work with waves; extra piercing, ricochet and homing stay dormant.</p><p><strong>Spirit Drum evolution:</strong> a black, yellow-gold and white glowing drum is a separate rare relic, with the same 0.1% eligible-defeat chance and one-per-wave limit as Jade. Walk over it, equip Drum of Calling, then press R or tap EVOLVE. The form lasts only until this wave ends and doubles your normal pulse radius at any rank. Hold attack (mouse / aim-and-fire stick) to charge up to eight active seconds while beating; release early for a growing pulse, or release at eight seconds for the one-use finale. At six seconds, separate small blue waves slow nearby enemies by 75%. The final performance protects Joe, slows all mobs to 1% movement speed and makes nearby mobs dance. Its last beat clears active and queued non-boss mobs across the map, including alphas and broods; bosses survive at no more than 50% max HP. A surviving boss must still be defeated. The double radius remains until the wave ends; the ultimate cannot repeat from the same pickup. Drum VII also emits a small blue slowing pulse every two active seconds without needing the relic; it affects nearby movement only, ends outside its area, and does not deal damage. Obsidian and Fishing Spear also reach VII; the other weapons cap at VI.</p><p><strong>XP rewards:</strong> ordinary XP is blue; alpha rewards are green (at least 2× family XP, preserving larger existing rewards); boss rewards are purple (at least 3×). Memory Seeker stays at seven ranks: VI grants 2.5× and VII 3× every XP pickup, including Experience Bonus. The former Double Experience pickup now grants Triple Experience; it stacks with Memory Seeker. Boosted ordinary gems become green or purple as their reward rises. Minions drop 0.5 XP as little blue circles. Alphas and bosses have a separate 2% chance to drop an extra 5× XP long blue shard; minis cannot drop it. Floor powers and wildcards last 90 active seconds. Mahogany Skin reduces incoming damage by 10% per rank, to 60% at VI.</p><p><strong>Gems:</strong> choose perks with 1–3, or 4 after Grandma Knows Best. Maxed and incompatible choices are filtered. Owned incompatible perks become dormant. Selecting an upgrade grants 0.75s protection; Breathing Room grants 1.5s and knockback.</p><p><strong>Bosses:</strong> every five waves. Each boss guarantees one random weapon. Nine bosses rotate every five waves; Duende first appears at wave 20 with 5× health and rebalanced damage. Wave 40 is a two-Duende encounter that unlocks Dash III. From wave 45, scheduled boss waves contain two distinct guardians. After wave 50, other waves have a 20% chance of a surprise boss. Each guardian has its own health bar and weapon reward. Survival ends after wave 200.</p><p><strong>Common mobs:</strong> Grasshoppers, Corrupted Hens, Great-tailed Grackles, Howler Monkeys and Toads join Spiderlings, Sompopo Workers, Bee Swarms, Rootlings and Owl Shades as regular spawns. Grasshoppers and Toads leap; Hens peck; Grackles dive over cover; Monkeys throw corrupted fruit. Bees and Owl Shades also fly.</p><p><strong>Alphas:</strong> After wave 10, waves ending in 3, 6 and 9 draw from all twelve alpha types. Family variants have 6× ordinary family HP. Wave 23 introduces two; wave 33 introduces three; later encounters cap at four. Gold bars mark alphas. Dodge their warned heavy attacks. Armored Crab and Shadow Brute strikes leave a short damaging impact area. Chiwoj leaves slowing hair patches, ants bite or latch (dash to escape), and Centipedes/Tommy Goffs apply brief venom. All alphas produce smaller matching minis, capped at three per parent. Most summon through warned casts beginning after six active seconds; minis cannot summon more minis. Rot-Tapirs spit bile and break into exactly three mini tapirs. Jabiru-Reapers fly, dive and launch a destructible egg after 10 active seconds, then every 60; each egg arcs to the ground and hatches into a mini Jabiru five active seconds after landing, with at most three eggs launched per parent. Combat minis survive their parent and each drop 0.5 XP as a small blue circle before XP bonuses. Destroying an unhatched egg gives no XP. Minis grant no weapon/power drops. Clear surviving minis to finish the wave. Dashed ground circles warn before damage; solid filled circles are active hazards.</p><p><strong>Powers:</strong> walk over illustrated pickups. Shock chains through nearby enemies; Nuke clears the wave’s non-boss mobs, including alphas, minis, eggs and remaining mob spawns, plus hostile shots and danger areas. Bosses survive at no more than 50% max HP; wounded bosses are never healed. Repeated Nukes cannot kill a boss. Nuke appears 10% less often, without reducing other power drops. Elite rewards require an actual defeat. Weapon rewards require E. Every run starts with Joe’s Sling. Ordinary mobs have a 6% chance to drop any of the twelve weapons and a separate 4.025% chance to drop a power-up. Enemy projectiles travel 15% slower. Spear and Duende Staff hits each gain 15 base damage. Press E to collect one.</p><p><strong>Jade Skull:</strong> a rare carved jade idol inspired by Altun Ha’s Jade Head. Eligible non-boss defeats have a separate 0.1% drop chance, with at most one per wave. Walk over it to store one charge. Press G or tap its icon to awaken Corrupted Joe. Combat freezes during the 1.2-second transformation, then resumes for 30 seconds of invulnerability and 200% weapon damage. Touching Joe instantly melts ordinary mobs and alphas; bosses take continuous damage equal to current weapon DPS while in contact. Pausing and perk choices stop the timer. The form cannot stack. A spare Jade Skull may drop while it is active.</p><p><strong>Wildcard belt:</strong> four slots total, one card per type. Jade, Golden Drum and all four spear cards share these slots and stay saved across waves. Use a saved card before collecting another of that type; the duplicate stays on the board. A spare can be saved while its effect is active, but effects cannot stack. Golden Drum still ends at wave clear. Guardian Resonance now reaches VII: VI lasts 2.5× and VII lasts 3×, including Jade.</p><p><strong>Fishing Spear VII:</strong> the final rank turns golden, deals 250 base damage to its first target and pierces five targets total, with 15% damage falloff. Each direct damaging VII hit has a separate 15% chance to heal Joe for 1 HP, capped at his maximum HP. Damage-over-time and chain lightning do not roll draining. Extra VII pickups add 5% durability and 10 base DPS each. Twenty fill 100%, adding 200 base DPS (250 to 450 at the normal one throw/sec), a golden glow, 2 HP per successful drain at the same 15% chance, and +100 max HP once per run. Durability lasts through waves and weapon swaps without wearing down. Fortifying pickups replace the usual duplicate heal until 100%; capped duplicates then heal 10% max HP. The +100 expands the HP pool without refilling current HP. Element cards keep their colors and effects on the glowing spear. Piercing and Ricochet become dormant at VII because its direct-target limit is five. Other damage/rate/status perks still apply.</p><p><strong>Spear wildcards:</strong> Burn (Z), Wind (X), Electric (C), Poison (V), or tap the corresponding belt card. Equip any spear rank to activate; one element at a time. Each card replaces the previous element with 60 active seconds, lasting across waves and pausing with the game. Burn applies 20 damage/sec for 10 seconds to every directly struck survivor. Poison applies 12/sec for 15 seconds. Repeated hits refresh that status instead of adding copies. Wind pushes targets back (80 units, 40 for alphas, 20 for bosses), respecting ground cover. Electric chains from impacts using Shock’s 30 damage, 16-target, 130-unit links, at most once every 0.5s. Chain/status damage gives no extra drain. Launched spears retain their captured element; existing target statuses finish normally after replacement or expiry. The spear changes color for each element and returns to gold at VII after expiry. A separate 0.4% eligible-defeat roll chooses one card uniformly, capped at one spear-card drop per wave. Minis cannot drop them. Stored duplicates stay on the floor until used.</p><p><strong>Duende boots:</strong> defeat a Duende and collect its boot for Dash II, 2× distance. Defeat both Duendes in wave 40 and collect the new boot for Dash III, 3× distance and 1.1s recharge. Both phase through crowds; walls stop you.</p><p><strong>Obsidian:</strong> III adds a wider sharpness outline. At VII, every tenth primary throw kills its first target, attaches to another nearby visible mob and bursts after one second. The attached mob dies; nearby mobs lose 25% max HP. Bosses can be killed by the direct hits. Duplicate and Overflow shots do not count toward ten. Story shields still apply.</p><p><strong>Red pellets:</strong> each restores 5 HP. Waves randomly offer 1–10, usually one or two, up to 50 HP per wave. Full-health Joe leaves them on the ground; leftovers expire next wave.</p><p><strong>Cover:</strong> rocks and ruins block movement, shots and explosions. Open Jungle Clearing and Ceiba Grove Clearing are scrolling 2224 × 2224 fields in a 2400-square world. Ceiba Grove adds eight solid rock/log/stone-marker cover groups and three walkable puddles. Storms roll in on boss waves 10, 20, 30 and onward, then clear after the wave. Rain, clouds, distant lightning and optional thunder are atmosphere; enemy warning areas stay visible. Reduced motion removes animated rain and lightning. The four original maps retain their previous borders, walls and boulder collisions. Decorative terrain is not an additional hazard.</p><p>Survival has 200 waves. HP doubles at XP levels 10, 20, 30 and 40, capped at 16×. Ordinary damage grows gently through XP level 5, stays flat through 19, then increases 5% every five levels: 20, 25, 30 and onward. Wave growth cannot bypass this damage freeze. Ordinary projectiles hit harder than melee; Duende retains 5× HP with lower melee and projectile damage so a healthy Joe survives a hit in wave 20. Regular movement grows 20% per XP decade through level 40. All mobs, including charging alphas and bosses, move at most as fast as Joe’s current running speed; his upgrades and slows change that limit, while his dash does not. Attack speed caps at 2×, with at least 0.25s of warning. Crowd totals double from the next wave through level 30, capped at 8×. Base spawns are 25% more frequent. Spawn rate then increases 50% per tier through level 40, capped at 5.06× the faster baseline. Wave-based growth continues to wave 200. Existing enemies keep their health percentage. Warning arrivals, hitboxes, XP rewards and scheduled alpha counts retain their rules. Active enemies remain capped at 96, and bounded spawn batches wait for room. XP levels have no cap, and each later level requires more XP. Stackable perks gain another maximum rank in this release; unique perks stay at one. Once useful perks are maxed, Jungle Vitality always offers +5 permanent max HP and 25 healing. After wave 40, Endurance damage grows up to +100%. This test has 31 perks. Permanent unlocks, arena hazards and the remaining designs are future work.</p></div><button id="closeHelpButton" class="primary">Got it</button>'
  };
})();
