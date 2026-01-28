// app/(auth)/login.tsx
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { authService } from '../../services/authService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login({ email, password });
      if (response.success) {
        router.replace('/(main)/home');
      }
    } catch (error: any) {
      Alert.alert(
        'Login Failed',
        error.response?.data?.message || 'Invalid credentials'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogin = () => {
    setEmail('emily.johnson@example.com');
    setPassword('password123');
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
          
          {/* Decorative Header Grid */}
          <View style={styles.gridContainer}>
            <View style={[styles.gridItem, { height: 120, backgroundColor: COLORS.primary, opacity: 0.1 }]} />
            <View style={[styles.gridItem, { height: 90, backgroundColor: COLORS.secondary, opacity: 0.15, marginTop: 30 }]} />
            <View style={[styles.gridItem, { height: 110, backgroundColor: COLORS.warning, opacity: 0.1 }]} />
          </View>
          <View style={[styles.gridContainer, { marginTop: 10 }]}>
             <View style={[styles.gridItem, { height: 90, backgroundColor: COLORS.secondary, opacity: 0.1 }]} />
             <View style={[styles.gridItem, { height: 120, backgroundColor: COLORS.primary, opacity: 0.2, marginTop: -30 }]} />
             <View style={[styles.gridItem, { height: 80, backgroundColor: COLORS.warning, opacity: 0.15 }]} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Welcome back to Cookly!</Text>
            <Text style={styles.subtitle}>
              Discover delicious recipes and share your culinary masterpieces.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Email Address"
              placeholder="hello@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />

            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
            />
            
            <View style={styles.buttonContainer}>
               <Button 
                title={loading ? "Logging in..." : "Log In"}
                onPress={handleLogin}
                loading={loading}
              />
            </View>

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.divider} />
            </View>

             <Button 
              title="Use Test Account"
              onPress={handleTestLogin}
              variant="secondary"
              style={{ marginBottom: SPACING.m }}
            />

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={styles.link}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import { TouchableOpacity } from 'react-native';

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
  },
  gridContainer: {
    flexDirection: 'row',
    gap: SPACING.s,
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  gridItem: {
    flex: 1,
    borderRadius: LAYOUT.radius,
  },
  header: {
    marginTop: SPACING.l,
    marginBottom: SPACING.l,
    alignItems: 'center',
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.s,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  form: {
    width: '100%',
  },
  buttonContainer: {
    marginTop: SPACING.s,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.l,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    paddingHorizontal: SPACING.m,
    color: COLORS.placeholder,
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.l,
    marginBottom: SPACING.xl,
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