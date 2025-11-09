<template>
  <div class="login-form mt-20">
    <h3 class="tree-title">🔒 Connexion de l'Aventurier</h3>

    <input
        v-model="username"
        placeholder="Nom d'utilisateur"
        class="input-field"
    />
    <input
        v-model="password"
        type="password"
        placeholder="Mot de passe"
        class="input-field mt-10"
    />

    <button
        @click="handleLogin"
        class="challenge-button stat-str-bg mt-15"
        :disabled="loading"
    >
      <i class="fas fa-sign-in-alt"></i>
      {{ loading ? 'Connexion...' : 'ENTRER DANS LE JEU' }}
    </button>

    <p v-if="error" class="error-message stat-str">{{ error }}</p>
  </div>
</template>

<script>
import axios from 'axios';

// Assurez-vous que cette URL correspond à votre backend Node.js
const API_URL = 'http://localhost:3000/api';

export default {
  data() {
    return {
      username: '',
      password: '',
      error: null,
      loading: false,
    };
  },
  methods: {
    async handleLogin() {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.post(`${API_URL}/login`, {
          username: this.username,
          password: this.password,
        });

        const { token, characterId } = response.data;

        // --- ÉTAPE CRUCIALE 1 : STOCKAGE DU TOKEN ---
        localStorage.setItem('userToken', token);
        localStorage.setItem('characterId', characterId);

        // Rediriger ou mettre à jour l'état de l'application (ex: émettre un événement)
        this.$emit('login-success', characterId);

      } catch (err) {
        // Gérer les erreurs de connexion (400, 500, etc.)
        this.error = err.response?.data?.message || 'Erreur de connexion inconnue. Serveur joignable ?';
        localStorage.removeItem('userToken'); // S'assurer qu'un ancien token n'est pas utilisé
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.login-form {
  max-width: 300px;
  margin: 20px auto;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  text-align: center;
}
.input-field {
  width: calc(100% - 20px);
  padding: 10px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
}
.error-message {
  margin-top: 15px;
  padding: 10px;
  background-color: #ffe0e0;
  border-radius: 4px;
  font-weight: bold;
}
</style>