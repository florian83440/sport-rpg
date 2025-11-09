<template>
  <section class="quests-section">
    <!-- Titre de la section des quêtes -->
    <h3 class="tree-title"><img :src="'/assets/Quest.png'" class="icon">Quêtes du jour ({{ completedQuests }}/{{ dailyQuests.length }})</h3>

    <div v-if="loading" class="loading-message">
      <!-- Loading message -->
      Chargement des quêtes depuis le Grimoire de la BDD...
    </div>

    <div v-else-if="error" class="error-message">
      <!-- Error message -->
      🚨 Erreur de communication : {{ error }}
    </div>

    <div v-else>
      <!-- Toast pour les messages de validation/erreur -->
      <div v-if="message.text" :class="['validation-toast', message.type]">
        {{ message.text }}
      </div>

      <!-- Liste des Quêtes -->
      <div class="quest-list">
        <div
            v-for="quest in dailyQuests"
            :key="quest.id"
            :class="['card', { 'completed': quest.completedToday }]"
        >
          <div class="quest-details">
            <!-- Détails de la quête -->
            <h4><img :src="'/assets/'+quest.category+'.png'" class="icon"> {{ quest.name }} ({{ quest.category }})</h4>
            <div>
              <p class="quest-description">
                {{quest.description}}
                <br>
                <i><b>Objectif</b></i> : {{quest.action}}
              </p>
              <div class="quest-rewards">
                <span><i><b>Récompenses</b></i> :&nbsp;</span>
                <span> {{ quest.baseReward.xp }}</span><img :src="'/assets/XP.png'" class="icon">
                <span> {{ quest.baseReward.sp }}</span><img :src="'/assets/'+quest.category+'-SP.png'" class="icon">

  <!--                <p v-if="quest.advReward.goal !== 'N/A'" class="reward-adv">-->
  <!--                  <span style="color: var(&#45;&#45;color-primary-accent); font-weight: bold;">Élite:</span>-->
  <!--                  +{{ quest.advReward.xp }} XP, +{{ quest.advReward.sp }} SP.-->
  <!--                </p>-->
  <!--                <p v-else-if="quest.advReward.bonus" class="reward-adv">-->
  <!--                  <span style="color: var(&#45;&#45;color-primary-accent); font-weight: bold;">Bonus Avancé:</span> {{ quest.advReward.bonus }}-->
  <!--                </p>-->
              </div>
            </div>
          </div>

          <!-- Bouton de validation simple (retire l'input de progression) -->
          <div class="validation-group">
            <button
                class="quest-start btn-main"
                @click="validateQuest(quest)"
                :disabled="quest.completedToday || isSubmitting"
            >
              {{ buttonText(quest) }}
            </button>
          </div>
        </div>
      </div>

      <!-- Section des Bonus de Jeu -->
      <h3 class="tree-title stat-agi-bg mt-15">✨ Bonus et Multiplicateurs</h3>
      <div class="quest-list">
        <div v-for="bonus in bonusEffects" :key="bonus.name" class="card quest-card">
          <div class="building-details">
            <h4>{{ bonus.name }} (Clé: {{ bonus.stat }})</h4>
            <p>Condition : {{ bonus.condition }}</p>
            <p class="reward">Effet : {{ bonus.effect }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
// Importation des fonctions API
import { getQuestTemplates, getGameBonuses, submitQuestProgress } from '@/services/apiService';

export default {
  name: 'Quetes',
  data() {
    return {
      dailyQuests: [],
      bonusEffects: [],
      loading: true,
      error: null,
      isSubmitting: false,
      // Message pour les toasts (Succès/Erreur)
      message: { text: null, type: null }
    };
  },
  computed: {
    completedQuests() {
      // Compte le nombre de quêtes marquées comme faites aujourd'hui
      return this.dailyQuests.filter(q => q.completedToday).length;
    }
  },
  async created() {
    // Lance le chargement des données au moment de la création du composant
    await this.loadQuestsAndBonuses();
  },
  methods: {
    buttonText(quest) {
      if (this.isSubmitting) return 'Validation en cours...';
      return quest.completedToday ? 'Déjà Complété' : 'Valider la Quête';
    },

    async loadQuestsAndBonuses() {
      this.loading = true;
      this.error = null;
      try {
        const [quests, bonuses] = await Promise.all([
          getQuestTemplates(),
          getGameBonuses()
        ]);

        this.dailyQuests = quests.map(q => ({
          ...q,
          // localProgress n'est plus nécessaire car la validation est simple
          localProgress: null
        }));

        this.bonusEffects = bonuses;

      } catch (err) {
        console.error("Échec du chargement des templates de jeu:", err);
        this.error = "Impossible de récupérer les quêtes. Le serveur est-il en ligne ?";
      } finally {
        this.loading = false;
      }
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

    /**
     * Valide une quête quotidiennement.
     * @param {object} quest - L'objet de quête à valider.
     */
    async validateQuest(quest) {
      if (quest.completedToday) return; // Empêche la re-validation

      this.isSubmitting = true;

      try {
        // APPEL API SIMPLIFIÉ: Seul questId est passé (conformément au backend)
        const result = await submitQuestProgress(quest.id);

        // Construction du message de succès
        let message = `🎉 Quête "${quest.name}" validée !`;
        message += ` Gains : +${result.xpGained} XP, +${result.spGained} ${quest.category.toUpperCase()}-SP.`;
        if (result.newLevel) {
          message += ` ⭐ Niveau ${result.newLevel} atteint !`;
        }
        this.showToast(message, 'success');

        // Mise à jour de l'état local après succès
        const index = this.dailyQuests.findIndex(q => q.id === quest.id);
        if (index !== -1) {
          this.dailyQuests[index].completedToday = true;
          // progressAchieved est mis à jour avec la valeur par défaut du backend
          this.dailyQuests[index].progressAchieved = result.progressAchieved || 1;
        }

      } catch (err) {
        const errorMessage = err.response?.data?.message || "Erreur de communication lors de la validation.";
        this.showToast(`Échec : ${errorMessage}`, 'error');
        console.error("Erreur de validation de quête:", err);
      } finally {
        this.isSubmitting = false;
      }
    }
  }
}
</script>