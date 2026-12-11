
const API_URL = 'http://192.168.1.139/idealweight_api';

// Fonction commune pour communiquer avec PHP
async function envoyerRequete(url, donnees) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(donnees)
    });

    const texte = await response.text();

    console.log('URL PHP :', url);
    console.log('STATUT HTTP :', response.status);
    console.log('RÉPONSE PHP :', texte);

    let resultat;

    try {
      resultat = JSON.parse(texte);
    } catch (error) {
      return {
        success: false,
        message:
          `Réponse PHP invalide (HTTP ${response.status}) : ` +
          (texte.substring(0, 300) || 'Réponse vide')
      };
    }

    if (!response.ok) {
      return {
        ...resultat,
        success: false,
        message:
          (resultat.message || 'Erreur du serveur') +
          ` (HTTP ${response.status})`
      };
    }

    return resultat;

  } catch (error) {
    console.log('ERREUR RÉSEAU :', error);

    return {
      success: false,
      message: `Impossible de contacter le serveur : ${error.message}`
    };
  }
}

// INSCRIPTION
export async function registerUser(nom, email, mot_de_passe) {
  return envoyerRequete(
    `${API_URL}/auth/register.php`,
    {
      nom,
      email,
      mot_de_passe
    }
  );
}

// CONNEXION
export async function loginUser(email, mot_de_passe) {
  return envoyerRequete(
    `${API_URL}/auth/login.php`,
    {
      email,
      mot_de_passe
    }
  );
}

// ENREGISTREMENT D'UNE MESURE
export async function saveMeasurement(
  utilisateur_id,
  poids,
  taille,
  imc,
  categorie
) {
  return envoyerRequete(
    `${API_URL}/mesures/save.php`,
    {
      utilisateur_id,
      poids,
      taille,
      imc,
      categorie
    }
  );
}


// RÉCUPÉRER L'HISTORIQUE DES MESURES
export async function getMeasurements(utilisateur_id) {
  return envoyerRequete(
    `${API_URL}/mesures/history.php`,
    { utilisateur_id }
  );
}

