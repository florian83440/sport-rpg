<template>
  <div>
    <header class="top-bar" v-if="player">
      <div class="player-info">
        <span class="level-badge">Niv. {{ player.level }}</span>
        <span class="player-name">{{ player.name }}</span>
        <div class="currency-info">
          {{ formatNumber(player.gold) }} <img src="/assets/Coin.png" class="icon"> {{ formatNumber(player.sp) }} <img src="/assets/SP.png" class="icon">
        </div>
      </div>
      <div class="xp-bar-container">
        <div class="xp-bar" :style="{ width: player.xp.progressPercent + '%' }"></div>
      </div>

      <div class="stats-list">
        <div class="stat-item stat-str"><img src="/assets/FOR.png" class="icon"> {{ player.stats.str }} FOR</div>
        <div class="stat-item stat-end"><img src="/assets/END.png" class="icon"> {{ player.stats.end }} END</div>
        <div class="stat-item stat-agi"><img src="/assets/AGI.png" class="icon"> {{ player.stats.agi }} AGI</div>
        <div class="stat-item stat-wil"><img src="/assets/WIL.png" class="icon"> {{ player.stats.wil }} WIL</div>
        <div class="stat-item stat-prc"><img src="/assets/PRC.png" class="icon"> {{ player.stats.prc }} PRC</div>
      </div>
<!--      <button @click="handleLogout" class="logout-button ml-10">-->
<!--        Logout-->
<!--      </button>-->
    </header>

    <div v-else-if="!player && !loading" class="error-message">
      <p>Erreur: Données du personnage indisponibles. {{ error || 'Vérifiez la connexion.' }}</p>
    </div>

  </div>
</template>

<script>
import { getFullCharacterData, logoutUser } from '@/services/apiService';

export default {
  name: 'StatsAvatar',
  data() {
    return {
      player: null,
      loading: true,
      error: null,
    };
  },
  async created() {
    await this.loadCharacterData();
  },
  methods: {
    // Nouvelle méthode pour formater les grands nombres (Gold ou SP)
    formatNumber(num) {
      if (num === null || num === undefined) return 0;

      const absNum = Math.abs(num);

      if (absNum >= 1000000) {
        return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
      }
      if (absNum >= 1000) {
        return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      }
      return num.toString();
    },

    // ... (loadCharacterData reste inchangé)
    async loadCharacterData() {
      this.loading = true;
      this.error = null;
      try {
        this.player = await getFullCharacterData();
        // Le backend doit renvoyer les pourcentages XP, mais en attendant on calcule SP total pour l'affichage
        if (this.player && this.player.spPools) {
          this.player.sp = Object.values(this.player.spPools).reduce((sum, sp) => sum + sp, 0);
        }
      } catch (err) {
        console.error("Échec du chargement des stats:", err);
        this.error = "Token invalide ou serveur injoignable.";
        if (err.message && err.message.includes('Token')) {
          this.handleLogout();
        }
      } finally {
        this.loading = false;
      }
    },
    handleLogout() {
      logoutUser();
      this.$emit('logout');
    }
  }
}
</script>