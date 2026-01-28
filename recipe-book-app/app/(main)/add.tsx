// app/(main)/add.tsx
import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { recipeService } from '../../services/recipeService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function AddRecipeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cuisine: '',
    difficulty: 'Easy',
    prepTimeMinutes: '',
    cookTimeMinutes: '',
    servings: '',
    caloriesPerServing: '',
    image: '',
    ingredients: [''],
    instructions: [''],
    tags: '',
    mealType: [] as string[],
  });

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

  const updateField = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      ingredients: [...formData.ingredients, ''],
    });
  };

  const updateIngredient = (index: number, value: string) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index] = value;
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const removeIngredient = (index: number) => {
    if (formData.ingredients.length > 1) {
      const newIngredients = formData.ingredients.filter((_, i) => i !== index);
      setFormData({ ...formData, ingredients: newIngredients });
    }
  };

  const addInstruction = () => {
    setFormData({
      ...formData,
      instructions: [...formData.instructions, ''],
    });
  };

  const updateInstruction = (index: number, value: string) => {
    const newInstructions = [...formData.instructions];
    newInstructions[index] = value;
    setFormData({ ...formData, instructions: newInstructions });
  };

  const removeInstruction = (index: number) => {
    if (formData.instructions.length > 1) {
      const newInstructions = formData.instructions.filter((_, i) => i !== index);
      setFormData({ ...formData, instructions: newInstructions });
    }
  };

  const toggleMealType = (type: string) => {
    const newMealType = formData.mealType.includes(type)
      ? formData.mealType.filter((t) => t !== type)
      : [...formData.mealType, type];
    setFormData({ ...formData, mealType: newMealType });
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) return Alert.alert('Error', 'Please enter recipe name');
    if (!formData.cuisine.trim()) return Alert.alert('Error', 'Please enter cuisine');
    if (!formData.prepTimeMinutes || !formData.cookTimeMinutes) return Alert.alert('Error', 'Please enter prep and cook time');
    if (!formData.servings) return Alert.alert('Error', 'Please enter servings');
    if (formData.ingredients.filter((i) => i.trim()).length === 0) return Alert.alert('Error', 'Please add at least one ingredient');
    if (formData.instructions.filter((i) => i.trim()).length === 0) return Alert.alert('Error', 'Please add at least one instruction');
    if (formData.mealType.length === 0) return Alert.alert('Error', 'Please select at least one meal type');

    setLoading(true);
    try {
      const recipeData = {
        name: formData.name.trim(),
        cuisine: formData.cuisine.trim(),
        difficulty: formData.difficulty,
        prepTimeMinutes: parseInt(formData.prepTimeMinutes),
        cookTimeMinutes: parseInt(formData.cookTimeMinutes),
        servings: parseInt(formData.servings),
        caloriesPerServing: formData.caloriesPerServing ? parseInt(formData.caloriesPerServing) : undefined,
        image: formData.image.trim() || 'https://via.placeholder.com/400',
        ingredients: formData.ingredients.filter((i) => i.trim()),
        instructions: formData.instructions.filter((i) => i.trim()),
        tags: formData.tags.split(',').map((t) => t.trim()).filter((t) => t),
        mealType: formData.mealType,
      };

      await recipeService.createRecipe(recipeData);
      Alert.alert('Success', 'Recipe created successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create recipe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Recipe</Text>
        {/* Placeholder for symmetry */}
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Info</Text>

          <Input
            label="Recipe Name"
            placeholder="e.g. Spaghetti Carbonara"
            value={formData.name}
            onChangeText={(val) => updateField('name', val)}
            editable={!loading}
          />

          <Input
            label="Cuisine"
            placeholder="e.g. Italian"
            value={formData.cuisine}
            onChangeText={(val) => updateField('cuisine', val)}
            editable={!loading}
          />

          <Input
            label="Image URL"
            placeholder="https://example.com/image.jpg"
            value={formData.image}
            onChangeText={(val) => updateField('image', val)}
            editable={!loading}
          />

          <Text style={styles.label}>Difficulty</Text>
          <View style={styles.chipContainer}>
            {difficulties.map((diff) => (
              <TouchableOpacity
                key={diff}
                style={[
                  styles.chip,
                  formData.difficulty === diff && styles.chipActive,
                ]}
                onPress={() => updateField('difficulty', diff)}
                disabled={loading}
              >
                <Text style={[
                  styles.chipText,
                  formData.difficulty === diff && styles.chipTextActive,
                ]}>
                  {diff}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Prep Time (min)"
                placeholder="30"
                keyboardType="numeric"
                value={formData.prepTimeMinutes}
                onChangeText={(val) => updateField('prepTimeMinutes', val)}
                editable={!loading}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Cook Time (min)"
                placeholder="45"
                keyboardType="numeric"
                value={formData.cookTimeMinutes}
                onChangeText={(val) => updateField('cookTimeMinutes', val)}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Servings"
                placeholder="4"
                keyboardType="numeric"
                value={formData.servings}
                onChangeText={(val) => updateField('servings', val)}
                editable={!loading}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Calories/Serving"
                placeholder="250"
                keyboardType="numeric"
                value={formData.caloriesPerServing}
                onChangeText={(val) => updateField('caloriesPerServing', val)}
                editable={!loading}
              />
            </View>
          </View>
        </View>

        {/* Meal Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meal Type</Text>
          <View style={styles.chipContainer}>
            {mealTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.chip,
                  formData.mealType.includes(type) && styles.chipActive,
                ]}
                onPress={() => toggleMealType(type)}
                disabled={loading}
              >
                <Text style={[
                  styles.chipText,
                  formData.mealType.includes(type) && styles.chipTextActive,
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <TouchableOpacity onPress={addIngredient} disabled={loading} style={styles.iconButtonSmall}>
               <Ionicons name="add" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {formData.ingredients.map((ingredient, index) => (
            <View key={index} style={styles.dynamicRow}>
              <View style={{ flex: 1 }}>
                  <Input
                    placeholder={`Ingredient ${index + 1}`}
                    value={ingredient}
                    onChangeText={(val) => updateIngredient(index, val)}
                    editable={!loading}
                    style={{ marginBottom: 0 }}
                  />
              </View>
              {formData.ingredients.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeIngredient(index)}
                  style={styles.removeButton}
                  disabled={loading}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <TouchableOpacity onPress={addInstruction} disabled={loading} style={styles.iconButtonSmall}>
                <Ionicons name="add" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {formData.instructions.map((instruction, index) => (
            <View key={index} style={styles.dynamicRow}>
              <View style={styles.stepNumber}>
                 <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                  <Input
                    placeholder={`Step ${index + 1}`}
                    value={instruction}
                    onChangeText={(val) => updateInstruction(index, val)}
                    multiline
                    numberOfLines={3}
                    style={{ minHeight: 80, marginBottom: 0, textAlignVertical: 'top' }}
                    editable={!loading}
                  />
              </View>
              {formData.instructions.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeInstruction(index)}
                  style={styles.removeButton}
                  disabled={loading}
                >
                   <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Input
            label="Tags (comma separated)"
            placeholder="italian, pasta, quick, easy"
            value={formData.tags}
            onChangeText={(val) => updateField('tags', val)}
            editable={!loading}
          />
        </View>

        <Button 
            title={loading ? "Saving..." : "Create Recipe"} 
            onPress={handleSubmit} 
            loading={loading}
            style={{ marginHorizontal: SPACING.l, marginBottom: SPACING.xl }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.m,
  },
  headerTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  cancelText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
  },
  saveText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: SPACING.l,
    marginBottom: SPACING.l,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  label: {
    fontSize: FONT_SIZE.s,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.m,
  },
  halfWidth: {
    flex: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.s,
    marginTop: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.m,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primary + '15', // 15% opacity
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.text,
    fontWeight: '500',
  },
  chipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  dynamicRow: {
    flexDirection: 'row',
    alignItems: 'center', // Align to top for multiline
    marginBottom: SPACING.s,
  },
  removeButton: {
    padding: SPACING.s,
    marginLeft: SPACING.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonSmall: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: COLORS.primary + '15',
      alignItems: 'center',
      justifyContent: 'center'
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.s,
  },
  stepNumberText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: FONT_SIZE.xs,
  },
});