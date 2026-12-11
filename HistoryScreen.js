
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { getMeasurements } from '../services/api';

export default function HistoryScreen({ route, navigation }) {
  const user = route.params?.user;

  const [historique, setHistorique] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  const chargerHistorique = async () => {
    if (!user?.id) {
      setErreur('Utilisateur introuvable. Veuillez vous reconnecter.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErreur('');

      const resultat = await getMeasurements(user.id);

      if (resultat.success) {
        setHistorique(resultat.mesures || []);
      } else {
        setErreur(resultat.message || 'Impossible de charger l’historique.');
      }

    } catch (error) {
      console.log('ERREUR HISTORIQUE :', error);
      setErreur('Une erreur est survenue pendant le chargement.');
    } finally {
      setLoading(false);
    }
  };

  // Actualiser l'historique chaque fois qu'on ouvre cette page
  useFocusEffect(
    useCallback(() => {
      chargerHistorique();
    }, [user?.id])
  );

  // Regrouper les mesures par mois
  const groupes = historique.reduce((acc, mesure) => {
    const date = String(mesure.date_mesure || '');
    const mois = date.substring(0, 7);

    if (!acc[mois]) {
      acc[mois] = [];
    }

    acc[mois].push(mesure);
    return acc;
  }, {});

  const moisTries = Object.keys(groupes).sort(
    (a, b) => b.localeCompare(a)
  );

  const afficherMois = (mois) => {
    const [annee, numeroMois] = mois.split('-');

    const date = new Date(
      Number(annee),
      Number(numeroMois) - 1,
      1
    );

    return date.toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric'
    });
  };

  const afficherDate = (dateTexte) => {
    if (!dateTexte) return 'Date inconnue';

    const date = String(dateTexte).substring(0, 10);
    const [annee, mois, jour] = date.split('-');

    return `${jour}/${mois}/${annee}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Retour</Text>
        </TouchableOpacity>

        <Text style={styles.logo}>IdealWeight</Text>

        <Text style={styles.title}>Mon historique</Text>

        <Text style={styles.subtitle}>
          Suivez l'évolution de votre poids.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Historique mensuel
        </Text>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#16845B" />
            <Text style={styles.emptyText}>
              Chargement de vos mesures...
            </Text>
          </View>

        ) : erreur !== '' ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              Erreur de chargement
            </Text>

            <Text style={styles.emptyText}>
              {erreur}
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={chargerHistorique}
            >
              <Text style={styles.buttonText}>
                Réessayer
              </Text>
            </TouchableOpacity>
          </View>

        ) : historique.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📊</Text>

            <Text style={styles.emptyTitle}>
              Aucune mesure enregistrée
            </Text>

            <Text style={styles.emptyText}>
              Vos mesures apparaîtront ici après vos premiers calculs.
            </Text>
          </View>

        ) : (
          <>
            <Text style={styles.count}>
              {historique.length} mesure(s) enregistrée(s)
            </Text>

            {moisTries.map((mois) => (
              <View key={mois} style={styles.monthSection}>

                <Text style={styles.monthTitle}>
                  {afficherMois(mois)}
                </Text>

                {groupes[mois].map((item) => (
                  <View key={item.id} style={styles.item}>

                    <View style={styles.itemHeader}>
                      <Text style={styles.date}>
                        {afficherDate(item.date_mesure)}
                      </Text>

                      <Text style={styles.weight}>
                        {Number(item.poids).toFixed(1)} kg
                      </Text>
                    </View>

                    <Text style={styles.imc}>
                      IMC : {Number(item.imc).toFixed(1)}
                    </Text>

                    <Text style={styles.category}>
                      {item.categorie}
                    </Text>

                    <Text style={styles.details}>
                      Taille : {Number(item.taille).toFixed(0)} cm
                    </Text>

                  </View>
                ))}

              </View>
            ))}
          </>
        )}
      </View>

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={chargerHistorique}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          Actualiser l'historique
        </Text>
      </TouchableOpacity>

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

  back: {
    color: '#16845B',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 25
  },

  logo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#16845B'
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#183D30',
    marginTop: 25
  },

  subtitle: {
    color: '#829188',
    marginTop: 8
  },

  card: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 22,
    borderRadius: 20,
    elevation: 3
  },

  cardTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#183D30',
    marginBottom: 20
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 40
  },

  emptyIcon: {
    fontSize: 45
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#315344',
    marginTop: 15,
    textAlign: 'center'
  },

  emptyText: {
    color: '#829188',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21
  },

  count: {
    color: '#718078',
    marginBottom: 15,
    fontSize: 13
  },

  monthSection: {
    marginTop: 12
  },

  monthTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#16845B',
    marginBottom: 10,
    textTransform: 'capitalize'
  },

  item: {
    padding: 15,
    backgroundColor: '#F4F8F5',
    borderRadius: 13,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16845B'
  },

  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  },

  date: {
    color: '#829188',
    fontSize: 13
  },

  weight: {
    color: '#16845B',
    fontSize: 20,
    fontWeight: 'bold'
  },

  imc: {
    color: '#315344',
    marginTop: 10,
    fontWeight: '600'
  },

  category: {
    color: '#16845B',
    marginTop: 5,
    fontWeight: 'bold'
  },

  details: {
    color: '#829188',
    marginTop: 5,
    fontSize: 13
  },

  retryButton: {
    backgroundColor: '#16845B',
    padding: 12,
    borderRadius: 10,
    marginTop: 20
  },

  refreshButton: {
    backgroundColor: '#315344',
    margin: 20,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center'
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15
  }
});
