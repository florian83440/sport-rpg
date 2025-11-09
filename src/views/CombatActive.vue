<template>
  <div>
    <div class="combat-status">
      <p v-if="combatStatus === 'active'">Tour {{ currentTurn }} : **Combat contre {{ opponent.name }}**</p>
      <p v-else-if="combatStatus === 'win'" class="stat-end">VICTOIRE ! Vous avez gagné {{ opponent.spReward }} SP !</p>
      <p v-else-if="combatStatus === 'loss'" class="stat-str">DÉFAITE. Vos blessures vous ralentissent.</p>
    </div>

    <div class="battle-area">

      <div class="combatant player-side">
        <p class="class-title">Votre Aventurier (Lvl 15)</p>
        <div class="health-bar-container">
          <div class="health-bar" :style="{ width: playerHealthRatio + '%' }"></div>
        </div>
        <p class="health-value">{{ playerCurrentHP }} / {{ playerMaxHP }} HP</p>
      </div>

      <div class="combatant opponent-side mt-15">
        <div class="opponent-card">
          <div class="opponent-details">
            <h3>{{ opponent.name }}</h3>
            <div class="health-bar-container">
              <div class="health-bar stat-str-bg" :style="{ width: opponentHealthRatio + '%' }"></div>
            </div>
            <p class="health-value">{{ opponentCurrentHP }} / {{ opponentMaxHP }} HP</p>
          </div>
        </div>
      </div>
    </div>

    <div class="focus-gauge mt-15">
      <p>
        <i class="fas fa-eye"></i> Jauge de Focalisation (Compétence Active : **Fracassement Brutal**)
      </p>

      <div class="focus-bar-container">
        <div class="focus-bar" :style="{ width: focusRatio + '%' }"></div>
      </div>
    </div>

    <button
        class="challenge-button stat-agi-bg"
        @click="useActiveSkill"
        :disabled="!isSkillReady || combatStatus !== 'active'"
        :class="{ 'disabled': !isSkillReady || combatStatus !== 'active' }"
    >
      <i class="fas fa-bolt"></i>
        {{ isSkillReady ? `UTILISER LA COMPÉTENCE SPÉCIALE` : `FOCUS (${ Math.floor(focusRatio) }%)` }}
    </button>

    <div class="combat-log mt-15">
      <h4>Historique des Actions</h4>
      <div v-for="(log, index) in combatLogs" :key="index" :class="log.type">
        {{ log.message }}
      </div>
    </div>

    <button
        v-if="combatStatus !== 'active'"
        class="challenge-button mt-15"
        @click="$emit('combat-ended')"
    >
      <i class="fas fa-undo"></i> RETOURNER À LA SÉLECTION
    </button>

  </div>
</template>

<script>
export default {
  // Reçoit l'adversaire sélectionné de Combat.vue
  props: ['opponent'],

  data() {
    return {
      combatStatus: 'active', // Commence toujours en actif
      currentTurn: 0,

      // État du combat (initialisé avec les stats de l'adversaire)
      playerCurrentHP: 850,
      playerMaxHP: 1000,
      opponentCurrentHP: this.opponent.health,
      opponentMaxHP: this.opponent.health,

      focusCurrent: 0,
      focusRequired: 100,
      focusGainRate: 1.5,

      combatLogs: [{ type: 'action', message: `Début du duel contre ${this.opponent.name}.` }]
    };
  },
  computed: {
    playerHealthRatio() { return (this.playerCurrentHP / this.playerMaxHP) * 100; },
    opponentHealthRatio() { return (this.opponentCurrentHP / this.opponentMaxHP) * 100; },
    focusRatio() { return (this.focusCurrent / this.focusRequired) * 100; },
    isSkillReady() { return this.focusCurrent >= this.focusRequired; }
  },
  mounted() {
    // Démarre la boucle de combat dès que le composant est monté
    this.runCombatLoop();
  },
  methods: {
    runCombatLoop() {
      if (this.combatStatus === 'active') {
        this.currentTurn++;
        this.advanceFocus();

        // Logique de combat simplifiée
        this.opponentCurrentHP -= 50;
        this.playerCurrentHP -= this.opponent.damage;

        this.combatLogs.unshift({ type: 'player-action', message: `Vous attaquez, -50 PV à ${this.opponent.name}.` });
        this.combatLogs.unshift({ type: 'opponent-action', message: `${this.opponent.name} attaque, -${this.opponent.damage} PV !` });

        // Vérification de fin
        if (this.opponentCurrentHP <= 0) {
          this.combatStatus = 'win';
          this.combatLogs.unshift({ type: 'win', message: `VICTOIRE ! Gain de ${this.opponent.spReward} SP.` });
        } else if (this.playerCurrentHP <= 0) {
          this.combatStatus = 'loss';
          this.combatLogs.unshift({ type: 'loss', message: 'Défaite. Vous avez besoin de repos.' });
        }

        if (this.combatStatus === 'active') {
          setTimeout(this.runCombatLoop, 2000); // Prochain tour dans 2 secondes
        }
      }
    },
    advanceFocus() {
      const baseGain = 5;
      this.focusCurrent += baseGain * this.focusGainRate;

      if (this.focusCurrent >= this.focusRequired) {
        this.focusCurrent = this.focusRequired;
        this.combatLogs.unshift({ type: 'info', message: 'Focalisation Max ! Compétence Active prête !' });
      }
    },
    useActiveSkill() {
      if (this.isSkillReady) {
        this.combatLogs.unshift({ type: 'special', message: `▶️ COMPÉTENCE SPÉCIALE UTILISÉE ! ` });
        this.opponentCurrentHP -= 150; // Gros dégât
        this.focusCurrent = 0;
      }
    }
  }
}
</script>

<style scoped>
/* Les styles spécifiques de combat (logs, barres de vie) doivent être ici ou dans Combat.css */

/* ... (Insérer les styles de combat de la réponse précédente ici si vous n'avez pas de fichier Combat.css dédié) ... */
</style>