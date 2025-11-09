<template>
  <section class="combat-section">
    <h3 class="tree-title stat-str-bg">⚔️ Zone de Combat</h3>

    <div v-if="!activeOpponent">
      <p class="combat-status">Déterminez votre adversaire et engagez le duel pour gagner des SP.</p>

      <div class="focus-gauge">
        <p>
          <i class="fas fa-eye"></i> Jauge de Focalisation (Prête à **{{ focusLevel }}%**)
        </p>
        <div class="focus-bar-container">
          <div class="focus-bar" :style="{ width: focusLevel + '%' }"></div>
        </div>
        <p v-if="focusLevel < 50" class="mt-15" style="font-size: 0.9em; color: var(--stat-str);">
          ⚠️ **Focus Faible :** Effectuez un Défi Quotidien (SP) pour accélérer le gain !
        </p>
      </div>

      <div
          v-for="opponent in opponents"
          :key="opponent.id"
          class="opponent-card mt-15"
      >
        <h3>
          <i :class="getDifficultyIcon(opponent.difficulty)"></i>
          {{ opponent.name }}
          <span :style="{ color: opponent.color, fontWeight: 'bold' }">({{ opponent.difficulty }})</span>
        </h3>

        <p class="opponent-stats">
          <span>PV: {{ opponent.health }}</span>
          <span>| Dégâts: {{ opponent.damage }}</span>
          <span class="reward">| Gain SP: {{ opponent.spReward }}</span>
        </p>

        <button
            class="challenge-button"
            :style="{ backgroundColor: opponent.color }"
            @click="startCombat(opponent)"
        >
          <i class="fas fa-fist-raised"></i> Défier {{ opponent.name }}
        </button>
      </div>
    </div>

    <div v-else>
      <CombatActive :opponent="activeOpponent" @combat-ended="resetCombat" />
    </div>

  </section>
</template>

<script>

import CombatActive from "@/views/CombatActive.vue";

export default {
  name: 'Combat',
  components: {
    CombatActive
  },
  data() {
    return {
      focusLevel: 75,
      activeOpponent: null,
      opponents: [
        { id: 1, name: 'La Flemme Déchaînée', difficulty: 'Facile', health: 100, damage: 5, spReward: 50, color: 'var(--stat-end)' },
        { id: 2, name: 'Le Bloqueur Mental', difficulty: 'Normal', health: 150, damage: 15, spReward: 120, color: 'var(--stat-agi)' },
        { id: 3, name: 'L\'Affliction d\'Inertie', difficulty: 'Élite', health: 300, damage: 30, spReward: 300, color: 'var(--stat-str)' },
      ]
    };
  },
  methods: {
    startCombat(opponent) {
      // 1. Stocke l'adversaire dans l'état, ce qui déclenche la vue de combat actif
      this.activeOpponent = opponent;
      // Optionnel : L'alerte devient inutile, car l'interface change.
      // alert(`Vous défiez ${opponent.name} ! Préparez-vous à concentrer votre énergie.`);
    },
    resetCombat() {
      // Appelé par CombatActive.vue à la fin du combat (victoire/défaite)
      this.activeOpponent = null;
      // Optionnel : Réinitialiser d'autres valeurs comme le focusLevel
      // this.focusLevel = 0;
    },
    getDifficultyIcon(difficulty) {
      switch (difficulty) {
        case 'Facile': return 'fas fa-leaf';
        case 'Normal': return 'fas fa-running';
        case 'Élite': return 'fas fa-skull-crossbones';
        default: return 'fas fa-question';
      }
    }
  }
}
</script>