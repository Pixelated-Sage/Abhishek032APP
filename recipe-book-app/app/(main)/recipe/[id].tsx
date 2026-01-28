// app/(main)/recipe/[id].tsx
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { recipeService } from '../../../services/recipeService';
import { userService } from '../../../services/userService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../../constants/theme';
import Button from '../../../components/ui/Button';

export default function RecipeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadRecipe();
    }
  }, [id]);

  const loadRecipe = async () => {
    try {
      const recipeRes = await recipeService.getRecipeById(id as string);
      const recipeData = recipeRes.data;
      setRecipe(recipeData);

      // Fetch user profile to check favorites and owner status
      const userRes = await userService.getProfile();
      const userData = userRes.data;

      if (userData && userData.favoriteRecipes) {
        // Check if current recipe is in favorites
        // favoriteRecipes can be an array of IDs or objects depending on the response
        const isFav = userData.favoriteRecipes.some((fav: any) => 
          (typeof fav === 'string' ? fav : fav._id) === id
        );
        setIsFavorite(isFav);
      }
    } catch (error) {
      console.error('Error loading recipe detail:', error);
      Alert.alert('Error', 'Failed to load recipe');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async () => {
    if (favoriteLoading) return;

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await userService.removeFromFavorites(id as string);
        setIsFavorite(false);
      } else {
        await userService.addToFavorites(id as string);
        setIsFavorite(true);
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to update favorites'
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!recipe) {
    return null;
  }

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={handleFavorite}
          disabled={favoriteLoading}
          activeOpacity={0.8}
        >
          {favoriteLoading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons 
              name={isFavorite ? 'heart' : 'heart-outline'} 
              size={24} 
              color={isFavorite ? COLORS.error : COLORS.text} 
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Recipe Image */}
        <View style={styles.imageContainer}>
             <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
             <View style={styles.imageOverlay} />
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>
          <View style={styles.headerContent}>
             <Text style={styles.title}>{recipe.name}</Text>
             
             {/* Author */}
            <View style={styles.authorContainer}>
                <Image
                source={{ uri: recipe.userId?.image || 'https://via.placeholder.com/40' }}
                style={styles.authorImage}
                />
                <View>
                <Text style={styles.authorName}>
                    {recipe.userId?.firstName} {recipe.userId?.lastName}
                </Text>
                <Text style={styles.authorUsername}>@{recipe.userId?.username}</Text>
                </View>
            </View>
          </View>

          {/* Recipe Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{totalTime} min</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="star-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{recipe.rating?.toFixed(1) || '0.0'}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="restaurant-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{recipe.servings}</Text>
              <Text style={styles.statLabel}>Servings</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.tagsContainer}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{recipe.cuisine}</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{recipe.difficulty}</Text>
            </View>
            {recipe.caloriesPerServing && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{recipe.caloriesPerServing} cal</Text>
              </View>
            )}
          </View>

          {/* Ingredients */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients <Text style={styles.itemCount}>({recipe.ingredients.length})</Text></Text>
            <View style={styles.ingredientsList}>
            {recipe.ingredients.map((ingredient: string, index: number) => (
              <View key={index} style={styles.ingredientItem}>
                <View style={styles.bulletPoint} />
                <Text style={styles.ingredientText}>{ingredient}</Text>
              </View>
            ))}
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {recipe.instructions.map((instruction: string, index: number) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.stepIndicator}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                </View>
                <View style={styles.instructionContent}>
                     <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
       <View style={styles.floatingButtonContainer}>
             <Button title="Start Cooking" onPress={() => Alert.alert('Coming Soon', 'Cooking mode is coming soon!')} />
       </View>
    </View>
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
  headerActions: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  imageContainer: {
    height: 350,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  contentContainer: {
    marginTop: -40,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xl,
    minHeight: 500,
  },
  headerContent: {
      marginBottom: SPACING.l,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.s,
    backgroundColor: COLORS.inputBackground,
  },
  authorName: {
    fontSize: FONT_SIZE.m,
    fontWeight: '600',
    color: COLORS.text,
  },
  authorUsername: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    borderRadius: LAYOUT.radius,
    marginBottom: SPACING.l,
    ...SHADOWS.small,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
      marginBottom: 4,
  },
  statValue: {
    fontSize: FONT_SIZE.m,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    height: '80%',
    alignSelf: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.s,
    marginBottom: SPACING.l,
  },
  tag: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.m,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  tagText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.primary,
    fontWeight: '600',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  itemCount: {
      color: COLORS.textSecondary,
      fontSize: FONT_SIZE.m,
      fontWeight: '400',
  },
  ingredientsList: {
      backgroundColor: COLORS.surface,
      borderRadius: LAYOUT.radius,
      padding: SPACING.m,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.s,
    paddingVertical: 4,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.m,
  },
  ingredientText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
    flex: 1,
    lineHeight: 22,
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: SPACING.l,
  },
  stepIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
    marginTop: 2,
  },
  stepNumber: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: FONT_SIZE.s,
  },
  instructionContent: {
      flex: 1,
      backgroundColor: COLORS.surface,
      padding: SPACING.m,
      borderRadius: LAYOUT.radius,
      borderTopLeftRadius: 4,
  },
  instructionText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
    lineHeight: 24,
  },
  floatingButtonContainer: {
      position: 'absolute',
      bottom: 20,
      left: 20,
      right: 20,
  }
});