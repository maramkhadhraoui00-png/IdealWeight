
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { registerUser } from '../services/api';

export default function RegisterScreen({ navigation }) {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!nom || !email || !password || !confirmation) {
      Alert.alert('Attention', 'Veuillez remplir tous les champs.');
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Attention',
        'Le mot de passe doit contenir au moins 8 caractères.'
      );
      return;
    }

    if (password !== confirmation) {
      Alert.alert('Attention', 'Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      setLoading(true);

      const result = await registerUser(
        nom.trim(),
        email.trim().toLowerCase(),
        password
      );

      if (result.success) {
        Alert.alert(
          'Inscription réussie',
          'Votre compte a été créé avec succès !',
          [
            {
              text: 'Se connecter',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );
      } else {
        Alert.alert(
          'Erreur',
          result.message || "L'inscription a échoué."
        );
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur est survenue. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.logo}>💚 IdealWeight</Text>
      <Text style={styles.subtitle}>Commencez votre suivi santé.</Text>

      <View style={styles.card}>
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.description}>
          Rejoignez IdealWeight pour suivre votre poids.
        </Text>

        <Text style={styles.label}>Nom complet</Text>
        <TextInput
          style={styles.input}
          placeholder="Votre nom"
          value={nom}
          onChangeText={setNom}
        />

        <Text style={styles.label}>Adresse email</Text>
        <TextInput
          style={styles.input}
          placeholder="exemple@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="8 caractères minimum"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={styles.label}>Confirmer le mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="Confirmez votre mot de passe"
          secureTextEntry
          value={confirmation}
          onChangeText={setConfirmation}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Créer mon compte</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Déjà un compte ? </Text>
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            Se connecter
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F8F4',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#16845B',
    textAlign: 'center',
  },
  subtitle: {
    color: '#829188',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 23,
    borderRadius: 24,
    elevation: 4,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#183D30',
  },
  description: {
    color: '#718078',
    marginTop: 8,
    marginBottom: 15,
  },
  label: {
    color: '#315344',
    fontWeight: '600',
    marginTop: 13,
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F4F8F5',
    borderWidth: 1,
    borderColor: '#DCEAE2',
    padding: 14,
    borderRadius: 12,
  },
  button: {
    backgroundColor: '#16845B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  footerText: {
    color: '#718078',
  },
  link: {
    color: '#16845B',
    fontWeight: 'bold',
  },
});
