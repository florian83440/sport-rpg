<template>
  <section class="skill-tree-section">
    <h3><img src="/assets/Skill.png" class="icon"> Arbre de compétences</h3>

    <div v-if="loading" class="loading-message">
      Chargement des Arbres de Compétences...
    </div>

    <div v-else-if="error" class="error-message">
      🚨 Erreur de chargement des Compétences : {{ error }}
    </div>

    <div v-else>
      <div v-for="(skills, stat) in skillTrees" :key="stat" class="skill-tree-card">
        <h4
            :class="[`stat-${(stat==='for')?'str':stat}-bg`, 'collapsible-header']"
            @click="toggleCategory(stat)"
        >
          <div style="display: flex; justify-content: center">
            <img :src="'/assets/'+this.treeMetadata[stat].name+'.png'" class="icon">
            {{ getTreeTitle(stat) }}
            <span  class="currency-info" style="margin-left: auto; color: white;">
            {{ availableSP[(stat==='for')?'str':stat] }}
            <img :src="'/assets/'+this.treeMetadata[stat].name+'-SP.png'" class="icon">
              </span>
          </div>
        </h4>

        <div v-if="uiState[`${stat}Open`]" class="skill-list-content">
          <p>{{ getTreeDescription(stat) }}</p>

          <div
              v-for="skill in skills"
              :key="skill.id"
              :class="getSkillClass(skill, skills)"
              @click="learnSkill(skill)"
          >
            <span>
                <div>[T{{ skill.tier }}] {{ skill.name }}</div>
                <span class="skill-effect">({{ skill.effect }})</span>
            </span>

            <template v-if="getButtonState(skill, skills) === 'UNLOCKABLE'">
              <button class="skill-cost btn-main"><img src="/assets/Skill.png" class="icon"></button>
            </template>
            <template v-else>
              <span class="skill-cost">{{ getSkillCostDisplay(skill, skills) }}</span>
            </template>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
// Assurez-vous que apiService.js exporte bien getSkillTree et learnSkill
import { getSkillTree, learnSkill } from '@/services/apiService';

