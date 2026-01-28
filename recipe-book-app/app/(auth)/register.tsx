// app/(auth)/register.tsx
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { authService } from '../../services/authService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function RegisterScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const { firstName, lastName, email, username, password, confirmPassword } = formData;

    if (!firstName || !lastName || !email || !username || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.register({
        firstName,
        lastName,
        email,
        username,
        password,
      });

      if (response.success) {
        Alert.alert('Success', 'Account created successfully!', [
          { text: 'OK', onPress: () => router.replace('/(main)/home') },
        ]);
      }
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error.response?.data?.message || 'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Join Cookly</Text>
            <Text style={styles.subtitle}>
              Start your culinary journey today.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.row}>
              <View style={styles.halfWidth}>
                <Input
                  placeholder="First Name"
                  value={formData.firstName}
                  onChangeText={(val) => updateField('firstName', val)}
                  editable={!loading}
                />
              </View>

              <View style={styles.halfWidth}>
                <Input
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChangeText={(val) => updateField('lastName', val)}
                  editable={!loading}
                />
              </View>
            </View>

            <Input
              label="Username"
              placeholder="chef_master"
              value={formData.username}
              onChangeText={(val) => updateField('username', val)}
              autoCapitalize="none"
              editable={!loading}
            />

            <Input
              label="Email"
              placeholder="hello@example.com"
              value={formData.email}
              onChangeText={(val) => updateField('email', val)}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />

            <Input
              label="Password"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChangeText={(val) => updateField('password', val)}
              secureTextEntry
              editable={!loading}
            />

            <Input
              label="Confirm Password"
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChangeText={(val) => updateField('confirmPassword', val)}
              secureTextEntry
              editable={!loading}
            />

            <View style={styles.buttonContainer}>
              <Button
                title={loading ? "Creating Account..." : "Sign Up"}
                onPress={handleRegister}
                loading={loading}
              />
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.link}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollView: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  header: {
    marginTop: SPACING.m,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  subtitle: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
  },
  form: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.m,
  },
  halfWidth: {
    flex: 1,
  },
  buttonContainer: {
    marginTop: SPACING.m,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.s,
  },
  link: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.s,
    fontWeight: '700',
  },
});