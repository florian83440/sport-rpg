<template>
  <section class="boutique-section">
    <h3 class="tree-title stat-agi-bg">💰 Boutique du Marchand (Matériaux)</h3>

    <div class="resource-panel">
      <h4>Vos Réserves</h4>
      <p>
        <span class="currency-info">💰 {{ player.gold }} Or</span> |
        <span class="currency-info">💎 {{ player.materials }} Métal</span> |
        <span class="currency-info">🌿 {{ player.herbs }} Cuir</span> |
        <span class="currency-info">✨ {{ player.crystals }} Cristal</span>
      </p>
    </div>

    <div class="item-list">
      <div v-for="item in shopItems" :key="item.name" class="shop-card">
        <div class="item-details">
          <h5>{{ item.icon }} {{ item.name }} ({{ item.unitAmount }} unités)</h5>
          <p class="item-price">Coût : 💰 {{ item.price }} Or</p>
          <p class="item-stock">En stock : {{ item.stock }}</p>
        </div>

        <div class="item-actions">
          <input
              type="number"
              v-model.number="item.quantityToBuy"
              min="1"
              :max="item.stock"
              class="quantity-input"
          >

          <button
              :class="['buy-button', { 'disabled': !canBuy(item) }]"
              @click="buyItem(item)"
              :disabled="!canBuy(item)"
          >
            Acheter
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'Boutique', // Nom du composant
  data() {
    return {
      // Les ressources du joueur (doivent être synchronisées avec la page Equipement)
      player: {
        gold: 3500,
        materials: 120, // Métal
        herbs: 85,      // Cuir
        crystals: 3,    // Cristal
      },
      shopItems: [
        {
          name: 'Lingots de Métal Brut',
          resourceKey: 'materials',
          icon: '💎',
          price: 150,
          unitAmount: 50,
          stock: 999,
          quantityToBuy: 1
        },
        {
          name: 'Peaux Brutes de Cuir',
          resourceKey: 'herbs',
          icon: '🌿',
          price: 100,
          unitAmount: 40,
          stock: 999,
          quantityToBuy: 1
        },
        {
          name: 'Éclat de Cristal Arcane',
          resourceKey: 'crystals',
          icon: '✨',
          price: 500,
          unitAmount: 1,
          stock: 5, // Le cristal est plus rare
          quantityToBuy: 1
        },
      ],
    };
  },
  methods: {
    canBuy(item) {
      const quantity = item.quantityToBuy || 1;
      return (
          this.player.gold >= item.price * quantity &&
          item.stock >= quantity &&
          quantity > 0
      );
    },
    buyItem(item) {
      const quantity = item.quantityToBuy || 1;
      const totalCost = item.price * quantity;

      if (!this.canBuy(item)) {
        return alert("Transaction refusée : Or insuffisant ou quantité invalide.");
      }

      // 1. Déduction de l'Or
      this.player.gold -= totalCost;

      // 2. Ajout des Ressources (utilisez resourceKey pour cibler la bonne ressource)
      this.player[item.resourceKey] += item.unitAmount * quantity;

      // 3. Déduction du Stock (si limité)
      if (item.stock < 999) {
        item.stock -= quantity;
      }

      alert(`Achat réussi ! Vous avez dépensé ${totalCost} Or et reçu ${item.unitAmount * quantity} de ${item.name}.`);
    }
  }
}
</script>