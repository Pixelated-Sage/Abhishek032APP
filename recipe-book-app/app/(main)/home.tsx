// app/(main)/home.tsx
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { recipeService } from '../../services/recipeService';
import { authService } from '../../services/authService';
import RecipeCard from '../../components/RecipeCard';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const categories = [
    { name: 'Breakfast', icon: 'sunny-outline' },
    { name: 'Lunch', icon: 'restaurant-outline' },
    { name: 'Dinner', icon: 'moon-outline' },
    { name: 'Dessert', icon: 'ice-cream-outline' },
    { name: 'Snack', icon: 'fast-food-outline' },
  ];

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery) {
        handleSearch();
      } else if (searchQuery === '' && !loading) {
        loadRecipes();
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadRecipesByCategory(selectedCategory);
    } else {
      loadRecipes();
    }
  }, [selectedCategory]);

  const loadInitialData = async () => {
    try {
      const [userData, recipesData] = await Promise.all([
        authService.getCurrentUser(),
        recipeService.getAllRecipes({ limit: 20 }),
      ]);
      setUser(userData.data);
      setRecipes(recipesData.data.recipes);
    } catch (error: any) {
      console.error(error);
      // Auth token might be expired
    } finally {
      setLoading(false);
    }
  };

  const loadRecipes = async () => {
    try {
      const response = await recipeService.getAllRecipes({ limit: 20 });
      setRecipes(response.data.recipes);
    } catch (error) {
      console.error('Error loading recipes:', error);
    }
  };

  const loadRecipesByCategory = async (mealType: string) => {
    try {
      setLoading(true);
      const response = await recipeService.getRecipesByMealType(mealType, { limit: 20 });
      setRecipes(response.data.recipes);
    } catch (error) {
      Alert.alert('Error', 'Failed to load recipes');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      setLoading(true);
      const response = await recipeService.searchRecipes(searchQuery, { limit: 20 });
      setRecipes(response.data.recipes);
    } catch (error) {
      Alert.alert('Error', 'Failed to search recipes');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setSearchQuery('');
    setSelectedCategory(null);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleCategoryPress = (categoryName: string) => {
    if (selectedCategory === categoryName) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(categoryName);
    }
  };

  const handleFilterApply = (category: string | null) => {
    setSelectedCategory(category);
    setShowFilterModal(false);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
             <Text style={styles.greeting}>Hello, {user?.firstName}!</Text>
             <Text style={styles.subGreeting}>Ready to cook something new?</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(main)/profile')} activeOpacity={0.8}>
            <Image
              source={{ uri: user?.image || 'https://via.placeholder.com/100' }}
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Ionicons name="search" size={20} color={COLORS.placeholder} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search recipes, ingredients..."
              placeholderTextColor={COLORS.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity 
            style={styles.filterButton} 
            activeOpacity={0.8}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="options-outline" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {categories.map((category) => {
               const isActive = selectedCategory === category.name;
               return (
                  <TouchableOpacity
                    key={category.name}
                    style={[
                      styles.categoryCard,
                      isActive && styles.categoryCardActive,
                    ]}
                    onPress={() => handleCategoryPress(category.name)}
                    activeOpacity={0.8}
                  >
                    <Ionicons 
                      name={category.icon as any} 
                      size={24} 
                      color={isActive ? COLORS.primary : COLORS.textSecondary} 
                      style={{ marginBottom: 4 }}
                    />
                    <Text style={[styles.categoryName, isActive && styles.categoryNameActive]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
               );
            })}
          </ScrollView>
        </View>

        {/* Recipes Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedCategory ? `${selectedCategory} Recipes` : 'Popular Recipes'}
            </Text>
            {/* <TouchableOpacity>
              <Text style={styles.viewAll}>See All</Text>
            </TouchableOpacity> */}
          </View>

          {recipes.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={48} color={COLORS.placeholder} />
              <Text style={styles.emptyText}>No recipes found</Text>
            </View>
          ) : (
            recipes.map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))
          )}
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Recipes</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Meal Type</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  !selectedCategory && styles.filterOptionActive
                ]}
                onPress={() => handleFilterApply(null)}
              >
                <Text style={[
                  styles.filterOptionText,
                  !selectedCategory && styles.filterOptionTextActive
                ]}>All Recipes</Text>
              </TouchableOpacity>
              
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.filterOption,
                    selectedCategory === category.name && styles.filterOptionActive
                  ]}
                  onPress={() => handleFilterApply(category.name)}
                >
                  <Ionicons 
                    name={category.icon as any} 
                    size={20} 
                    color={selectedCategory === category.name ? COLORS.surface : COLORS.text} 
                    style={{ marginRight: 8 }}
                  />
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === category.name && styles.filterOptionTextActive
                  ]}>{category.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.l,
  },
  greeting: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.inputBackground,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.l,
    marginBottom: SPACING.l,
    gap: SPACING.s,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    paddingHorizontal: SPACING.m,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 50,
  },
  searchIcon: {
    marginRight: SPACING.s,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
    height: '100%',
  },
  filterButton: {
    width: 50,
    height: 50,
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  section: {
    marginBottom: SPACING.l,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    marginBottom: SPACING.m,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: SPACING.l,
    marginBottom: SPACING.s,
  },
  viewAll: {
    fontSize: FONT_SIZE.s,
    color: COLORS.primary,
    fontWeight: '600',
  },
  categoriesScroll: {
    paddingLeft: SPACING.l,
  },
  categoryCard: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
    borderRadius: LAYOUT.radius,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.m,
    minWidth: 90,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10', // 10% opacity
  },
  categoryName: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryNameActive: {
    color: COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.m,
    marginTop: SPACING.s,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.l,
    paddingBottom: SPACING.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.l,
  },
  modalTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalLabel: {
    fontSize: FONT_SIZE.s,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: SPACING.m,
    letterSpacing: 0.5,
  },
  filterOptions: {
    gap: SPACING.s,
    marginBottom: SPACING.l,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.m,
    paddingHorizontal: SPACING.l,
    borderRadius: LAYOUT.radius,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterOptionText: {
    fontSize: FONT_SIZE.m,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterOptionTextActive: {
    color: COLORS.surface,
  },
  applyButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.m + 2,
    borderRadius: LAYOUT.radius,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  applyButtonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZE.m,
    fontWeight: '700',
  },
});