export default {
  name: 'Arbres',
  data() {
    return {
      // availableSP est un objet de pools SP par stat (str: N, end: N, ...)
      skillTrees: { str: [], end: [], agi: [], wil: [], prc: [] },
      loading: true,
      error: null,

      // Gestion de l'UI pour les accordéons
      uiState: {
        strOpen: true,
        endOpen: false,
        agiOpen: false,
        wilOpen: false,
        prcOpen: false,
      },

      // Mapping pour les titres et descriptions
      treeMetadata: {
        for: { name:'FOR', title: 'Arbre du Gladiateur (FOR)', desc: 'Améliore la puissance physique et l\'armure.' },
        end: { name:'END', title: 'Arbre de la Tortue (END)', desc: 'Améliore la récupération et la resistance.' },
        agi: { name:'AGI', title: 'Arbre de l\'Ombre (AGI)', desc: 'Améliore l\'évasion et les coups critiques.' },
        wil: { name:'WIL', title: 'Arbre du Sage (WIL)', desc: 'Améliore la récupération et la persévérance.' },
        prc: { name:'PRC', title: 'Arbre de la Cible (PRC)', desc: 'Améliore la pénétration et l\'équipement avancé.' },
      }
    };
  },
  async created() {
    await this.loadSkillTree();
  },
  methods: {
    getTreeTitle(stat) { return this.treeMetadata[stat]?.title || `Arbre ${stat.toUpperCase()}`; },
    getTreeDescription(stat) { return this.treeMetadata[stat]?.desc || ''; },

    async loadSkillTree() {
      this.loading = true;
      this.error = null;
      try {
        const data = await getSkillTree();

        this.availableSP = Object.keys(data.availableSP).reduce((acc, key) => {
          const stat = key.replace('_sp', '');
          acc[stat] = data.availableSP[key];
          return acc;
        }, {});

        this.skillTrees = data.skillTrees;
      } catch (err) {
        console.error("Échec du chargement des arbres:", err);
        this.error = "Erreur lors de la récupération des données de compétences.";
      } finally {
        this.loading = false;
      }
    },

    toggleCategory(category) {
      const key = `${category}Open`;
      this.uiState[key] = !this.uiState[key];
    },

    countLearned(skills, tier) {
      return skills.filter(s => s.tier === tier && s.learned).length;
    },

    getSkillClass(skill, skillsArray) {
      if (skill.learned) return 'skill-item learned';

      // 1. Logique de Tier : vérifie le prérequis de niveau (ex: 2 T1 appris pour débloquer un T2)
      const learnedCount = this.countLearned(skillsArray, skill.prereq_tier);
      const tierPrereqMet = skill.tier === 1 || (skill.prereq_tier && learnedCount >= skill.prereq_count);

      // 2. Logique de coût : vérifie le pool SP spécifique de la stat
      let stat = skill.associated_stat.toLowerCase()
      stat = (stat==='for')?'str':stat; // Ajustement pour 'for' -> 'str'

      const costPrereqMet = this.availableSP[stat] >= skill.cost;

      if (tierPrereqMet) {
        if (costPrereqMet) {
          return 'skill-item unlockable'; // Prêt à acheter
        }
        return 'skill-item locked-sp'; // Tier OK, manque de SP spécifique
      }

      return 'skill-item locked-tier'; // Manque de prérequis de Tier
    },

    getButtonState(skill, skillsArray) {
      if (skill.learned) return 'LEARNED';

      let stat = skill.associated_stat.toLowerCase()
      stat = (stat==='for')?'str':stat; // Ajustement pour 'for' -> 'str'

      const learnedCount = this.countLearned(skillsArray, skill.prereq_tier);
      const tierPrereqMet = skill.tier === 1 || (skill.prereq_tier && learnedCount >= skill.prereq_count);
      const costPrereqMet = this.availableSP[stat] >= skill.cost;

      if (!tierPrereqMet) {
        return 'LOCKED_TIER';
      }

      if (!costPrereqMet) {
        return 'LOCKED_SP';
      }

      // Si Tier OK et Coût OK (Prêt à être appris)
      return 'UNLOCKABLE';
    },

    getSkillCostDisplay(skill, skillsArray) {
      if (skill.learned) return 'Appris';

      const learnedCount = this.countLearned(skillsArray, skill.prereq_tier);

      // Afficher le prérequis de Tier s'il n'est pas rempli
      if (skill.prereq_tier && learnedCount < skill.prereq_count) {
        return `Verrouillé (T${skill.prereq_tier}: ${learnedCount}/${skill.prereq_count})`;
      }

      let stat = skill.associated_stat.toLowerCase()
      stat = (stat==='for')?'str':stat; // Ajustement pour 'for' -> 'str'

      // Afficher le manque de SP si Tier rempli
      const requiredSP = this.availableSP[stat];
      if (requiredSP < skill.cost) {
        return `Manque ${skill.cost - requiredSP} SP (${skill.associated_stat.toUpperCase()})`;
      }

      return `${skill.cost} SP`;
    },

    async learnSkill(skill) {
      if (skill.learned) return;

      const skillsArray = this.skillTrees[skill.associated_stat.toLowerCase()];
      const currentClass = this.getSkillClass(skill, skillsArray);

      let stat = skill.associated_stat.toLowerCase()
      stat = (stat==='for')?'str':stat; // Ajustement pour 'for' -> 'str'

      if (currentClass.includes('locked-tier')) {
        return alert("Compétence verrouillée. Vous devez débloquer plus de compétences dans ce Tier.");
      }
      if (currentClass.includes('locked-sp')) {
        const requiredSP = this.availableSP[stat];
        return alert(`Points de Compétence (${skill.associated_stat.toUpperCase()}) insuffisants. Il vous manque ${skill.cost - requiredSP} SP.`);
      }

      try {
        // L'appel API sécurisé vérifie tous les prérequis côté serveur
        const result = await learnSkill(skill.id);

        // Mise à jour du pool SP spécifique (le backend nous dit quel pool et sa nouvelle valeur)
        this.availableSP = {
          ...this.availableSP,
          [result.stat]: result.newAvailableSP
        };

        // Recharger l'arbre complet (pour l'état learned et déverrouillage des Tiers suivants)
        await this.loadSkillTree();

        alert(result.message);

      } catch (err) {
        const errorMessage = err.response?.data?.message || "Erreur de communication lors de l'apprentissage.";
        alert(`Échec de l'apprentissage : ${errorMessage}`);
      }
    }
  }
}
</script>