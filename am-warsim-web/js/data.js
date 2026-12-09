const warriors = [
  { name: 'Human', icon: '⚔️', hp: [80, 279], strength: [75, 174], dexterity: [50, 99], music: 'assets/audio/human.wav' },
  { name: 'Orc', icon: '🪓', hp: [80, 279], strength: [75, 224], dexterity: [50, 149], music: 'assets/audio/orc.wav' },
  { name: 'Elf', icon: '🏹', hp: [80, 179], strength: [75, 174], dexterity: [200, 299], music: 'assets/audio/elf.wav' }
];

const weapons = [
  { name: 'Sword', icon: '⚔️', damage: 50, cost: 10, threshold: 50, roll: 100, divisor: 12, bonus: 4 },
  { name: 'Spear', icon: '🔱', damage: 75, cost: 15, threshold: 54, roll: 97, divisor: 10, bonus: 14 },
  { name: 'Axe', icon: '🪓', damage: 140, cost: 25, threshold: 59, roll: 94, divisor: 8, bonus: 19 }
];

const armour = [
  { name: 'Leather', icon: '🟤', protection: 50, cost: 10 },
  { name: 'Chainmail', icon: '⛓️', protection: 75, cost: 20 },
  { name: 'Platemail', icon: '🛡️', protection: 100, cost: 30 }
];
