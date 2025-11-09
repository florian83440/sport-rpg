<template>
  <section class="village-section">

    <!-- Toast pour les messages de validation/erreur -->
    <div v-if="message.text" :class="['validation-toast', message.type]">
      {{ message.text }}
    </div>

    <div v-if="loading" class="loading-message">
      Chargement de l'état du Village...
    </div>

    <div v-else-if="error" class="error-message">
      🚨 Erreur de chargement du Village : {{ error }}
    </div>

    <div v-else>
      <h3 class="tree-title">
        🏡 Aménagements (Base Niv. {{ currentBaseLevel }})
      </h3>

      <!-- Affichage de l'Or actuel -->
      <div class="resource-display">
        💰 Or Actuel : <b>{{ currentGold }}</b>
      </div>

      <div class="building-list">
        <div
            v-for="building in buildings"
            :key="building.id"
            :class="['card', {
                'is-locked': !building.unlocked,
                'is-max-level': building.level >= 5
            }]"
        >
          <span class="building-icon">{{ building.icon }}</span>
          <div class="building-details">
            <span v-if="!building.unlocked" class="lock-req"> [Base Niv. {{ building.baseReq }} Requis]</span>
            <h4>
              {{ building.name }} (Niv. {{ building.level }})
            </h4>
            <p>{{ building.function }}</p>
            <p class="reward">Bonus Passif : {{ building.passiveBonus }}</p>
          </div>

          <button
              v-if="building.unlocked"
              class="upgrade-button"
              @click="upgradeBuilding(building.id)"
              :disabled="building.level >= 5 || !canUpgrade(building) || isSubmitting"
          >
            {{ buttonText(building) }}
          </button>
          <button
              v-else
              class="upgrade-button locked"
              disabled
          >
            Verrouillé (Base Niv. {{ building.baseReq }})
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { getVillageData, upgradeBuilding } from '@/services/apiService';

export default {
  name: 'Village',
  data() {
    return {
      currentGold: 0,
      currentBaseLevel: 1,
      buildings: [],
      loading: true,
      error: null,
      isSubmitting: false,
      // Message pour les toasts (Succès/Erreur)
      message: { text: null, type: null }
    };
  },
  async created() {
    await this.loadVillageData();
  },
  methods: {
    /**
     * Texte affiché sur le bouton d'amélioration.
     */
    buttonText(building) {
      if (this.isSubmitting) return 'Opération en cours...';
      if (building.level >= 5) return 'Niveau Max';
      if (building.level === 0) return `Acheter (${building.cost} Or)`;

      // Vérifie si le joueur a assez d'or pour désactiver le bouton avant le clic
      if (this.currentGold < building.cost) return `Manque ${building.cost - this.currentGold} Or`;

      return `Améliorer (${building.cost} Or)`;
    },

    /**
     * Affiche un message temporaire (toast) à l'utilisateur.
     * @param {string} text - Le contenu du message.
     * @param {string} type - 'success' ou 'error'.
     */
    showToast(text, type = 'success') {
      this.message = { text, type };
      setTimeout(() => {
        this.message = { text: null, type: null };
      }, 5000);
    },

    async loadVillageData() {
      this.loading = true;
      this.error = null;
      try {
        const data = await getVillageData();

        this.currentBaseLevel = data.currentBaseLevel;
        this.buildings = data.buildings;
        this.currentGold = data.currentGold;

      } catch (err) {
        console.error("Échec du chargement des données du village:", err);
        this.error = "Token invalide ou serveur injoignable.";
      } finally {
        this.loading = false;
      }
    },
    canUpgrade(building) {
      // Vrai si déverrouillé, Or suffisant, et pas encore au niveau Max (Niv. 5)
      return building.unlocked &&
          this.currentGold >= building.cost &&
          building.level < 5;
    },
    async upgradeBuilding(id) {
      const building = this.buildings.find(b => b.id === id);

      if (!building || !this.canUpgrade(building)) {
        // Le texte du bouton est plus précis, mais ce contrôle de sécurité reste nécessaire
        this.showToast("Condition d'amélioration non remplie (Or ou Niveau Max).", 'error');
        return;
      }

      this.isSubmitting = true;

      try {
        const result = await upgradeBuilding(id);

        this.showToast(result.message, 'success');

        // Recharger toutes les données pour mettre à jour les niveaux, l'Or et les coûts
        await this.loadVillageData();

      } catch (err) {
        const errorMessage = err.response?.data?.message || "Erreur de communication lors de l'amélioration.";
        this.showToast(`Échec de l'amélioration : ${errorMessage}`, 'error');
        console.error("Erreur d'amélioration de bâtiment:", err);
      } finally {
        this.isSubmitting = false;
      }
    }
  }
}
</script>