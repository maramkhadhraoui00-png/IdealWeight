
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';

import { loginUser } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Champs manquants',
        'Veuillez saisir votre email et votre mot de passe.'
      );
      return;
    }

    try {
      setLoading(true);

      const result = await loginUser(
        email.trim().toLowerCase(),
        password
      );

      console.log('RÉSULTAT CONNEXION :', result);

      if (result.success === true) {
        const utilisateur = result.utilisateur;

        if (!utilisateur) {
          Alert.alert(
            'Erreur',
            'Les informations de votre compte sont introuvables.'
          );
          return;
        }

        Alert.alert(
          'Connexion réussie',
          `Bienvenue ${utilisateur.nom} !`,
          [
            {
              text: 'Continuer',
              onPress: () => {
                navigation.navigate('Home', {
                  user: utilisateur
                });
              }
            }
          ]
        );

      } else {
        Alert.alert(
          'Échec de connexion',
          result.message || 'Email ou mot de passe incorrect.'
        );
      }

    } catch (error) {
      console.log('ERREUR CONNEXION :', error);

      Alert.alert(
        'Erreur détaillée',
        error.message || String(error)
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={styles.appName}>IdealWeight</Text>

          <Text style={styles.subtitle}>
            Prenez soin de votre santé
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Bienvenue !</Text>

          <Text style={styles.description}>
            Connectez-vous à votre compte pour continuer.
          </Text>

          <Text style={styles.label}>Adresse e-mail</Text>

          <TextInput
            style={styles.input}
            placeholder="exemple@email.com"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Mot de passe</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Votre mot de passe"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!passwordVisible}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={() => setPasswordVisible(!passwordVisible)}
            >
              <Text style={styles.showPassword}>
                {passwordVisible ? 'Masquer' : 'Voir'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.disabledButton
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>
                Se connecter
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Vous n'avez pas de compte ?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerLink}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>
          IdealWeight © 2026
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8F2'
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 35
  },

  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2E8B57'
  },

  subtitle: {
    fontSize: 14,
    color: '#718477',
    marginTop: 8
  },

  formContainer: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 20,
    elevation: 4
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#246B45',
    marginBottom: 8
  },

  description: {
    fontSize: 14,
    color: '#718477',
    marginBottom: 25
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#315C43',
    marginBottom: 8
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#CDE5D3',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 15,
    marginBottom: 20,
    color: '#333333',
    backgroundColor: '#FAFDFA'
  },

  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: '#CDE5D3',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 25,
    backgroundColor: '#FAFDFA'
  },

  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: '#333333'
  },

  showPassword: {
    color: '#2E8B57',
    fontWeight: '600',
    marginLeft: 10
  },

  loginButton: {
    height: 53,
    backgroundColor: '#2E8B57',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },

  disabledButton: {
    opacity: 0.6
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 25
  },

  registerText: {
    color: '#718477',
    fontSize: 14
  },

  registerLink: {
    color: '#2E8B57',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5
  },

  footer: {
    textAlign: 'center',
    color: '#91A397',
    fontSize: 12,
    marginTop: 25
  }
});
