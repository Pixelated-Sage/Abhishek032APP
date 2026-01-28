// services/userService.ts
import api from './api';
import { API_ENDPOINTS } from '../config/api';

export const userService = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (data: {
    firstName?: string;
    lastName?: string;
    username?: string;
    bio?: string;
    image?: string;
  }) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  // Get favorite recipes
  getFavorites: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get(API_ENDPOINTS.FAVORITES, { params });
    return response.data;
  },

  // Add recipe to favorites
  addToFavorites: async (recipeId: string) => {
    const response = await api.post(API_ENDPOINTS.ADD_FAVORITE(recipeId));
    return response.data;
  },

  // Remove recipe from favorites
  removeFromFavorites: async (recipeId: string) => {
    const response = await api.delete(API_ENDPOINTS.REMOVE_FAVORITE(recipeId));
    return response.data;
  },

  // Update password
  updatePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/users/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  // Delete account
  deleteAccount: async () => {
    const response = await api.delete('/users/profile');
    return response.data;
  },
};