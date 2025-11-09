<template>
  <section class="challenges-section">
    <h3 class="tree-title"><img src="/assets/Home.png" class="icon"> Aperçu des Défis Quotidiens</h3>

    <div v-if="loading" class="loading-message">
      Chargement des défis en cours...
    </div>

    <div v-else-if="error" class="error-message">
      🚨 Erreur lors du chargement des défis : {{ error }}
    </div>

    <div v-else-if="totalChallenges === 0" class="no-challenges">
      Aucun défi quotidien disponible pour le moment.
    </div>

    <div v-else>
      <!-- Indicateur de progression global -->
      <div class="progress-container">
        <div class="progress-text">
          Progression : {{ completedChallenges }}/{{ totalChallenges }} défis complétés.
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" :style="progressStyle"></div>
        </div>
      </div>

      <!-- Liste des défis -->
      <div class="quest-list mt-15">
        <div
            v-for="quest in challenges"
            :key="quest.id"
            :class="['card', { 'completed': quest.completed, 'in-progress': !quest.completed }]"
        >
          <div class="quest-details">
            <h4>{{ quest.icon }} {{ quest.name }} ({{ quest.category }})</h4>
            <p>Objectif de Base : Atteindre <b>{{ parseInt(quest.goal) }} {{ quest.unit }}</b>.</p>
          </div>
        </div>
      </div>

      <p class="disclaimer">
        Consultez l'onglet "Quêtes" pour valider vos défis et obtenir vos récompenses !
      </p>
    </div>

  </section>
</template>

<script>
// IMPORTANT : Assurez-vous que le chemin d'importation vers apiService est correct
import { getQuestTemplates } from '@/services/apiService';

export default {
  name: 'Home',
  data() {
    return {
      challenges: [], // Données réelles chargées depuis l'API
      loading: true,
      error: null,
    };
  },
  computed: {
    totalChallenges() {
      return this.challenges.length;
    },
    completedChallenges() {
      // Utilise la propriété 'completed' mappée depuis 'completedToday'
      return this.challenges.filter(c => c.completed).length;
    },
    progressPercentage() {
      if (this.totalChallenges === 0) return 0;
      return (this.completedChallenges / this.totalChallenges) * 100;
    },
    progressStyle() {
      // Pour la barre de progression
      return {
        width: `${this.progressPercentage}%`
      };
    },
  },
  async created() {
    await this.loadChallenges();
  },
  methods: {
    /**
     * Charge les défis quotidiens depuis l'API.
     */
    async loadChallenges() {
      this.loading = true;
      this.error = null;
      try {
        // getQuestTemplates est supposé retourner un tableau d'objets Quête.
        const dailyQuests = await getQuestTemplates();

        // On mappe les données pour que 'completedToday' devienne 'completed',
        // ce qui est attendu par le template.
        this.challenges = dailyQuests.map(q => ({
          ...q,
          completed: q.completedToday
        }));

      } catch (err) {
        console.error("Échec du chargement des défis quotidiens:", err);
        this.error = "Impossible de récupérer les défis. Veuillez vérifier la connexion au serveur.";
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style scoped>
/* Définition des variables de couleur (pour la cohérence) */
:root {
}

</style>
