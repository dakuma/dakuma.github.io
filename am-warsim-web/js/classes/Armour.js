class Armour {
  constructor(profile) {
    Object.assign(this, profile);
    this.maxProtection = this.protection;
  }

  reduce(damage) {
    return Math.max(0, damage - Math.trunc(this.protection / 10));
  }

  degrade(damage) {
    let loss = 0;
    if (this.name === 'Leather') {
      loss = 1 + Math.trunc(damage / 10);
    } else if (this.name === 'Chainmail' && damage >= 50) {
      loss = randomInt(5, 14);
    } else if (this.name === 'Platemail' && damage >= 75) {
      loss = randomInt(9, 28);
    }
    this.protection = Math.max(0, this.protection - loss);
  }
}
