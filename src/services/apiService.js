// service/apiService.js

import axios from 'axios';

// 1. Définir l'URL de base pour toutes les requêtes
const API_URL = 'http://localhost:3000/api';

// 2. Créer une instance d'Axios
const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Récupère le token du stockage local
const getToken = () => localStorage.getItem('userToken');

// 3. Configurer l'Intercepteur de Requête pour l'authentification
apiClient.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ===============================================
// EXPORT DES FONCTIONS API
// ===============================================

// 1. Authentification (n'utilise pas l'intercepteur pour ne pas envoyer d'ancien token)
export const loginUser = async (username, password) => {
    const response = await axios.post(`${API_URL}/login`, {
        username,
        password,
    });
    return response.data;
};

export const logoutUser = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('characterId');
};

// 2. Stats et Personnage (Sécurisé)
export const getFullCharacterData = async () => {
    const response = await apiClient.get('/character/full');
    return response.data.player;
};

// 3. Quêtes (Non sécurisé - templates)
export const getQuestTemplates = async () => {
    const response = await apiClient.get('/quests/templates');
    return response.data.dailyQuests;
};

export const getGameBonuses = async () => {
    const response = await apiClient.get('/game/bonuses');
    return response.data.bonusEffects;
};

/**
 * Soumet la validation d'une quête quotidienne.
 * Seul l'ID de la quête est nécessaire pour valider la complétion.
 * @param {number} questId - L'ID du template de quête à valider.
 */
export const submitQuestProgress = async (questId) => {
    const response = await apiClient.post('/quests/submit', {
        questId,
        // Suppression du champ 'progress'
    });
    return response.data;
};


// 4. Village (Sécurisé)
export const getVillageData = async () => {
    const response = await apiClient.get('/village/data');
    return response.data;
};

export const upgradeBuilding = async (buildingId) => {
    const response = await apiClient.post('/village/upgrade', {
        buildingId
    });
    return response.data;
};

export const validateToken = async () => {
    const response = await apiClient.get('/auth/validate');
    return response.data;
};

export const getSkillTree = async () => {
    const response = await apiClient.get('/skills/tree');
    return response.data; // { availableSP, skillTrees }
};

export const learnSkill = async (skillId) => {
    const response = await apiClient.post('/skills/learn', { skillId });
    return response.data; // { message, newAvailableSP }
};
