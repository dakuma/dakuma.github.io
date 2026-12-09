'use strict';

const $ = selector => document.querySelector(selector);
let battle;
let busy = false;

const timing = {
  windup: 650,
  reaction: 1100,
  recovery: 950
};

function wait(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function describeStats(profile) {
  return `HP ${profile.hp.join('–')} · STR ${profile.strength.join('–')} · DEX ${profile.dexterity.join('–')}`;
}

const groups = [
  ['warrior', '01 / Choose warrior', warriors, describeStats],
  ['weapon', '02 / Choose one weapon', weapons, x => `${x.damage} base damage · DEX cost ${x.cost}`],
  ['armour', '03 / Choose armour', armour, x => `${x.protection} protection · DEX cost ${x.cost}`]
];
function selection() {
  return groups.map(([key, , items]) => items[Number($(`input[name="${key}"]:checked`).value)]);
}
for (const [key, title, items, describe] of groups) {
  const field = document.createElement('fieldset');
  field.innerHTML = `
    <legend>${title}</legend>
    <div class="options">
      ${items.map((item, i) => `<label class="option">
        <input type="radio" name="${key}" value="${i}" ${i === 0 ? 'checked' : ''}>
        <span>
          <b>${item.icon}</b>
          <strong>${item.name}</strong>
          <em>${describe(item)}</em>
        </span>
      </label>`).join('')}
    </div>
  `;
  $('#choices').append(field);
}
function summary() {
  const [w, weapon, a] = selection();
  $('#summary').textContent = `${w.name} · ${describeStats(w)} · ${weapon.name} · ${a.name} (${a.protection} protection)`;
}
function log(message) {
  const li = document.createElement('li');
  li.textContent = message;
  $('#log').prepend(li);
}
function health(id, current, max) {
  $(id).max = max;
  $(id).value = current;
}
function render(status) {
  const p = battle.player;
  const e = battle.enemy;
  $('#playerName').textContent = p.warrior.name;
  $('#playerArt').textContent = p.hp ? '' : '💀';
  $('#enemyName').textContent = e.name;
  $('#enemyArt').textContent = e.hp ? '' : '💀';
  if (p.hp) {
    $('#playerArt').innerHTML = portrait(p, false);
  }
  if (e.hp) {
    $('#enemyArt').innerHTML = portrait(e, true);
  }
  health('#playerHP', p.hp, p.maxHP);
  health('#enemyHP', e.hp, e.maxHP);
  $('#playerStats').textContent = `${p.hp} / ${p.maxHP} HP · STR ${p.strength} · DEX ${p.dexterity}`;
  $('#enemyStats').textContent = `${e.hp} / ${e.maxHP} HP`;
  $('#equipment').textContent = `${p.weapon.icon} ${p.weapon.name} · ${p.armour.name} (${p.armour.protection} protection)`;
  $('#enemyInfo').textContent = `STR ${e.strength} · DEX ${e.dexterity} · ${e.weapon.name} · ${e.armour.name} (${e.armour.protection})`;
  $('#round').textContent = `ROUND ${battle.round}`;
  $('#status').textContent = status || battle.result || 'Choose your move';
  document.querySelectorAll('[data-move]').forEach(button => {
    button.disabled = busy || Boolean(battle.result);
  });
}
function start() {
  stopEffects();
  busy = false;
  const [w, weapon, a] = selection();
  battle = new Battle(new Warrior(w, weapon, a));
  $('#setup').hidden = true;
  $('#result').hidden = true;
  $('#game').hidden = false;
  $('#actions').innerHTML = [
    ['1', 'Basic attack', 'Best accuracy'],
    ['2', 'Heavy attack', 'Lower accuracy'],
    ['3', 'Special attack', 'Lowest accuracy']
  ].map(([id, name, detail]) => `
    <button data-move="${id}">
      ${name}
      <small>${detail}</small>
    </button>
  `).join('');
  $('#viewResult').hidden = true;
  $('#log').replaceChildren();
  log(`${battle.enemy.name} enters the arena!`);
  render();
  $('#actions button').focus();
}
function animate(el, name) {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
$('#loadout').addEventListener('change', () => {
  summary();
  startMusic();
});
$('#loadout').addEventListener('submit', event => {
  event.preventDefault();
  start();
  selectMusic(selection()[0]);
  startMusic();
});
$('#actions').addEventListener('click', async event => {
  const button = event.target.closest('[data-move]');
  if (!button || busy || !battle || battle.result) {
    return;
  }
  const encounter = battle;
  const move = button.dataset.move;
  busy = true;
  render('Your warrior prepares to attack…');
  await wait(timing.windup);
  if (battle !== encounter) {
    return;
  }
  encounter.playerTurn(move).forEach(log);
  playEffects(encounter.effects);
  render(encounter.result || 'Your move resolves…');
  {
    animate($('#playerArt'), 'lunge');
    if (encounter.effects.includes('hit')) {
      animate($('#enemyArt'), 'hit');
    }
  }
  await wait(timing.reaction);
  if (battle !== encounter) {
    return;
  }
  if (!encounter.result) {
    render(`${encounter.enemy.name} prepares to attack…`);
    await wait(timing.windup);
    if (battle !== encounter) {
      return;
    }
    encounter.enemyTurn().forEach(log);
    playEffects(encounter.effects);
    render(encounter.result || 'The enemy strikes!');
    animate($('#enemyArt'), 'lunge');
    if (encounter.effects.includes('hit')) {
      animate($('#playerArt'), 'hit');
    }
    await wait(timing.recovery);
    if (battle !== encounter) {
      return;
    }
  }
  busy = false;
  render();
  if (encounter.result) {
    showResult();
  }
});

function showResult() {
  const won = battle.enemy.hp === 0;
  const player = battle.player;
  const enemy = battle.enemy;
  const result = $('#result');
  result.classList.toggle('victory', won);
  result.classList.toggle('defeat', !won);
  $('#resultArt').textContent = won ? '🏆' : '💀';
  $('#resultTitle').textContent = won ? 'Victory!' : 'Defeat!';
  $('#resultMessage').textContent = won
    ? `${player.name} has defeated ${enemy.name}!`
    : `${enemy.name} has defeated your warrior. Rise and fight again!`;
  $('#resultStats').textContent = `${battle.round} rounds · ${player.hp} / ${player.maxHP} warrior HP · ${enemy.hp} / ${enemy.maxHP} enemy HP`;
  $('#game').hidden = true;
  result.hidden = false;
  selectMusic({ music: won ? 'assets/audio/victory.wav' : 'assets/audio/defeat.wav' });
  startMusic();
  $('#resultTitle').focus();
}

function returnToSetup() {
  battle = null;
  busy = false;
  stopEffects();
  $('#game').hidden = true;
  $('#result').hidden = true;
  $('#setup').hidden = false;
  summary();
  selectMusic({ music: 'assets/audio/opening.wav' });
  startMusic();
  $('input:checked').focus();
}

$('#playAgain').addEventListener('click', returnToSetup);
$('#reviewBattle').addEventListener('click', () => {
  $('#result').hidden = true;
  $('#game').hidden = false;
  $('#viewResult').hidden = false;
  $('#viewResult').focus();
});
$('#viewResult').addEventListener('click', showResult);
$('#restart').addEventListener('click', returnToSetup);
$('#back').addEventListener('click', returnToSetup);
summary();

// Music starts only after a user interaction (browser autoplay policy).
const music = $('#music');
const musicButton = $('#musicToggle');
let musicEnabled = true;
music.volume = 0.25;

// Switch tracks without restarting an unchanged theme or overriding mute.
function selectMusic(warrior) {
  if (music.getAttribute('src') === warrior.music) {
    return;
  }
  const wasPlaying = !music.paused;
  music.src = warrior.music;
  if (wasPlaying && musicEnabled) {
    startMusic();
  }
}

function startMusic() {
  if (musicEnabled) {
    music.play().then(() => {
      musicButton.textContent = 'Music: ON';
      musicButton.setAttribute('aria-pressed', 'true');
    }).catch(() => {
      musicButton.textContent = 'Music: OFF';
      musicButton.setAttribute('aria-pressed', 'false');
    });
  }
}

musicButton.addEventListener('click', () => {
  if (music.paused) {
    musicEnabled = true;
    musicButton.textContent = 'Music: ON';
    musicButton.setAttribute('aria-pressed', 'true');
    startMusic();
  } else {
    musicEnabled = false;
    music.pause();
    musicButton.textContent = 'Music: OFF';
    musicButton.setAttribute('aria-pressed', 'false');
  }
});

// Keep combat sounds independent of the background music.
const effectsButton = $('#effectsToggle');
const sounds = {
  hit: new Audio('assets/audio/hit.wav'),
  miss: new Audio('assets/audio/miss.wav')
};
let effectsEnabled = true;
let nextEffectTime = 0;
let effectTimers = [];
const activeSounds = new Set();

function playEffects(effects) {
  if (!effectsEnabled) {
    return;
  }
  for (const effect of effects) {
    const delay = Math.max(0, nextEffectTime - performance.now());
    nextEffectTime = performance.now() + delay + 270;
    const play = () => {
      if (!effectsEnabled) {
        return;
      }
      const sound = sounds[effect].cloneNode();
      sound.volume = 0.5;
      activeSounds.add(sound);
      sound.addEventListener('ended', () => {
        activeSounds.delete(sound);
      }, { once: true });
      sound.play().catch(() => {
        activeSounds.delete(sound);
      });
    };
    if (delay === 0) {
      play();
    } else {
      const timer = setTimeout(() => {
        effectTimers = effectTimers.filter(id => id !== timer);
        play();
      }, delay);
      effectTimers.push(timer);
    }
  }
}

function stopEffects() {
  effectTimers.forEach(timer => {
    clearTimeout(timer);
  });
  effectTimers = [];
  nextEffectTime = 0;
  activeSounds.forEach(sound => {
    sound.pause();
  });
  activeSounds.clear();
}

effectsButton.addEventListener('click', () => {
  effectsEnabled = !effectsEnabled;
  effectsButton.textContent = effectsEnabled ? 'Sound effects: on' : 'Sound effects: off';
  effectsButton.setAttribute('aria-pressed', String(effectsEnabled));
  if (!effectsEnabled) {
    stopEffects();
  }
});

function portrait(fighter, enemy) {
  const skin = { Human: '#cba88c', Orc: '#71924d', Elf: '#e0bf9f' }[fighter.name];
  const trim = enemy ? '#e36b63' : '#e5bd75';
  const metal = { Leather: '#76513d', Chainmail: '#77818a', Platemail: '#b2bcc8' }[fighter.armour.name];
  const ears = fighter.name === 'Human' ? '' : `<path d="M70 75 L43 53 L69 100 M130 75 L157 53 L131 100" fill="${skin}"/>`;
  const tusks = fighter.name === 'Orc' ? '<path d="M83 103 L79 84 L91 100 M117 103 L121 84 L109 100" fill="#efe2bc"/>' : '';
  const weapon = fighter.weapon.name === 'Axe'
    ? '<path d="M160 46 L190 25 L198 63 L164 78Z" fill="#b9c0ca"/>'
    : fighter.weapon.name === 'Spear'
      ? '<path d="M167 42 L179 5 L190 42 L179 60Z" fill="#c8d2dd"/>'
      : '<path d="M169 80 L169 25 L179 8 L189 25 L189 80Z" fill="#c8d2dd"/><path d="M155 82 H202" stroke="#e5bd75" stroke-width="8"/>';
  return `<svg viewBox="0 0 220 240" aria-hidden="true">
    <ellipse cx="110" cy="220" rx="75" ry="12" fill="#08090d" opacity=".8"/>
    <g transform="${enemy ? 'translate(220 0) scale(-1 1)' : ''}">
      <path d="M73 110 L42 143 L35 209 L112 194 L155 216 L150 130Z" fill="${enemy ? '#492025' : '#263d4d'}" stroke="${trim}" stroke-width="2"/>
      <path d="M78 157 L70 213 M124 157 L135 213" stroke="#34333b" stroke-width="26" stroke-linecap="round"/>
      <path d="M62 113 L43 155 M135 113 L169 135" stroke="${metal}" stroke-width="24" stroke-linecap="round"/>
      <path d="M66 105 L134 105 L145 160 L100 180 L55 160Z" fill="${metal}" stroke="${trim}" stroke-width="3"/>
      <path d="M59 151 H141" stroke="#25232a" stroke-width="10"/>
      <rect x="94" y="145" width="14" height="13" fill="${trim}"/>
      ${ears}<ellipse cx="100" cy="79" rx="31" ry="37" fill="${skin}"/>
      <path d="M65 75 Q62 33 100 29 Q138 33 135 75 L118 61 L82 61Z" fill="#343a43" stroke="${trim}" stroke-width="3"/>
      <path d="M79 77 L94 81 M106 81 L121 77" stroke="${enemy ? '#ff303e' : '#25232a'}" stroke-width="5"/>
      <path d="M88 100 H112" stroke="#382a26" stroke-width="3"/>${tusks}
      <path d="M179 34 L179 172" stroke="#866348" stroke-width="9"/>${weapon}
      <circle cx="169" cy="135" r="10" fill="${skin}"/>
    </g>
  </svg>`;
}
