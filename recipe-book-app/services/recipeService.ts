// services/recipeService.ts
import api from './api';

export const recipeService = {
  // Get all recipes with filters
  getAllRecipes: async (params?: {
    page?: number;
    limit?: number;
    cuisine?: string;
    difficulty?: string;
    mealType?: string;
    search?: string;
  }) => {
    const response = await api.get('/recipes', { params });
    return response.data;
  },

  // Get single recipe by ID
  getRecipeById: async (id: string) => {
    const response = await api.get(`/recipes/${id}`);
    return response.data;
  },

  // Get recipes by cuisine
  getRecipesByCuisine: async (cuisine: string, params?: { page?: number; limit?: number }) => {
    const response = await api.get(`/recipes/cuisine/${cuisine}`, { params });
    return response.data;
  },

  // Get recipes by meal type
  getRecipesByMealType: async (mealType: string, params?: { page?: number; limit?: number }) => {
    const response = await api.get(`/recipes/meal/${mealType}`, { params });
    return response.data;
  },

  // Search recipes
  searchRecipes: async (query: string, params?: { page?: number; limit?: number }) => {
    const response = await api.get('/recipes/search', { 
      params: { q: query, ...params } 
    });
    return response.data;
  },

  // Get all cuisines
  getAllCuisines: async () => {
    const response = await api.get('/recipes/cuisines');
    return response.data;
  },

  // Create recipe (authenticated)
  createRecipe: async (recipeData: any) => {
    const response = await api.post('/recipes', recipeData);
    return response.data;
  },

  // Update recipe (authenticated)
  updateRecipe: async (id: string, recipeData: any) => {
    const response = await api.put(`/recipes/${id}`, recipeData);
    return response.data;
  },

  // Delete recipe (authenticated)
  deleteRecipe: async (id: string) => {
    const response = await api.delete(`/recipes/${id}`);
    return response.data;
  },
};