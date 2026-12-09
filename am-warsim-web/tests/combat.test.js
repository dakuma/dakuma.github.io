const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const files = ['data.js', 'utils.js', 'classes/Warrior.js', 'classes/Weapon.js', 'classes/Armour.js', 'classes/Battle.js'];
const context = vm.createContext({ assert, console });
const source = files.map(file => fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8')).join('\n');
vm.runInContext(source + `
  for (let i = 0; i < 1000; i++) {
    const battle = new Battle(new Warrior(pick(warriors), pick(weapons), pick(armour)));
    for (const fighter of [battle.player, battle.enemy]) {
      assert(fighter.hp >= fighter.warrior.hp[0] && fighter.hp <= fighter.warrior.hp[1]);
      assert(fighter.strength >= fighter.warrior.strength[0] && fighter.strength <= fighter.warrior.strength[1]);
      assert(fighter.dexterity >= fighter.warrior.dexterity[0] && fighter.dexterity <= fighter.warrior.dexterity[1]);
    }
    while (!battle.result && battle.round < 500) {
      battle.playerTurn(randomInt(1, 3));
      if (!battle.result) {
        battle.enemyTurn();
      }
      assert(battle.player.hp >= 0 && battle.enemy.hp >= 0);
      assert(battle.player.armour.protection >= 0 && battle.enemy.armour.protection >= 0);
    }
    assert(battle.result);
  }
  console.log('1000 simulated battles passed');
`, context);
