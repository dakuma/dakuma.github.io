class Weapon {
  constructor(profile) {
    Object.assign(this, profile);
  }

  hitThreshold(warrior, move) {
    return this.threshold + this.cost - Math.trunc(warrior.dexterity / 10)
      + Math.trunc(warrior.armour.cost / 10) + move * 2;
  }

  strike(warrior, move) {
    const roll = randomInt(1, this.roll);
    if (roll < this.hitThreshold(warrior, move)) {
      return 0;
    }
    return this.damage + Math.trunc(warrior.strength / this.divisor)
      + randomInt(0, this.bonus);
  }
}
