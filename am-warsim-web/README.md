# Warsim: Doom — Web Edition

Based on AM_Warsim Java source, preserving warrior ranges, weapon roll formulas, random enemy loadouts and armour degradation. Open index.html directly or use Live Server. No dependencies.

Basic, Heavy and Special use the original attackChoice * 2 threshold: higher choices are less accurate but do not increase damage. Leather degrades even on misses, as in Java. Protection is clamped at zero in this adaptation to avoid negative armour increasing damage. No luck stat is added because the source does not contain one.

The audio tracks are reused from Monster Battle (opening, Human, Orc, Elf, victory, defeat, hit, miss). Browser autoplay requires interaction; click the music button or select equipment to begin playback.

Run `node tests/combat.test.js` to simulate 1000 duels.
