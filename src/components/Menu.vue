<template>
  <nav class="main-menu-container">
    <div :class="['menu-dropdown', { 'open': menuOpen }]">
      <button
          v-for="item in secondaryItems"
          :key="item.page"
          :class="['menu-button', { 'active': currentPage === item.page }]"
          @click="selectAndClose(item.page)"
      >
        <img :src="'/assets/'+item.icon+'.png'" class="icon">{{ item.label }}
      </button>
    </div>

    <div class="fixed-menu-bar">
      <button
          v-for="item in primaryItems"
          :key="item.page"
          :class="['menu-button', { 'active': currentPage === item.page }]"
          @click="$emit('navigate', item.page)"
      >
        <img :src="'/assets/'+item.icon+'.png'" class="icon">{{ item.label }}
      </button>

      <button
          :class="['menu-button', 'toggle', { 'active': menuOpen || isSecondaryPageActive }]"
          @click="toggleMenu"
      >
        <span v-if="menuOpen"><img src="/assets/X.png" class="icon"><br>Fermer</span>
        <span v-else-if="isSecondaryPageActive">🔗 Autres</span>
        <span v-else><img src="/assets/Menu.png" class="icon"><br>Menu</span>
      </button>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'Menu',
  props: {
    currentPage: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      menuOpen: false, // État du menu déroulant
      // Tous les éléments du menu (pour la référence)
      allMenuItems: [
        { page: 'accueil', icon: 'Home', label: 'Accueil' },
        { page: 'quetes', icon: 'Quest', label: 'Quêtes' },
        // { page: 'village', icon: '🏡', label: 'Village' },
        //{ page: 'combat', icon: 'Fight', label: 'Combat' },
        { page: 'arbres', icon: 'Skill', label: 'Compétences' },
        // { page: 'avatar', icon: '👤', label: 'Avatar' },
        // { page: 'equipement', icon: '🔨', label: 'Équipement' },
        // { page: 'boutique', icon: '💰', label: 'Boutique' }
      ]
    };
  },
  computed: {
    primaryItems() {
      // Les 3 éléments fixes : Accueil, Village, Quêtes
      return this.allMenuItems.slice(0, 3);
    },
    secondaryItems() {
      // Les autres éléments : Combat, Arbres, Avatar, Équipement, Boutique
      return this.allMenuItems.slice(3);
    },
    isSecondaryPageActive() {
      // Vérifie si la page actuelle est une page "secondaire" (pour garder le bouton 'Menu' actif)
      return this.secondaryItems.some(item => item.page === this.currentPage);
    }
  },
  methods: {
    toggleMenu() {
      this.menuOpen = !this.menuOpen;
    },
    selectAndClose(page) {
      this.$emit('navigate', page);
      this.menuOpen = false; // Ferme le menu après la sélection
    }
  }
}
</script>