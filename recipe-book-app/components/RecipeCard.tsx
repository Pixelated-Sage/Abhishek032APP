// components/RecipeCard.tsx
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface RecipeCardProps {
  recipe: {
    _id: string;
    name: string;
    image: string;
    rating: number;
    prepTimeMinutes: number;
    cookTimeMinutes: number;
    difficulty: string;
    cuisine: string;
  };
  onPress?: () => void;
}

export default function RecipeCard({ recipe, onPress }: RecipeCardProps) {
  const router = useRouter();

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/(main)/recipe/${recipe._id}`);
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={handlePress} 
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
         <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
         <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={COLORS.warning} />
            <Text style={styles.ratingText}>{recipe.rating.toFixed(1)}</Text>
         </View>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {recipe.name}
        </Text>
        
        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>{totalTime} min</Text>
          </View>
          
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{recipe.difficulty}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    marginBottom: SPACING.m,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.inputBackground,
  },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  content: {
    padding: SPACING.m,
  },
  name: {
    fontSize: FONT_SIZE.m,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
  },
  badge: {
    backgroundColor: COLORS.primary + '15', // 15% opacity hex
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
});