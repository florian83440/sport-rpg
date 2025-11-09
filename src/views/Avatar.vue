<template>
  <section class="avatar-customization-section">
    <h3 class="tree-title stat-prc-bg">👤 Personnalisation de l'Avatar</h3>

    <div class="avatar-display-area">
      <div class="avatar-3d-placeholder">
        <p>Aperçu 3D de l'Avatar</p>
        <p>_ Bientôt Disponible _</p>
        <span class="avatar-icon">✨</span>
      </div>
    </div>

    <div class="customization-options-panel">
      <h4>Options d'Apparence</h4>
      <div class="option-group">
        <label for="gender-select">Genre :</label>
        <select id="gender-select" v-model="avatar.gender" @change="updateAvatar">
          <option value="male">Homme</option>
          <option value="female">Femme</option>
          <option value="non-binary">Non-binaire</option>
        </select>
      </div>

      <div class="option-group">
        <label for="skin-color-select">Couleur de Peau :</label>
        <input type="color" id="skin-color-select" v-model="avatar.skinColor" @change="updateAvatar">
      </div>

      <div class="option-group">
        <label for="hair-style-select">Coiffure :</label>
        <select id="hair-style-select" v-model="avatar.hairStyle" @change="updateAvatar">
          <option v-for="style in hairStyles" :key="style" :value="style">{{ style }}</option>
        </select>
      </div>

      <div class="option-group">
        <label for="hair-color-select">Couleur de Cheveux :</label>
        <input type="color" id="hair-color-select" v-model="avatar.hairColor" @change="updateAvatar">
      </div>

      <div class="option-group">
        <label for="eye-color-select">Couleur des Yeux :</label>
        <input type="color" id="eye-color-select" v-model="avatar.eyeColor" @change="updateAvatar">
      </div>

      <button class="save-button" @click="saveAvatar">Sauvegarder l'Avatar</button>
    </div>
  </section>
</template>

<script>
export default {
  name: 'Avatar', // Nom du composant mis à jour
  data() {
    return {
      avatar: {
        gender: 'male',
        skinColor: '#ffe0bd',
        hairStyle: 'Court',
        hairColor: '#4a3b2a',
        eyeColor: '#4a602a',
      },
      hairStyles: ['Court', 'Long', 'Tressé', 'Chignon', 'Rastas'],
    };
  },
  methods: {
    updateAvatar() {
      // Cette méthode serait appelée pour rafraîchir le modèle 3D
      console.log('Mise à jour de l\'aperçu de l\'avatar avec :', this.avatar);
      // Ici, vous intégreriez la logique de mise à jour du modèle 3D
      // Par exemple : this.$refs.threeJsScene.updateModel(this.avatar);
    },
    saveAvatar() {
      alert('Avatar sauvegardé ! Les changements prendront effet lors de votre prochaine aventure.');
      // Ici, vous enverriez les données de l'avatar à votre backend
      // Par exemple : axios.post('/api/save-avatar', this.avatar);
    }
  }
}
</script>