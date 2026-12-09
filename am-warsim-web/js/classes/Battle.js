class Battle {
  constructor(player) {
    this.player = player;
    this.enemy = new Warrior(pick(warriors), pick(weapons), pick(armour));
    this.round = 0;
    this.result = '';
    this.effects = [];
  }

  attack(attacker, defender, move, label) {
    this.effects = [];
    const damage = defender.armour.reduce(attacker.weapon.strike(attacker, move));
    const before = defender.armour.protection;
    defender.armour.degrade(damage);
    defender.takeDamage(damage);
    this.effects.push(damage > 0 ? 'hit' : 'miss');
    const messages = [damage > 0
      ? `${label} uses ${['', 'Basic', 'Heavy', 'Special'][move]}: ${damage} damage!`
      : `${label} misses!`];
    if (before !== defender.armour.protection) {
      messages.push(`${defender === this.player ? 'Your' : 'Enemy'} armour loses ${before - defender.armour.protection} protection.`);
    }
    if (defender.hp === 0) {
      this.result = defender === this.enemy ? 'Victory!' : 'Defeat!';
    }
    return messages;
  }

  playerTurn(move) {
    this.round++;
    return this.attack(this.player, this.enemy, Number(move), 'You');
  }

  enemyTurn() {
    return this.attack(this.enemy, this.player, randomInt(1, 3), 'Enemy');
  }
}
