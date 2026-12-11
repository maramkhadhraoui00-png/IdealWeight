
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';

import { saveMeasurement } from '../services/api';

export default function HomeScreen({ route, navigation }) {
  const user = route.params?.user;

  const [poids, setPoids] = useState('');
  const [taille, setTaille] = useState('');
  const [imc, setImc] = useState(null);
  const [categorie, setCategorie] = useState('');
  const [poidsMin, setPoidsMin] = useState(null);
  const [poidsMax, setPoidsMax] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculerIMC = async () => {
    const p = parseFloat(poids.replace(',', '.'));
    const t = parseFloat(taille.replace(',', '.'));

    if (!Number.isFinite(p) || !Number.isFinite(t) || p <= 0 || t <= 0) {
      Alert.alert(
        'Attention',
        'Veuillez saisir un poids et une taille valides.'
      );
      return;
    }

    if (!user?.id) {
      Alert.alert(
        'Erreur',
        'Utilisateur introuvable. Veuillez vous reconnecter.'
      );
      return;
    }

    const tailleMetres = t / 100;
    const resultat = p / (tailleMetres * tailleMetres);
    const imcArrondi = Number(resultat.toFixed(1));

    let cat = '';

    if (resultat < 18.5) {
      cat = 'Insuffisance pondérale';
    } else if (resultat < 25) {
      cat = 'Poids normal';
    } else if (resultat < 30) {
      cat = 'Surpoids';
    } else {
      cat = 'Obésité';
    }

    setImc(imcArrondi.toFixed(1));
    setCategorie(cat);
    setPoidsMin((18.5 * tailleMetres * tailleMetres).toFixed(1));
    setPoidsMax((24.9 * tailleMetres * tailleMetres).toFixed(1));

    try {
      setLoading(true);

      const resultatEnregistrement = await saveMeasurement(
        user.id,
        p,
        t,
        imcArrondi,
        cat
      );

      if (resultatEnregistrement.success) {
        Alert.alert(
          'Calcul terminé 💚',
          'Votre IMC a été calculé et votre mesure a été enregistrée dans votre historique.'
        );
      } else {
        Alert.alert(
          'IMC calculé',
          'Votre résultat est disponible, mais la mesure n’a pas été enregistrée : ' +
          (resultatEnregistrement.message || 'Erreur inconnue.')
        );
      }

    } catch (error) {
      console.log('ERREUR :', error);
      Alert.alert(
        'Erreur',
        'Le calcul est terminé, mais l’enregistrement a échoué.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>IdealWeight</Text>

        <Text style={styles.welcome}>
          Bonjour {user?.nom || 'Utilisateur'} !
        </Text>

        <Text style={styles.subtitle}>
          Prenez soin de votre santé.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Calculer mon IMC</Text>

        <Text style={styles.label}>Votre poids (kg)</Text>

        <TextInput
          style={styles.input}
          placeholder="Exemple : 63"
          keyboardType="decimal-pad"
          value={poids}
          onChangeText={setPoids}
        />

        <Text style={styles.label}>Votre taille (cm)</Text>

        <TextInput
          style={styles.input}
          placeholder="Exemple : 166"
          keyboardType="decimal-pad"
          value={taille}
          onChangeText={setTaille}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.disabledButton]}
          onPress={calculerIMC}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Calculer mon IMC</Text>
          )}
        </TouchableOpacity>
      </View>

      {imc !== null && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Votre résultat</Text>

          <Text style={styles.imc}>{imc}</Text>

          <Text style={styles.category}>{categorie}</Text>

          <Text style={styles.referenceTitle}>
            Votre intervalle de poids de référence
          </Text>

          <Text style={styles.reference}>
            {poidsMin} kg - {poidsMax} kg
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => navigation.navigate('History', { user })}
      >
        <Text style={styles.buttonText}>Voir mon historique</Text>
      </TouchableOpacity>

      <Text style={styles.note}>
        L'IMC est un indicateur général et ne remplace pas un avis médical.  MARAM KHADHRAOUI
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F8F4'
  },

  header: {
    padding: 25,
    paddingTop: 55
  },

  logo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#16845B'
  },

  welcome: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#183D30',
    marginTop: 25
  },

  subtitle: {
    color: '#829188',
    marginTop: 6
  },

  card: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 22,
    borderRadius: 20,
    elevation: 3
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#183D30',
    marginBottom: 15
  },

  label: {
    color: '#315344',
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 7
  },

  input: {
    backgroundColor: '#F4F8F5',
    borderWidth: 1,
    borderColor: '#DCEAE2',
    padding: 14,
    borderRadius: 12
  },

  button: {
    backgroundColor: '#16845B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25
  },

  disabledButton: {
    opacity: 0.6
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15
  },

  resultCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 3
  },

  resultTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#183D30'
  },

  imc: {
    fontSize: 45,
    fontWeight: 'bold',
    color: '#16845B',
    marginTop: 10
  },

  category: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#315344',
    marginTop: 5
  },

  referenceTitle: {
    color: '#718078',
    marginTop: 20
  },

  reference: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16845B',
    marginTop: 8
  },

  historyButton: {
    backgroundColor: '#315344',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center'
  },

  note: {
    color: '#829188',
    textAlign: 'center',
    marginHorizontal: 25,
    marginBottom: 30,
    fontSize: 12
  }
});
