<template>
  <section class="equipment-section">
    <h3 class="tree-title stat-str-bg">🔨 Forge et Équipement</h3>

    <div class="equipment-slots-panel">
      <h4>Inventaire Actif</h4>
      <div v-for="(item, slot) in equippedItems" :key="slot" class="slot-item" :class="{ empty: !item.name }" @click="unequipItem(slot)">
        <span class="slot-name">{{ slotNames[slot] }}</span>
        <span class="item-name" v-if="item.name">{{ item.name }} ({{ item.stat }}: +{{ item.bonus }})</span>
        <span class="item-name empty-slot" v-else>[Emplacement Libre]</span>
        <span class="item-icon" v-if="item.name">{{ item.icon }}</span>
      </div>
    </div>

    <div class="crafting-panel mt-15">
      <h4>Atelier de Craft</h4>
      <p class="resource-info">
        Ressources : 💎 {{ player.materials }} Métal | 🌿 {{ player.herbs }} Cuir | ✨ {{ player.crystals }} Cristal
      </p>

      <div class="crafting-list">
        <div v-for="blueprint in blueprints" :key="blueprint.name" class="blueprint-card">
          <div class="blueprint-details">
            <h5>{{ blueprint.name }} <span class="craft-stat">({{ blueprint.stat }})</span></h5>
            <p>Coût : {{ blueprint.cost.metal }}💎, {{ blueprint.cost.herbs }}🌿</p>
            <p class="craft-effect">Bonus : +{{ blueprint.bonus }} {{ blueprint.stat }}</p>
          </div>
          <button
              :class="['craft-button', { 'disabled': !canCraft(blueprint) }]"
              @click="craftItem(blueprint)"
              :disabled="!canCraft(blueprint)"
          >
            Forger
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'Equipement', // Nom du composant mis à jour
  data() {
    return {
      player: {
        materials: 120, // Simuler Métal/Matériaux
        herbs: 85,      // Simuler Cuir/Herbes
        crystals: 3,    // Simuler Cristaux Rares
      },
      slotNames: {
        head: 'Tête',
        body: 'Corps',
        arms: 'Bras',
        legs: 'Jambes',
        weapon: 'Arme',
      },
      equippedItems: {
        head: { name: 'Casque du Repos', icon: '🧠', stat: 'WIL', bonus: 5 },
        body: { name: 'Tunique de Base', icon: '👕', stat: 'END', bonus: 2 },
        arms: {}, // Vide
        legs: { name: 'Bottes Légères', icon: '🥾', stat: 'AGI', bonus: 3 },
        weapon: {}, // Vide
      },
      blueprints: [
        { name: 'Armure de Plaques', stat: 'FOR', slot: 'body', bonus: 10, cost: { metal: 50, herbs: 10, crystals: 0 }, icon: '🛡️' },
        { name: 'Gants du Tireur', stat: 'PRC', slot: 'arms', bonus: 7, cost: { metal: 15, herbs: 20, crystals: 0 }, icon: '🧤' },
        { name: 'Épée de Bronze', stat: 'FOR', slot: 'weapon', bonus: 12, cost: { metal: 60, herbs: 0, crystals: 0 }, icon: '⚔️' },
        { name: 'Cœur Émeraude', stat: 'END', slot: 'body', bonus: 15, cost: { metal: 100, herbs: 50, crystals: 1 }, icon: '✨' },
      ],
    };
  },
  methods: {
    canCraft(blueprint) {
      // Vérifie si le joueur a suffisamment de ressources
      return (
          this.player.materials >= blueprint.cost.metal &&
          this.player.herbs >= blueprint.cost.herbs &&
          this.player.crystals >= blueprint.cost.crystals
      );
    },
    craftItem(blueprint) {
      if (!this.canCraft(blueprint)) {
        return alert("Ressources insuffisantes pour forger cet objet.");
      }

      // 1. Déduction des ressources
      this.player.materials -= blueprint.cost.metal;
      this.player.herbs -= blueprint.cost.herbs;
      this.player.crystals -= blueprint.cost.crystals;

      // 2. Création de l'objet (Simulé ici par un ajout direct à l'équipement)
      const newItem = {
        name: blueprint.name,
        icon: blueprint.icon,
        stat: blueprint.stat,
        bonus: blueprint.bonus,
      };

      // 3. Équiper l'objet créé (Simplement écraser l'ancien pour cet exemple)
      // Dans une vraie application, l'objet irait dans un inventaire et serait équipé manuellement
      if (this.equippedItems[blueprint.slot]) {
        alert(`Objet forgé : ${newItem.name} ! Il a remplacé votre ${this.equippedItems[blueprint.slot].name || '[Emplacement Libre]'}.`);
        this.equippedItems[blueprint.slot] = newItem;
      } else {
        alert(`Objet forgé : ${newItem.name} ! Cependant, l'emplacement ${blueprint.slot} n'est pas reconnu.`);
      }
    },
    unequipItem(slot) {
      if (this.equippedItems[slot].name) {
        // Logique : ajoute l'objet à l'inventaire non équipé
        alert(`Vous déséquipez ${this.equippedItems[slot].name}. Il est maintenant dans votre sac.`);

        // Supprime l'objet de l'emplacement
        this.equippedItems[slot] = {};

        // L'objet déséquipé n'est pas conservé dans cet exemple simple
      }
    }
  }
}
</script>