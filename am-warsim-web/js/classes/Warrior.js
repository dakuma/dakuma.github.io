class Warrior {
  constructor(profile, weapon, protection) {
    this.warrior = profile;
    this.name = profile.name;
    this.maxHP = randomInt(...profile.hp);
    this.hp = this.maxHP;
    this.strength = randomInt(...profile.strength);
    this.dexterity = randomInt(...profile.dexterity);
    this.weapon = new Weapon(weapon);
    this.armour = new Armour(protection);
  }

  takeDamage(damage) {
    this.hp = Math.max(0, this.hp - damage);
  }
}
