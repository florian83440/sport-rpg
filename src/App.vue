<template>
  <div class="game-container">

    <!-- Affiche Login si non connecté OU si on est en train de vérifier le statut -->
    <Login v-if="!isLoggedIn && !authChecking" @login-success="handleLoginSuccess" />

    <div v-else-if="authChecking" class="loading-full-screen">
      <p>Vérification de la session en cours...</p>
    </div>

    <div v-else>

<!--      <div class="inactivity-alert">-->
<!--        <p>🚨 AFFLICTION DE L'INERTIE : Stagnation (72h). Malus XP -20% actif !</p>-->
<!--      </div>-->

      <StatsAvatar @logout="handleLogout" />
      <main id="app-content">
        <Home v-if="currentPage === 'accueil'" />
        <Village v-else-if="currentPage === 'village'" />
        <Combat v-else-if="currentPage === 'combat'" />
        <Quetes v-else-if="currentPage === 'quetes'" />
        <Arbres v-else-if="currentPage === 'arbres'" />
        <Avatar v-else-if="currentPage === 'avatar'" />
        <Equipement v-else-if="currentPage === 'equipement'" />
        <Boutique v-else-if="currentPage === 'boutique'" />
      </main>

      <Menu :current-page="currentPage" @navigate="switchPage" />
    </div>

  </div>
</template>

<script>
import Login from './components/Login.vue';
import Menu from './components/Menu.vue';
import StatsAvatar from './components/StatsAvatar.vue';

// Import de la nouvelle fonction de vérification
import { validateToken, logoutUser } from '@/services/apiService';

import Home from "@/views/Home.vue";
import Village from "@/views/Village.vue";
import Combat from "@/views/Combat.vue";
import Quetes from "@/views/Quetes.vue";
import Arbres from "@/views/Arbres.vue";
import Avatar from "@/views/Avatar.vue";
import Equipement from "@/views/Equipement.vue";
import Boutique from "@/views/Boutique.vue";

export default {
  name: 'App',
  components: {
    Boutique,
    Equipement,
    Avatar,
    Arbres,
    Quetes,
    Combat,
    Village,
    Menu,
    StatsAvatar,
    Home,
    Login,
  },
  data() {
    return {
      currentPage: 'accueil',
      isLoggedIn: false,
      authChecking: true, // Nouvel état pour gérer l'attente de la vérification
    };
  },
  async created() {
    // Attendre la vérification avant d'afficher quoi que ce soit
    await this.checkLoginStatus();
  },
  methods: {
    switchPage(pageName) {
      this.currentPage = pageName;
    },
    async checkLoginStatus() {
      // 1. Vérifier si un token existe en local
      const localTokenExists = !!localStorage.getItem('userToken');
      this.authChecking = true;
      this.isLoggedIn = false;

      if (!localTokenExists) {
        this.authChecking = false;
        return;
      }

      // 2. Tenter de valider le token auprès du backend
      try {
        await validateToken();
        // Si l'appel réussit (statut 200), le token est valide.
        this.isLoggedIn = true;
      } catch (err) {
        // Si l'appel échoue (statut 401/403), le token est invalide/expiré.
        console.warn("Token invalide ou expiré. Déconnexion automatique.", err);
        logoutUser(); // Nettoyer le localStorage
        this.isLoggedIn = false;
      } finally {
        this.authChecking = false;
      }
    },
    handleLoginSuccess() {
      // Re-vérifier l'état après login pour mettre à jour l'UI (devrait être rapide)
      this.checkLoginStatus();
      this.currentPage = 'accueil';
    },
    handleLogout() {
      logoutUser(); // Nettoie le local storage
      this.isLoggedIn = false; // Met à jour l'UI immédiatement
      this.currentPage = 'accueil';
    }
  }
}
</script>