import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Award,
  Layers,
  Code2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  FileText,
  Sparkles,
  Database,
  ShieldCheck,
  Terminal,
  Zap,
  Lock,
  Shuffle,
  Home,
  HelpCircle,
  Check,
  RefreshCw,
  Trophy
} from 'lucide-react';

// ============================================================================
// DONNÉES DU COURS : MÉTADONNÉES DES SÉANCES (S1 À S6)
// ============================================================================
const SESSIONS = [
  {
    id: 'S1',
    number: 'Séance 1',
    title: 'Modèle relationnel, grain et requêtes SQL',
    subtitle: 'Grain des résultats, jointures, NULL, agrégats et bornes temporelles',
    ilo: 'ILO-5 & ILO-6',
    icon: Database,
    color: 'bg-rose-900',
    badgeBg: 'bg-rose-100 text-rose-900 border-rose-200',
    memo: [
      {
        title: 'Le grain du résultat',
        content:
          'Toujours identifier ce que représente une ligne en sortie avant d’écrire SELECT. Une jointure (JOIN) multiplie les lignes selon la cardinalité (ex: 1 don avec 2 poches produit 2 lignes).'
      },
      {
        title: 'WHERE vs HAVING',
        content:
          'WHERE filtre les lignes brutes AVANT le regroupement. GROUP BY fixe le grain de synthèse. HAVING filtre les groupes APRÈS le calcul des agrégats.'
      },
      {
        title: 'LEFT JOIN et filtre dans ON vs WHERE',
        content:
          'Pour conserver les lignes de gauche sans correspondance (ex: sites sans CGR), le filtre sur la table de droite doit être dans la clause ON, jamais dans WHERE (sinon les lignes complétées par NULL sont éliminées).'
      },
      {
        title: 'COUNT, AVG et lignes vides',
        content:
          'COUNT(*) compte toutes les lignes ; COUNT(col) ignore les NULL. Sans GROUP BY et sans ligne retenue : COUNT(*) vaut 0, tandis que AVG/MIN/MAX renvoient NULL (sur 1 ligne). Avec GROUP BY : 0 ligne.'
      },
      {
        title: 'Intervalles temporels TIMESTAMP',
        content:
          "Pour couvrir du 9 au 13 mars inclus sur un TIMESTAMP, utiliser un intervalle semi-ouvert : horodatage >= TIMESTAMP '2026-03-09 00:00:00' AND horodatage < TIMESTAMP '2026-03-14 00:00:00'."
      }
    ]
  },
  {
    id: 'S2',
    number: 'Séance 2',
    title: 'Contraintes et intégrité déclarative',
    subtitle: 'NOT NULL, CHECK (UNKNOWN), UNIQUE, FOREIGN KEY et ON DELETE',
    ilo: 'ILO-2 & ILO-6',
    icon: ShieldCheck,
    color: 'bg-purple-900',
    badgeBg: 'bg-purple-100 text-purple-900 border-purple-200',
    memo: [
      {
        title: 'CHECK et logique trivaluée (UNKNOWN)',
        content:
          'CHECK refuse uniquement lorsque l’expression vaut FALSE. Si une colonne est NULL, la comparaison vaut UNKNOWN et la ligne est ACCEPTÉE (sauf si NOT NULL est ajouté).'
      },
      {
        title: 'PRIMARY KEY vs UNIQUE',
        content:
          'PRIMARY KEY = unicité + NOT NULL (une seule par table). UNIQUE autorise par défaut plusieurs valeurs NULL (considérées comme distinctes).'
      },
      {
        title: 'Politiques ON DELETE',
        content:
          'NO ACTION (défaut) / RESTRICT : refuse la suppression du parent si des enfants existent. CASCADE : supprime les enfants en cascade (échoue totalement si un niveau inférieur bloque). SET NULL : met la FK à NULL (échoue si NOT NULL).'
      },
      {
        title: 'DEFAULT et ALTER TABLE',
        content:
          'DEFAULT s’applique uniquement si la colonne est omise ou vaut DEFAULT ; il ne remplace pas un NULL explicite. ALTER TABLE ADD CONSTRAINT vérifie les lignes existantes et échoue si une ligne viole la règle.'
      }
    ]
  },
  {
    id: 'S3',
    number: 'Séance 3',
    title: 'Fonctions PL/pgSQL',
    subtitle: 'Contrat, SELECT INTO, variable FOUND, boucles FOR et RETURNS TABLE',
    ilo: 'ILO-1 & ILO-5',
    icon: Code2,
    color: 'bg-indigo-900',
    badgeBg: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    memo: [
      {
        title: 'SELECT INTO et FOUND',
        content:
          'Si 0 ligne est trouvée (sans STRICT), la variable cible est écrasée par NULL et FOUND vaut FALSE. Si 1 ligne contient NULL, la variable vaut NULL mais FOUND vaut TRUE.'
      },
      {
        title: 'Piège COUNT(*) et EXISTS',
        content:
          'SELECT COUNT(*) (sans GROUP BY) et SELECT EXISTS(...) retournent toujours 1 ligne : FOUND vaut donc systématiquement TRUE, même si le compte vaut 0 ou EXISTS vaut FALSE.'
      },
      {
        title: 'Boucles FOR et cumuls',
        content:
          'Toujours initialiser les variables de cumul (v_total INTEGER := 0;), car NULL + 450 = NULL. Si la requête de la boucle ne renvoie aucune ligne, aucun passage n’est effectué.'
      },
      {
        title: 'RETURNS TABLE et RETURN QUERY',
        content:
          'RETURN QUERY ajoute des lignes au résultat sans quitter la fonction (contrairement au RETURN scalaire). Préfixer colonnes et variables pour éviter les conflits avec les noms de sortie.'
      }
    ]
  },
  {
    id: 'S4',
    number: 'Séance 4',
    title: 'Procédures et contrôle de flux',
    subtitle: 'CALL, modes IN/OUT/INOUT, IF/IS NULL, RAISE, ROW_COUNT et approche ensembliste',
    ilo: 'ILO-1 & ILO-6',
    icon: Terminal,
    color: 'bg-slate-800',
    badgeBg: 'bg-slate-200 text-slate-800 border-slate-300',
    memo: [
      {
        title: 'CALL et transactions',
        content:
          'Une procédure n’a pas de RETURNS et s’appelle avec CALL. CALL ne valide pas automatiquement une transaction (pas de COMMIT implicite).'
      },
      {
        title: 'Paramètres IN, OUT, INOUT',
        content:
          'IN : entrée seule. OUT : sortie restituée (passer NULL ou une variable lors du CALL). INOUT : entrée transmise, modifiée et restituée.'
      },
      {
        title: 'FOUND, ROW_COUNT et PERFORM',
        content:
          'GET DIAGNOSTICS v_nb = ROW_COUNT copie le nombre de lignes affectées. Attention : toute instruction SQL suivante (y compris PERFORM) écrase FOUND et ROW_COUNT !'
      },
      {
        title: 'RAISE NOTICE vs RAISE EXCEPTION',
        content:
          'RAISE NOTICE affiche un message et poursuit le bloc. RAISE EXCEPTION interrompt immédiatement la routine et annule les écritures effectuées par le CALL.'
      }
    ]
  },
  {
    id: 'S5',
    number: 'Séance 5',
    title: 'Triggers et automatisations',
    subtitle: 'Événement, moment BEFORE/AFTER, granularité ROW/STATEMENT, NEW/OLD et arbitrage',
    ilo: 'ILO-2 & ILO-6',
    icon: Zap,
    color: 'bg-amber-900',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-200',
    memo: [
      {
        title: 'Cycle du trigger',
        content:
          'Défini par : Événement (INSERT/UPDATE/DELETE) + Moment (BEFORE/AFTER) + Granularité (FOR EACH ROW / FOR EACH STATEMENT).'
      },
      {
        title: 'Variables NEW, OLD et TG_OP',
        content:
          'INSERT : NEW existe, OLD vaut NULL. DELETE : OLD existe, NEW vaut NULL. UPDATE : OLD et NEW existent. TG_OP vaut INSERT, UPDATE ou DELETE.'
      },
      {
        title: 'Valeurs de retour en BEFORE ROW',
        content:
          'RETURN NEW (ou OLD en DELETE) valide la ligne. RETURN NULL annule silencieusement l’opération pour la ligne courante. RAISE EXCEPTION annule toute la requête. En AFTER, le retour est ignoré.'
      },
      {
        title: 'WHEN vs IF et Arbitrage',
        content:
          'WHEN (OLD.x IS DISTINCT FROM NEW.x) évite même d’appeler la fonction trigger. Contrainte = intégrité de ligne ; Trigger = réaction locale obligatoire (historique) ; Application = effet externe (email).'
      }
    ]
  },
  {
    id: 'S6',
    number: 'Séance 6',
    title: 'Transactions, ACID et concurrence',
    subtitle: 'Cycle transactionnel, SAVEPOINT, ACID, READ COMMITTED et mise à jour perdue',
    ilo: 'ILO-3 & ILO-6',
    icon: Lock,
    color: 'bg-emerald-900',
    badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    memo: [
      {
        title: 'Cycle et état d’échec',
        content:
          'BEGIN ouvre la transaction, COMMIT valide, ROLLBACK annule. Après une erreur SQL dans un bloc BEGIN, toute commande est refusée jusqu’au ROLLBACK (ou ROLLBACK TO SAVEPOINT).'
      },
      {
        title: 'Propriétés ACID',
        content:
          'Atomicité (tout ou rien), Cohérence (contraintes respectées après validation), Isolation (visibilité entre sessions), Durabilité (survie à une panne après COMMIT).'
      },
      {
        title: 'Anomalies en READ COMMITTED',
        content:
          'Lecture sale (Dirty Read) : ÉVITÉE (on ne lit jamais les écritures non validées). Lecture non reproductible et Mise à jour perdue (Lost Update) : POSSIBLES.'
      },
      {
        title: 'Mise à jour perdue',
        content:
          'Deux sessions lisent le même état initial (ex: siège libre) ; la seconde écrit après le COMMIT de la première sans revérifier la condition dans son WHERE, écrasant la décision validée.'
      }
    ]
  }
];

// ============================================================================
// BANQUE DE 30 QCM (5 PAR SÉANCE) BASÉE SUR LES EXEMPLES EXACTES DU COURS
// ============================================================================
const QUESTIONS = [
  // -------------------- SÉANCE 1 --------------------
  {
    id: 's1-q1',
    session: 'S1',
    difficulty: 'Fondamental',
    question:
      'On dispose des sites Nord (id=1) et Sud (id=2). La table production contient uniquement (1, 931, \'CGR\') et (2, 932, \'PLASMA\'). Que renvoie la requête suivante ?',
    code: `SELECT si.nom, COUNT(pr.poche_id) AS nb_cgr
FROM don.sites AS si
LEFT JOIN production AS pr
  ON pr.site_id = si.site_id AND pr.type_produit = 'CGR'
GROUP BY si.site_id, si.nom
ORDER BY si.site_id;`,
    options: [
      'Nord | 1 uniquement (Sud est éliminé car il n’a pas de CGR)',
      'Nord | 1 et Sud | 0',
      'Nord | 1 et Sud | 1 (car Sud a une poche PLASMA)',
      'Nord | 1 et Sud | NULL'
    ],
    correctIndex: 1,
    explanation:
      'Grâce au LEFT JOIN et au placement du filtre pr.type_produit = \'CGR\' dans la clause ON (et non dans WHERE), le site Sud est conservé avec des colonnes NULL côté production. COUNT(pr.poche_id) ignore NULL et renvoie donc 0 pour Sud.',
    takeaway:
      'Avec LEFT JOIN, placer un filtre sur la table de droite dans ON conserve les lignes de gauche sans correspondance ; le placer dans WHERE transformerait la jointure en INNER JOIN.'
  },
  {
    id: 's1-q2',
    session: 'S1',
    difficulty: 'Intermédiaire',
    question:
      'Une table don.dons contient 3 dons (721, 722, 723), dont un seul possède un commentaire_logistique non NULL. Que produit cette requête ?',
    code: `SELECT COUNT(*) AS dons,
       COUNT(commentaire_logistique) AS commentaires
FROM don.dons
WHERE don_id > 9999; -- aucune ligne ne correspond`,
    options: [
      'Aucune ligne n’est renvoyée (ensemble vide)',
      'Une ligne : dons = NULL, commentaires = NULL',
      'Une ligne : dons = 0, commentaires = 0',
      'Une ligne : dons = 0, commentaires = NULL'
    ],
    correctIndex: 2,
    explanation:
      'Sans clause GROUP BY, une requête comportant uniquement des fonctions d’agrégation produit toujours exactement une ligne de synthèse, même si le WHERE ne retient aucune ligne. COUNT(*) et COUNT(colonne) renvoient tous deux 0 sur un ensemble vide (contrairement à AVG, MIN ou MAX qui renvoient NULL).',
    takeaway:
      'Sans GROUP BY et sur 0 ligne retenue : COUNT renvoie 0, tandis que AVG, MIN et MAX renvoient NULL.'
  },
  {
    id: 's1-q3',
    session: 'S1',
    difficulty: 'Intermédiaire',
    question:
      'La colonne horodatage est de type TIMESTAMP. Quelle condition WHERE permet de sélectionner tous les dons effectués du 9 mars 2026 au 13 mars 2026 inclus, sans perdre les heures du dernier jour ?',
    code: `-- horodatage est un TIMESTAMP (date + heure)`,
    options: [
      "WHERE horodatage BETWEEN DATE '2026-03-09' AND DATE '2026-03-13'",
      "WHERE horodatage >= TIMESTAMP '2026-03-09 00:00:00' AND horodatage < TIMESTAMP '2026-03-14 00:00:00'",
      "WHERE horodatage >= TIMESTAMP '2026-03-09 00:00:00' AND horodatage <= TIMESTAMP '2026-03-13 00:00:00'",
      "WHERE horodatage = DATE '2026-03-09' OR horodatage = DATE '2026-03-13'"
    ],
    correctIndex: 1,
    explanation:
      'Lorsqu’une DATE est comparée à un TIMESTAMP, elle est convertie à 00:00:00. Ainsi, BETWEEN \'2026-03-09\' AND \'2026-03-13\' exclut tout le 13 mars après minuit. L’intervalle semi-ouvert [9 mars 00:00, 14 mars 00:00[ inclut exactement toutes les secondes du 9 au 13 mars.',
    takeaway:
      'Sur un TIMESTAMP, toujours utiliser un intervalle semi-ouvert (>= début inclus, < lendemain de la fin exclu).'
  },
  {
    id: 's1-q4',
    session: 'S1',
    difficulty: 'Fondamental',
    question:
      'La table don.dons contient 3 dons (711, 712, 713), chacun ayant exactement deux poches (CGR et PLASMA) dans don.poches. Que renvoie la requête suivante ?',
    code: `SELECT COUNT(*) AS nb
FROM don.dons AS dn
JOIN don.poches AS po ON po.don_id = dn.don_id;`,
    options: [
      '3 (le nombre de dons)',
      '6 (le nombre de couples don-poche après jointure)',
      '2 (le nombre de types de produits)',
      'Une erreur car GROUP BY est manquant'
    ],
    correctIndex: 1,
    explanation:
      'La jointure entre dons et poches change le grain de la table résultante : chaque ligne représente désormais une poche rattachée à un don. Avec 3 dons de 2 poches chacun, il y a 6 lignes. Pour compter les dons après jointure, il faudrait COUNT(DISTINCT dn.don_id) ou interroger directement don.dons.',
    takeaway:
      'Une jointure 1-N démultiplie les lignes : vérifiez toujours le grain avant d’utiliser COUNT(*) ou SUM().'
  },
  {
    id: 's1-q5',
    session: 'S1',
    difficulty: 'Piège classique',
    question:
      'On exécute la requête suivante sur la table ventes(boutique, jour). Quel comportement observe-t-on ?',
    code: `SELECT boutique, COUNT(*) AS nb
FROM ventes
GROUP BY boutique
ORDER BY jour DESC;`,
    options: [
      'Elle trie chaque boutique selon sa date de vente la plus récente',
      'Elle produit une erreur SQL car la colonne jour n’est ni dans GROUP BY ni dans une fonction d’agrégation',
      'Elle renvoie une ligne par couple (boutique, jour)',
      'Elle ignore silencieusement la clause ORDER BY'
    ],
    correctIndex: 1,
    explanation:
      'Après GROUP BY boutique, le grain de la sortie est d’une ligne par boutique. La colonne jour n’a plus une valeur unique par groupe : PostgreSQL rejette donc ORDER BY jour DESC à la compilation. Pour trier par nombre décroissant tout en gardant le grain boutique, il faut écrire ORDER BY nb DESC.',
    takeaway:
      'Après un GROUP BY, seules les colonnes de regroupement ou des expressions agrégées peuvent apparaître dans SELECT, HAVING ou ORDER BY.'
  },

  // -------------------- SÉANCE 2 --------------------
  {
    id: 's2-q1',
    session: 'S2',
    difficulty: 'Piège classique',
    question:
      'Soit la table suivante (sans contrainte NOT NULL). Parmi les 4 insertions indépendantes suivantes, lesquelles sont ACCEPTÉES par PostgreSQL ?',
    code: `CREATE TABLE test_volume (
  id INTEGER PRIMARY KEY,
  volume_ml INTEGER CHECK (volume_ml BETWEEN 420 AND 480)
);
-- 1) INSERT INTO test_volume VALUES (1, 419);
-- 2) INSERT INTO test_volume VALUES (2, 420);
-- 3) INSERT INTO test_volume VALUES (3, 480);
-- 4) INSERT INTO test_volume VALUES (4, NULL);`,
    options: [
      'Uniquement 2 et 3',
      '2, 3 et 4 (NULL est accepté par CHECK)',
      'Uniquement 4',
      'Toutes les 4 sont acceptées'
    ],
    correctIndex: 1,
    explanation:
      'BETWEEN inclut les bornes (420 et 480 sont acceptés, 419 est refusé car FALSE). Pour NULL, la comparaison NULL BETWEEN 420 AND 480 évalue à UNKNOWN. Or une contrainte CHECK ne rejette que le résultat FALSE : NULL est donc accepté tant que NOT NULL n’est pas ajouté.',
    takeaway:
      'CHECK refuse FALSE, mais accepte TRUE et UNKNOWN (donc NULL). Toujours combiner CHECK et NOT NULL si la valeur est obligatoire.'
  },
  {
    id: 's2-q2',
    session: 'S2',
    difficulty: 'Fondamental',
    question:
      'Dans la table contacts(id INTEGER PRIMARY KEY, courriel TEXT UNIQUE), on exécute successivement : (1, NULL), (2, NULL), (3, \'a@test.fr\'), (4, \'a@test.fr\'). Que se passe-t-il ?',
    code: `CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  courriel TEXT UNIQUE
);`,
    options: [
      '(1, NULL) passe, (2, NULL) échoue car NULL est déjà présent',
      '(1, NULL), (2, NULL) et (3, \'a@test.fr\') passent ; (4, \'a@test.fr\') échoue',
      'Toutes les 4 insertions réussissent',
      '(1, NULL) échoue immédiatement car UNIQUE interdit NULL'
    ],
    correctIndex: 1,
    explanation:
      'Dans le comportement SQL standard par défaut de PostgreSQL, deux valeurs NULL ne sont jamais considérées comme égales par une contrainte UNIQUE. Ainsi, plusieurs lignes peuvent avoir courriel = NULL, tandis qu’un doublon de valeur non nulle (\'a@test.fr\') est rejeté.',
    takeaway:
      'UNIQUE considère les valeurs NULL comme distinctes les unes des autres. Ajoutez NOT NULL si une seule absence ou aucune absence n’est tolérée.'
  },
  {
    id: 's2-q3',
    session: 'S2',
    difficulty: 'Intermédiaire',
    question:
      'On crée les tables sites et collectes ci-dessous, puis on insère le site 41 et la collecte (51001, 41). Que produit DELETE FROM sites WHERE site_id = 41; ?',
    code: `CREATE TABLE sites (site_id INTEGER PRIMARY KEY);
CREATE TABLE collectes (
  collecte_id INTEGER PRIMARY KEY,
  site_id INTEGER NOT NULL REFERENCES sites(site_id) ON DELETE SET NULL
);`,
    options: [
      'Le CREATE TABLE échoue car ON DELETE SET NULL est incompatible avec NOT NULL',
      'Le DELETE réussit et passe collectes.site_id à NULL',
      'Le CREATE TABLE réussit, mais le DELETE échoue en violant la contrainte NOT NULL de collectes',
      'Le DELETE supprime également la collecte 51001'
    ],
    correctIndex: 2,
    explanation:
      'PostgreSQL accepte la déclaration DDL (CREATE TABLE). En revanche, lors de l’exécution du DELETE sur le site 41, l’action référentielle tente de mettre site_id à NULL dans collectes, ce qui déclenche immédiatement une violation de la contrainte NOT NULL. La suppression est annulée.',
    takeaway:
      'Les actions automatiques (ON DELETE SET NULL / CASCADE) restent soumises à toutes les autres contraintes des tables concernées.'
  },
  {
    id: 's2-q4',
    session: 'S2',
    difficulty: 'Intermédiaire',
    question:
      'Soit sites (41) référencé par collectes (51, site_id=41) avec ON DELETE CASCADE, elle-même référencée par dons (71, collecte_id=51) SANS clause ON DELETE (donc NO ACTION). Que se passe-t-il si on exécute DELETE FROM sites WHERE id = 41; ?',
    code: `CREATE TABLE sites (id INTEGER PRIMARY KEY);
CREATE TABLE collectes (id INTEGER PRIMARY KEY, site_id INTEGER REFERENCES sites(id) ON DELETE CASCADE);
CREATE TABLE dons (id INTEGER PRIMARY KEY, collecte_id INTEGER REFERENCES collectes(id));`,
    options: [
      'Le site 41 et la collecte 51 sont supprimés, le don 71 devient orphelin',
      'Les trois lignes (41, 51 et 71) sont supprimées en cascade',
      'Le DELETE est refusé : aucune des trois lignes n’est supprimée',
      'Le site 41 est supprimé, mais la collecte 51 est conservée'
    ],
    correctIndex: 2,
    explanation:
      'La suppression du site 41 se propage en CASCADE vers la collecte 51. Mais la suppression de la collecte 51 est bloquée par la clé étrangère de dons (en NO ACTION par défaut) car le don 71 la référence encore. L’ensemble de l’instruction échoue atomiquement : aucune ligne n’est supprimée.',
    takeaway:
      'Une suppression en cascade peut être arrêtée plus loin dans la chaîne de dépendances ; dans ce cas, il n’y a aucune suppression partielle.'
  },
  {
    id: 's2-q5',
    session: 'S2',
    difficulty: 'Fondamental',
    question:
      'Soit la table etats_poches(id INTEGER PRIMARY KEY, etat TEXT NOT NULL DEFAULT \'disponible\'). Que produit l’exécution de : INSERT INTO etats_poches (id, etat) VALUES (1, NULL); ?',
    code: `CREATE TABLE etats_poches (
  id INTEGER PRIMARY KEY,
  etat TEXT NOT NULL DEFAULT 'disponible'
);`,
    options: [
      'La ligne (1, \'disponible\') est insérée grâce au DEFAULT',
      'La commande échoue avec une erreur de violation de contrainte NOT NULL',
      'La ligne (1, NULL) est insérée car DEFAULT désactive NOT NULL',
      'La ligne (1, \'\') est insérée'
    ],
    correctIndex: 1,
    explanation:
      'La valeur par défaut (DEFAULT) n’est utilisée que lorsque la colonne est omise dans la liste des colonnes de l’INSERT ou lorsque le mot-clé DEFAULT est explicitement passé. Fournir explicitement NULL tente d’insérer NULL, ce qui est rejeté par NOT NULL.',
    takeaway:
      'DEFAULT fournit une valeur en cas d’omission ; il ne remplace jamais un NULL fourni explicitement.'
  },

  // -------------------- SÉANCE 3 --------------------
  {
    id: 's3-q1',
    session: 'S3',
    difficulty: 'Piège classique',
    question:
      'Dans une fonction PL/pgSQL, v_id est initialisé à 99. La table don.groupes ne contient pas le code \'ZZ\'. Quelles sont les valeurs de v_id et FOUND après ce SELECT INTO ?',
    code: `v_id INTEGER := 99;
SELECT gr.groupe_id INTO v_id
FROM don.groupes AS gr
WHERE gr.code = 'ZZ';`,
    options: [
      'v_id = 99 et FOUND = FALSE',
      'v_id = NULL et FOUND = FALSE',
      'v_id = NULL et FOUND = TRUE',
      'Une exception NO_DATA_FOUND est levée automatiquement'
    ],
    correctIndex: 1,
    explanation:
      'Sans le mot-clé STRICT, un SELECT INTO qui ne trouve aucune ligne ne lève pas d’erreur : il écrase la variable destination avec NULL et positionne la variable booléenne système FOUND à FALSE.',
    takeaway:
      'SELECT INTO sans STRICT remplace toujours la valeur précédente de la variable par NULL lorsqu’aucune ligne n’est trouvée.'
  },
  {
    id: 's3-q2',
    session: 'S3',
    difficulty: 'Piège classique',
    question:
      'Aucune poche ne correspond aux critères du WHERE ci-dessous. Que valent v_stock et FOUND juste après l’exécution de ce SELECT INTO ?',
    code: `SELECT COUNT(*) INTO v_stock
FROM don.poches AS po
WHERE po.groupe_id = 7 AND po.etat = 'disponible';`,
    options: [
      'v_stock = 0 et FOUND = FALSE',
      'v_stock = NULL et FOUND = FALSE',
      'v_stock = 0 et FOUND = TRUE',
      'v_stock = NULL et FOUND = TRUE'
    ],
    correctIndex: 2,
    explanation:
      'Une requête d’agrégation COUNT(*) sans GROUP BY retourne toujours exactement 1 ligne contenant la valeur 0. Puisqu’une ligne a bien été retournée au SELECT INTO, PostgreSQL positionne FOUND à TRUE ! Tester IF NOT FOUND après un COUNT(*) est donc un bug classique.',
    takeaway:
      'FOUND indique si au moins une LIGNE a été retournée par la requête, pas si le résultat métier est non nul.'
  },
  {
    id: 's3-q3',
    session: 'S3',
    difficulty: 'Fondamental',
    question:
      'Le donneur 71 possède deux dons de volumes 450 et 470. Le donneur 73 n’a aucun don. Que retourne cette fonction pour don.total_sans_init(71) puis don.total_sans_init(73) ?',
    code: `CREATE FUNCTION don.total_sans_init(p_id INTEGER) RETURNS INTEGER AS $$
DECLARE
  v_total INTEGER; -- non initialisé !
  v_don RECORD;
BEGIN
  FOR v_don IN SELECT volume_ml FROM don.dons WHERE donneur_id = p_id LOOP
    v_total := v_total + v_don.volume_ml;
  END LOOP;
  RETURN v_total;
END;
$$ LANGUAGE plpgsql;`,
    options: [
      '920 pour 71, et 0 pour 73',
      'NULL pour 71, et NULL pour 73',
      '920 pour 71, et NULL pour 73',
      'Erreur d’exécution car v_total n’est pas initialisé'
    ],
    correctIndex: 1,
    explanation:
      'En PL/pgSQL, une variable déclarée sans valeur initiale vaut NULL. Pour 71, au premier tour de boucle, NULL + 450 évalue à NULL, et ainsi de suite : la fonction retourne NULL. Pour 73, la boucle ne s’exécute pas et v_total reste NULL. Il faut toujours écrire v_total INTEGER := 0;.',
    takeaway:
      'En SQL/PL/pgSQL, toute opération arithmétique avec NULL donne NULL. Toujours initialiser les variables d’accumulation à 0.'
  },
  {
    id: 's3-q4',
    session: 'S3',
    difficulty: 'Intermédiaire',
    question:
      'Que renvoie l’appel SELECT * FROM don.deux_lignes(); avec la fonction suivante ?',
    code: `CREATE FUNCTION don.deux_lignes()
RETURNS TABLE (n INTEGER) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY SELECT 1;
  RETURN QUERY SELECT 2;
END;
$$;`,
    options: [
      'Une seule ligne contenant 1 (le premier RETURN QUERY quitte la fonction)',
      'Deux lignes : 1 et 2',
      'Une erreur de syntaxe car on ne peut écrire qu’un seul RETURN QUERY',
      'Une seule ligne contenant 2 (le second écrase le premier)'
    ],
    correctIndex: 1,
    explanation:
      'Contrairement à l’instruction RETURN d’une fonction scalaire qui termine immédiatement l’exécution, RETURN QUERY ajoute les lignes produites à l’ensemble de résultats en cours et poursuit l’exécution du bloc.',
    takeaway:
      'RETURN QUERY empile des lignes dans le résultat sans interrompre la fonction ; un RETURN sans expression termine la fonction.'
  },
  {
    id: 's3-q5',
    session: 'S3',
    difficulty: 'Intermédiaire',
    question:
      'Pourquoi la fonction suivante échoue-t-elle ou produit-elle une ambiguïté lors de son exécution ?',
    code: `CREATE FUNCTION don.liste_ids()
RETURNS TABLE (poche_id BIGINT) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY SELECT poche_id FROM don.poches;
END;
$$;`,
    options: [
      'Il manque un mot-clé INTO dans le SELECT',
      'Le nom poche_id est ambigu entre la colonne de sortie RETURNS TABLE(poche_id) et la colonne de la table don.poches',
      'Une fonction RETURNS TABLE ne peut pas être écrite en plpgsql',
      'Il faut appeler la fonction avec CALL don.liste_ids()'
    ],
    correctIndex: 1,
    explanation:
      'Dans PL/pgSQL, les colonnes déclarées dans RETURNS TABLE(...) sont traitées comme des variables locales visibles dans tout le corps de la fonction. Écrire SELECT poche_id FROM don.poches crée un conflit de nommage (column reference "poche_id" is ambiguous). Il faut qualifier par un alias : SELECT po.poche_id FROM don.poches AS po.',
    takeaway:
      'Toujours utiliser un alias de table (po.poche_id) dans les requêtes embarquées pour éviter tout conflit avec les paramètres ou colonnes de sortie.'
  },

  // -------------------- SÉANCE 4 --------------------
  {
    id: 's4-q1',
    session: 'S4',
    difficulty: 'Piège classique',
    question:
      'Un développeur écrit la garde suivante en début de procédure. Que se passe-t-il si on appelle la procédure avec p_id = NULL ?',
    code: `IF p_id = NULL THEN
  RAISE EXCEPTION 'identifiant absent';
ELSIF p_id <= 0 THEN
  RAISE EXCEPTION 'identifiant non positif';
ELSE
  RAISE NOTICE 'entree acceptee';
END IF;`,
    options: [
      'L’exception "identifiant absent" est levée',
      'L’exception "identifiant non positif" est levée',
      'Aucune exception n’est levée : le message "entree acceptee" s’affiche !',
      'PostgreSQL signale une erreur de compilation sur "= NULL"'
    ],
    correctIndex: 2,
    explanation:
      'En logique trivaluée SQL, comparer une valeur à NULL avec l’opérateur = (p_id = NULL) renvoie toujours UNKNOWN (jamais TRUE). De même, NULL <= 0 renvoie UNKNOWN. Les deux conditions étant non vraies, l’exécution entre dans la branche ELSE ! Il faut impérativement écrire IF p_id IS NULL.',
    takeaway:
      'Ne jamais écrire "= NULL" ou "<> NULL". Toujours utiliser "IS NULL" ou "IS NOT NULL".'
  },
  {
    id: 's4-q2',
    session: 'S4',
    difficulty: 'Piège classique',
    question:
      'La poche 900318 existe dans la base, mais son état est déjà \'non_conforme\'. On exécute le bloc suivant. Que se passe-t-il ?',
    code: `DO $$
BEGIN
  UPDATE don.poches SET etat = 'non_conforme'
  WHERE poche_id = 900318 AND etat = 'disponible';

  PERFORM 1 FROM don.poches WHERE poche_id = 900318;

  IF FOUND THEN
    RAISE NOTICE 'Poche retiree';
  END IF;
END;
$$;`,
    options: [
      'Rien ne s’affiche car l’UPDATE n’a modifié aucune ligne',
      'Le message "Poche retiree" s’affiche à tort car PERFORM a écrasé FOUND',
      'PERFORM provoque une erreur car il n’a pas de clause INTO',
      'FOUND vaut FALSE car la poche était déjà non_conforme'
    ],
    correctIndex: 1,
    explanation:
      'L’UPDATE ne touche aucune ligne (FOUND passe à FALSE). Mais immédiatement après, PERFORM exécute un SELECT qui trouve la poche 900318 et remet FOUND à TRUE ! Le test IF FOUND lit donc le résultat du PERFORM et non celui de l’UPDATE.',
    takeaway:
      'FOUND et ROW_COUNT sont mis à jour après CHAQUE instruction SQL (y compris PERFORM). Capturez-les immédiatement avant toute autre requête.'
  },
  {
    id: 's4-q3',
    session: 'S4',
    difficulty: 'Intermédiaire',
    question:
      'La poche 900318 est déjà \'non_conforme\'. On exécute un UPDATE sans filtrer sur l’état actuel. Que valent v_nb et FOUND ?',
    code: `DO $$
DECLARE v_nb BIGINT;
BEGIN
  UPDATE don.poches SET etat = 'non_conforme' WHERE poche_id = 900318;
  GET DIAGNOSTICS v_nb = ROW_COUNT;
  RAISE NOTICE 'lignes=%; trouve=%', v_nb, FOUND;
END;
$$;`,
    options: [
      'lignes=0; trouve=f (car la valeur n’a pas changé)',
      'lignes=1; trouve=t (car la ligne a satisfait le prédicat WHERE)',
      'lignes=1; trouve=f',
      'GET DIAGNOSTICS remet FOUND à FALSE'
    ],
    correctIndex: 1,
    explanation:
      'Pour PostgreSQL, un UPDATE compte toutes les lignes sélectionnées par la clause WHERE et réécrites, même si la nouvelle valeur est identique à l’ancienne. GET DIAGNOSTICS copie ROW_COUNT sans modifier FOUND.',
    takeaway:
      'ROW_COUNT et FOUND mesurent les lignes ciblées par le WHERE, pas les changements effectifs de valeur. Ajoutez AND etat <> \'non_conforme\' si vous voulez compter uniquement les transitions.'
  },
  {
    id: 's4-q4',
    session: 'S4',
    difficulty: 'Intermédiaire',
    question:
      'Dans une session psql (sans transaction ouverte au préalable), on exécute : BEGIN; CALL retirer_poche_bilan(900318, NULL); (qui renvoie TRUE et passe l’état à non_conforme), puis ROLLBACK;. Quel est l’état final de la poche 900318 ?',
    code: `BEGIN;
CALL don.retirer_poche_bilan(900318, NULL); -- sortie : TRUE
ROLLBACK;`,
    options: [
      'non_conforme, car CALL valide automatiquement ses écritures',
      'disponible (état initial), car CALL s’exécute dans la transaction ouverte par BEGIN',
      'ROLLBACK échoue car CALL a déjà fermé la transaction',
      'non_conforme, car la sortie OUT vaut TRUE'
    ],
    correctIndex: 1,
    explanation:
      'Appeler une procédure via CALL n’implique pas de COMMIT automatique. Si une transaction explicite a été ouverte par BEGIN, l’ensemble des écritures effectuées par la procédure est annulé lors du ROLLBACK.',
    takeaway:
      'CALL ne valide pas automatiquement une transaction ; l’autocommit dépend du mode de connexion du client.'
  },
  {
    id: 's4-q5',
    session: 'S4',
    difficulty: 'Fondamental',
    question:
      'Une procédure dispose de la signature : CREATE PROCEDURE ajouter_au_bilan(IN p_nombre BIGINT, INOUT p_total BIGINT). Comment l’appeler directement en SQL ?',
    code: `CREATE PROCEDURE don.ajouter_au_bilan(
  IN p_nombre BIGINT,
  INOUT p_total BIGINT
) LANGUAGE plpgsql AS $$ ... $$;`,
    options: [
      'SELECT don.ajouter_au_bilan(2, 10);',
      'CALL don.ajouter_au_bilan(2);',
      'CALL don.ajouter_au_bilan(2, 10); (qui retourne une ligne de sortie : 12)',
      'EXECUTE don.ajouter_au_bilan(2, 10);'
    ],
    correctIndex: 2,
    explanation:
      'Une procédure s’invoque avec CALL. Comme p_total est en mode INOUT sans valeur par défaut, il faut obligatoirement fournir un argument à l’appel (ici 10). PostgreSQL affiche alors une ligne de résultat contenant la valeur transformée (12).',
    takeaway:
      'Lors d’un appel SQL à une procédure avec paramètres OUT ou INOUT sans défaut, il faut fournir un argument pour chacun d’eux (souvent NULL pour un paramètre OUT).'
  },

  // -------------------- SÉANCE 5 --------------------
  {
    id: 's5-q1',
    session: 'S5',
    difficulty: 'Fondamental',
    question:
      'Dans une fonction trigger déclenchée sur INSERT FOR EACH ROW, que contiennent les variables spéciales OLD et NEW ?',
    code: `CREATE TRIGGER trg_exemple
BEFORE INSERT ON commandes
FOR EACH ROW EXECUTE FUNCTION ma_fonction_trigger();`,
    options: [
      'NEW contient la ligne proposée ; OLD vaut NULL (sans provoquer d’erreur)',
      'NEW contient la ligne proposée ; accéder à OLD lève une erreur d’exécution',
      'OLD et NEW contiennent tous deux la ligne proposée',
      'OLD contient la ligne précédente insérée dans la table'
    ],
    correctIndex: 0,
    explanation:
      'Lors d’un INSERT, il n’y a pas de ligne antérieure : OLD vaut donc NULL. Accéder à OLD.colonne ne génère aucune erreur mais produit silencieusement NULL (et toute comparaison devient fausse).',
    takeaway:
      'INSERT : NEW existe, OLD = NULL. DELETE : OLD existe, NEW = NULL. UPDATE : OLD et NEW existent.'
  },
  {
    id: 's5-q2',
    session: 'S5',
    difficulty: 'Intermédiaire',
    question:
      'La table commandes contient (41, \'payee\') et (42, \'expediee\'). Un trigger BEFORE DELETE FOR EACH ROW lève une exception si OLD.statut = \'expediee\', sinon fait RETURN OLD. Que se passe-t-il si on exécute : DELETE FROM commandes WHERE commande_id IN (41, 42); ?',
    code: `DELETE FROM commandes WHERE commande_id IN (41, 42);`,
    options: [
      'La commande 41 est supprimée et la commande 42 est conservée',
      'Aucune des deux commandes n’est supprimée : toute l’instruction DELETE échoue et est annulée',
      'Les deux commandes sont supprimées',
      'Seule la commande 42 est supprimée'
    ],
    correctIndex: 1,
    explanation:
      'L’exception levée lors du traitement de la ligne 42 interrompt immédiatement la commande SQL entière. Par atomicité d’instruction dans PostgreSQL, la suppression déjà effectuée sur la ligne 41 est annulée : les deux lignes restent en base.',
    takeaway:
      'RAISE EXCEPTION dans un trigger annule toute la commande SQL en cours, y compris les lignes déjà traitées avant l’erreur.'
  },
  {
    id: 's5-q3',
    session: 'S5',
    difficulty: 'Intermédiaire',
    question:
      'Quelle est la différence de comportement entre RETURN NULL et RAISE EXCEPTION dans un trigger BEFORE DELETE FOR EACH ROW ?',
    code: `-- Dans une fonction trigger BEFORE DELETE FOR EACH ROW`,
    options: [
      'Aucune différence : les deux annulent toute la requête SQL',
      'RETURN NULL ignore silencieusement la suppression de la ligne courante et poursuit sur les autres lignes ; RAISE EXCEPTION échoue et annule toute la commande',
      'RETURN NULL supprime la ligne quand même, contrairement à RAISE EXCEPTION',
      'RETURN NULL est interdit dans un trigger BEFORE'
    ],
    correctIndex: 1,
    explanation:
      'Dans un trigger BEFORE ... FOR EACH ROW, retourner NULL indique à PostgreSQL d’abandonner silencieusement l’opération pour la ligne courante uniquement, sans lever d’erreur et en continuant l’exécution sur les lignes suivantes.',
    takeaway:
      'En BEFORE ROW : RETURN NEW/OLD valide la ligne ; RETURN NULL saute la ligne silencieusement ; RAISE EXCEPTION bloque toute la commande.'
  },
  {
    id: 's5-q4',
    session: 'S5',
    difficulty: 'Intermédiaire',
    question:
      'Quelle est la différence entre filtrer avec WHEN (OLD.statut IS DISTINCT FROM NEW.statut) dans CREATE TRIGGER et tester IF OLD.statut IS DISTINCT FROM NEW.statut dans le corps de la fonction ?',
    code: `CREATE TRIGGER trg_historiser
AFTER UPDATE OF statut ON commandes
FOR EACH ROW
WHEN (OLD.statut IS DISTINCT FROM NEW.statut)
EXECUTE FUNCTION historiser_statut();`,
    options: [
      'Avec WHEN, la fonction trigger n’est même pas appelée si le statut n’a pas changé ; avec IF, la fonction est appelée puis ne fait rien',
      'WHEN ne fonctionne que sur les triggers FOR EACH STATEMENT',
      'IF ne peut pas comparer OLD et NEW',
      'WHEN est évalué après l’exécution de la fonction trigger'
    ],
    correctIndex: 0,
    explanation:
      'La clause WHEN du CREATE TRIGGER agit comme un filtre en amont : PostgreSQL évalue la condition avant d’invoquer la fonction PL/pgSQL. Les traces produites sont identiques, mais WHEN évite des appels inutiles de fonction.',
    takeaway:
      'WHEN filtre l’appel même de la fonction trigger ; IF filtre l’action à l’intérieur d’une fonction déjà appelée.'
  },
  {
    id: 's5-q5',
    session: 'S5',
    difficulty: 'Fondamental',
    question:
      'Pour chacun de ces trois besoins : (1) vérifier qu’une note est entre 0 et 20, (2) historiser chaque changement de statut dans une table d’audit, (3) envoyer un e-mail au client lors de l’expédition. Quel est le bon découpage architectural ?',
    code: `-- Arbitrage : Contrainte vs Trigger vs Application`,
    options: [
      '(1) Trigger, (2) Trigger, (3) Trigger',
      '(1) Contrainte CHECK, (2) Trigger AFTER UPDATE, (3) Application (après COMMIT)',
      '(1) Application, (2) Contrainte, (3) Trigger',
      '(1) Contrainte CHECK, (2) Application, (3) Trigger BEFORE UPDATE'
    ],
    correctIndex: 1,
    explanation:
      'Une règle de domaine sur une ligne relève d’une contrainte déclarative (CHECK). Une trace d’audit interne obligatoire quelle que soit la source d’écriture relève d’un trigger AFTER. Un effet externe non réversible (e-mail) doit être déclenché par l’application uniquement après validation (COMMIT) de la transaction.',
    takeaway:
      'Ne jamais envoyer un e-mail ou appeler un service externe depuis un trigger : si la transaction est annulée (ROLLBACK) ensuite, l’e-mail aura déjà été envoyé !'
  },

  // -------------------- SÉANCE 6 --------------------
  {
    id: 's6-q1',
    session: 'S6',
    difficulty: 'Fondamental',
    question:
      'Le compte 1 a un solde de 50 € avec CHECK (solde >= 0). On exécute : BEGIN; UPDATE comptes SET solde = solde + 100 WHERE id = 2; puis UPDATE comptes SET solde = solde - 100 WHERE id = 1; (qui échoue sur le CHECK), puis COMMIT;. Quel est le résultat ?',
    code: `BEGIN;
UPDATE comptes SET solde = solde + 100 WHERE id = 2; -- réussit
UPDATE comptes SET solde = solde - 100 WHERE id = 1; -- ERROR: violates check constraint
COMMIT;`,
    options: [
      'Le crédit du compte 2 est validé, seul le débit du compte 1 est ignoré',
      'Après l’erreur, la transaction passe en état d’échec : le COMMIT agit comme un ROLLBACK et le compte 2 revient à son solde initial',
      'Le COMMIT force le passage du solde du compte 1 à -50 €',
      'La base reste bloquée indéfiniment'
    ],
    correctIndex: 1,
    explanation:
      'Dans PostgreSQL, dès qu’une erreur survient dans un bloc transactionnel explicite, la transaction entre en état d’échec (aborted). Toute instruction suivante est rejetée et COMMIT annule intégralement la transaction (propriété d’Atomicité).',
    takeaway:
      'Atomicité : après une erreur dans un bloc BEGIN, aucune écriture de la transaction ne peut être validée ; tout est annulé au ROLLBACK/COMMIT.'
  },
  {
    id: 's6-q2',
    session: 'S6',
    difficulty: 'Intermédiaire',
    question:
      'Dans une transaction, on insère la commande 7, on pose SAVEPOINT avant_option;, on insère une option, puis on exécute ROLLBACK TO SAVEPOINT avant_option; suivi de COMMIT;. Que contient la base ?',
    code: `BEGIN;
INSERT INTO commandes VALUES (7, 'Alice');
SAVEPOINT avant_option;
INSERT INTO options VALUES (7, 'emballage_cadeau');
ROLLBACK TO SAVEPOINT avant_option;
COMMIT;`,
    options: [
      'Ni la commande 7 ni l’option (le ROLLBACK annule tout depuis BEGIN)',
      'La commande 7 est validée, mais sans l’option',
      'La commande 7 et l’option sont toutes deux validées',
      'Une erreur car ROLLBACK TO SAVEPOINT ferme la transaction'
    ],
    correctIndex: 1,
    explanation:
      'ROLLBACK TO SAVEPOINT annule uniquement les opérations effectuées après le point de sauvegarde et remet la transaction dans un état actif valide. Le COMMIT final valide donc l’insertion de la commande 7.',
    takeaway:
      'Un SAVEPOINT permet un retour arrière partiel au sein d’une transaction sans perdre le travail effectué avant le point de sauvegarde.'
  },
  {
    id: 's6-q3',
    session: 'S6',
    difficulty: 'Piège classique',
    question:
      'En niveau d’isolation par défaut (READ COMMITTED), le siège 12A est libre. Session A et Session B le lisent libre. Session A fait UPDATE sieges SET client = \'Alice\' WHERE siege_id = \'12A\'; (sans COMMIT). Session B lance ensuite UPDATE sieges SET client = \'Bruno\' WHERE siege_id = \'12A\';. Que se passe-t-il ?',
    code: `-- Session A (non validée) : UPDATE sieges SET client='Alice' WHERE siege_id='12A';
-- Session B : UPDATE sieges SET client='Bruno' WHERE siege_id='12A';`,
    options: [
      'Session B échoue immédiatement avec une erreur de sérialisation',
      'Session B attend que A fasse COMMIT ou ROLLBACK ; si A valide, B reprend, écrase Alice par Bruno et valide : c’est une mise à jour perdue',
      'Session B lit immédiatement \'Alice\' avant même le COMMIT de A (lecture sale)',
      'Les deux mises à jour sont fusionnées automatiquement'
    ],
    correctIndex: 1,
    explanation:
      'En READ COMMITTED, la seconde écriture sur la même ligne attend la fin de la transaction de A (verrou de ligne). Une fois que A valide, B reprend son exécution : comme son WHERE ne filtre que sur siege_id = \'12A\' (sans revérifier statut = \'libre\'), B écrase la réservation d’Alice.',
    takeaway:
      'L’attente de verrou sur une ligne ne suffit pas à empêcher une mise à jour perdue si l’instruction qui reprend se fonde sur une décision prise avant le blocage.'
  },
  {
    id: 's6-q4',
    session: 'S6',
    difficulty: 'Fondamental',
    question:
      'En niveau d’isolation READ COMMITTED, quelle anomalie de concurrence est GARANTIE impossible par PostgreSQL ?',
    code: `-- Niveau d'isolation par défaut : READ COMMITTED`,
    options: [
      'La mise à jour perdue (Lost Update)',
      'La lecture non reproductible (Non-Repeatable Read)',
      'La lecture sale (Dirty Read : lire une écriture non validée d’une autre session)',
      'Toutes les anomalies sont impossibles en READ COMMITTED'
    ],
    correctIndex: 2,
    explanation:
      'READ COMMITTED garantit qu’une requête ne voit jamais les modifications non validées (non commitées) d’une autre session : il n’y a donc jamais de lecture sale. En revanche, chaque requête au sein d’une même transaction prend un nouvel instantané, ce qui autorise les lectures non reproductibles et les mises à jour perdues.',
    takeaway:
      'READ COMMITTED empêche la lecture sale, mais n’empêche ni la lecture non reproductible ni la mise à jour perdue.'
  },
  {
    id: 's6-q5',
    session: 'S6',
    difficulty: 'Fondamental',
    question:
      'Un virement débite le compte 1 et crédite le compte 2, puis le serveur acquitte le COMMIT. Une coupure électrique brutale survient 1 milliseconde après. Quelle propriété ACID garantit que le virement est conservé au redémarrage ?',
    code: `BEGIN;
UPDATE comptes SET solde = solde - 100 WHERE compte_id = 1;
UPDATE comptes SET solde = solde + 100 WHERE compte_id = 2;
COMMIT; -- acquitté au client -> crash immédiat`,
    options: [
      'Atomicité',
      'Cohérence',
      'Isolation',
      'Durabilité'
    ],
    correctIndex: 3,
    explanation:
      'La Durabilité garantit qu’une fois qu’une transaction a été validée (COMMIT acquitté au client), ses effets persistent de manière permanente même en cas de panne matérielle ou logicielle immédiate (via les journaux WAL sur disque).',
    takeaway:
      'Atomicité = tout ou rien ; Cohérence = règles respectées ; Isolation = visibilité entre sessions ; Durabilité = survie après panne une fois COMMIT acquitté.'
  },

  // ==========================================================================
  // 12 QUESTIONS INTERACTIVES : COMPLÉTER LA REQUÊTE SQL / PL/pgSQL (2 PAR SÉANCE)
  // ==========================================================================

  // -------------------- SÉANCE 1 : CODE À TROUS --------------------
  {
    id: 's1-code-1',
    type: 'code_fill',
    session: 'S1',
    difficulty: 'Intermédiaire',
    question:
      'Complétez la clause WHERE ci-dessous pour filtrer tous les dons effectués du 9 mars 2026 au 13 mars 2026 inclus sur une colonne horodatage de type TIMESTAMP, sans perdre les heures du dernier jour.',
    codeTemplate: `SELECT don_id, horodatage
FROM don.dons
WHERE horodatage {{0}} TIMESTAMP '2026-03-09 00:00:00'
  AND horodatage {{1}} TIMESTAMP '2026-03-14 00:00:00'
ORDER BY horodatage;`,
    blanks: [
      {
        options: ['>=', '>', '=', 'BETWEEN'],
        correctIndex: 0
      },
      {
        options: ['<', '<=', '!=', 'AND'],
        correctIndex: 0
      }
    ],
    explanation:
      'Sur un TIMESTAMP, on utilise un intervalle semi-ouvert [début inclus, lendemain de la fin exclu[. L’opérateur >= inclut le 9 mars dès 00:00:00, et l’opérateur strict < avant le 14 mars 00:00:00 inclut toutes les heures et secondes du 13 mars jusqu’à 23:59:59.999 sans inclure minuit du 14 mars.',
    takeaway:
      'Intervalle temporel fiable sur TIMESTAMP : >= debut_inclus AND < lendemain_fin_exclu.'
  },
  {
    id: 's1-code-2',
    type: 'code_fill',
    session: 'S1',
    difficulty: 'Intermédiaire',
    question:
      'Complétez la requête pour afficher tous les sites de prélèvement (même ceux ayant 0 poche CGR) ainsi que leur nombre de poches CGR produites.',
    codeTemplate: `SELECT si.nom, COUNT(pr.poche_id) AS nb_cgr
FROM don.sites AS si
{{0}} production AS pr
  {{1}} pr.site_id = si.site_id AND pr.type_produit = 'CGR'
GROUP BY si.site_id, si.nom
ORDER BY si.site_id;`,
    blanks: [
      {
        options: ['LEFT JOIN', 'INNER JOIN', 'RIGHT JOIN', 'CROSS JOIN'],
        correctIndex: 0
      },
      {
        options: ['ON', 'WHERE', 'HAVING', 'USING'],
        correctIndex: 0
      }
    ],
    explanation:
      'Il faut d’abord un LEFT JOIN pour conserver tous les sites de la table de gauche (don.sites), même sans ligne correspondante dans production. Ensuite, la condition de jointure et le filtre pr.type_produit = \'CGR\' doivent impérativement être placés dans la clause ON (et non dans WHERE), sinon les lignes complétées par NULL seraient éliminées.',
    takeaway:
      'LEFT JOIN + filtre de la table de droite dans ON permet de compter 0 pour les entités sans correspondance.'
  },

  // -------------------- SÉANCE 2 : CODE À TROUS --------------------
  {
    id: 's2-code-1',
    type: 'code_fill',
    session: 'S2',
    difficulty: 'Piège classique',
    question:
      'Complétez la contrainte CHECK traduisant la règle métier : « Si une livraison est à l’état delivree, sa date_delivrance doit obligatoirement être renseignée ».',
    codeTemplate: `CREATE TABLE livraisons (
  id INTEGER PRIMARY KEY,
  etat TEXT NOT NULL,
  date_delivrance DATE,
  CONSTRAINT date_si_delivree CHECK (
    etat {{0}} 'delivree' {{1}} date_delivrance IS NOT NULL
  )
);`,
    blanks: [
      {
        options: ['<>', '=', 'IS NOT', 'LIKE'],
        correctIndex: 0
      },
      {
        options: ['OR', 'AND', 'XOR', 'THEN'],
        correctIndex: 0
      }
    ],
    explanation:
      'Une implication logique « Si A alors B » (A => B) s’écrit en SQL sous la forme « NON A OU B », soit : etat <> \'delivree\' OR date_delivrance IS NOT NULL. Si etat vaut \'delivree\', la première partie est fausse et date_delivrance IS NOT NULL doit obligatoirement être vraie.',
    takeaway:
      'En SQL, l’implication « Si condition1 alors condition2 » se traduit par : CHECK (NOT (condition1) OR condition2).'
  },
  {
    id: 's2-code-2',
    type: 'code_fill',
    session: 'S2',
    difficulty: 'Fondamental',
    question:
      'Complétez la définition de la table poches afin que : (1) don_id référence un don existant avec suppression automatique des poches si le don est supprimé, et (2) un même don ne puisse pas avoir deux poches du même type_produit.',
    codeTemplate: `CREATE TABLE poches (
  poche_id BIGINT PRIMARY KEY,
  don_id BIGINT NOT NULL {{0}} dons(don_id) ON DELETE {{1}},
  type_produit TEXT NOT NULL,
  CONSTRAINT produit_par_don {{2}} (don_id, type_produit)
);`,
    blanks: [
      {
        options: ['REFERENCES', 'FOREIGN KEY', 'LINKS TO', 'CHECK'],
        correctIndex: 0
      },
      {
        options: ['CASCADE', 'NO ACTION', 'SET NULL', 'RESTRICT'],
        correctIndex: 0
      },
      {
        options: ['UNIQUE', 'PRIMARY KEY', 'CHECK', 'DISTINCT'],
        correctIndex: 0
      }
    ],
    explanation:
      'En définition de colonne, REFERENCES dons(don_id) déclare la clé étrangère. ON DELETE CASCADE propage la suppression du parent vers ses enfants. Enfin, UNIQUE (don_id, type_produit) interdit les doublons sur le couple tout en laissant poche_id comme clé primaire.',
    takeaway:
      'Une table peut combiner une clé primaire technique (PRIMARY KEY) et une contrainte d’unicité métier multi-colonnes (UNIQUE).'
  },

  // -------------------- SÉANCE 3 : CODE À TROUS --------------------
  {
    id: 's3-code-1',
    type: 'code_fill',
    session: 'S3',
    difficulty: 'Fondamental',
    question:
      'Complétez cette fonction PL/pgSQL qui recherche le prix d’un code tarifaire et renvoie NULL si aucune ligne n’a été trouvée.',
    codeTemplate: `CREATE OR REPLACE FUNCTION tarif(p_code TEXT)
RETURNS NUMERIC LANGUAGE plpgsql AS $$
DECLARE
  v_prix NUMERIC;
BEGIN
  SELECT t.prix {{0}} v_prix
  FROM tarifs AS t
  WHERE t.code = p_code;

  IF {{1}} THEN
    RETURN NULL;
  END IF;

  RETURN v_prix;
END;
$$;`,
    blanks: [
      {
        options: ['INTO', 'AS', 'TO', 'FROM'],
        correctIndex: 0
      },
      {
        options: ['NOT FOUND', 'v_prix = NULL', 'FOUND', 'ROW_COUNT = 0'],
        correctIndex: 0
      }
    ],
    explanation:
      'Dans un bloc PL/pgSQL, la clause SELECT ... INTO v_prix affecte la valeur extraite à la variable locale et met à jour la variable booléenne système FOUND. Si aucune ligne ne correspond au code recherché, NOT FOUND vaut TRUE et la fonction retourne explicitement NULL.',
    takeaway:
      'Utiliser SELECT ... INTO variable suivi de IF NOT FOUND pour détecter proprement l’absence de ligne.'
  },
  {
    id: 's3-code-2',
    type: 'code_fill',
    session: 'S3',
    difficulty: 'Intermédiaire',
    question:
      'Complétez cette fonction ensembliste qui retourne la liste des identifiants des poches disponibles pour un groupe sanguin et un type de produit donnés.',
    codeTemplate: `CREATE OR REPLACE FUNCTION don.poches_disponibles(
  p_groupe_code TEXT, p_type_produit TEXT
)
RETURNS {{0}} (poche_id BIGINT) LANGUAGE plpgsql AS $$
BEGIN
  {{1}}
  SELECT po.poche_id
  FROM don.poches AS po
  JOIN don.groupes AS gr ON gr.groupe_id = po.groupe_id
  WHERE gr.code = p_groupe_code
    AND po.type_produit = p_type_produit
    AND po.etat = 'disponible';
END;
$$;`,
    blanks: [
      {
        options: ['TABLE', 'RECORD', 'SETOF', 'ARRAY'],
        correctIndex: 0
      },
      {
        options: ['RETURN QUERY', 'RETURN', 'SELECT INTO', 'PERFORM'],
        correctIndex: 0
      }
    ],
    explanation:
      'Pour déclarer une fonction retournant un ensemble de lignes typées avec colonnes nommées, on utilise RETURNS TABLE (colonne TYPE). Dans le corps de la fonction, RETURN QUERY exécute la requête SELECT et ajoute ses lignes au résultat de la fonction.',
    takeaway:
      'Une fonction RETURNS TABLE (...) alimente son résultat via RETURN QUERY SELECT ... et s’appelle dans le FROM.'
  },

  // -------------------- SÉANCE 4 : CODE À TROUS --------------------
  {
    id: 's4-code-1',
    type: 'code_fill',
    session: 'S4',
    difficulty: 'Intermédiaire',
    question:
      'Complétez cette procédure qui retire une poche disponible en vérifiant d’abord la validité de l’identifiant, puis en restituant dans le paramètre de sortie si le retrait a bien eu lieu.',
    codeTemplate: `CREATE OR REPLACE {{0}} don.retirer_poche_bilan(
  IN p_poche_id BIGINT, {{1}} p_retiree BOOLEAN
)
LANGUAGE plpgsql AS $$
BEGIN
  IF p_poche_id {{2}} OR p_poche_id <= 0 THEN
    RAISE EXCEPTION 'poche_id positif obligatoire: %', p_poche_id;
  END IF;

  UPDATE don.poches SET etat = 'non_conforme'
  WHERE poche_id = p_poche_id AND etat = 'disponible';

  p_retiree := {{3}};
END;
$$;`,
    blanks: [
      {
        options: ['PROCEDURE', 'FUNCTION', 'TRIGGER', 'ROUTINE'],
        correctIndex: 0
      },
      {
        options: ['OUT', 'IN', 'RETURNS', 'RESULT'],
        correctIndex: 0
      },
      {
        options: ['IS NULL', '= NULL', '== NULL', 'IS EMPTY'],
        correctIndex: 0
      },
      {
        options: ['FOUND', 'NOT FOUND', 'ROW_COUNT', 'TRUE'],
        correctIndex: 0
      }
    ],
    explanation:
      'Une routine sans RETURNS appelée via CALL est une PROCEDURE. Le paramètre de sortie se déclare avec le mode OUT. La garde doit tester l’absence avec IS NULL (jamais = NULL). Enfin, immédiatement après l’UPDATE, le booléen système FOUND indique si la poche a été trouvée et modifiée.',
    takeaway:
      'Dans une procédure : garde avec IS NULL, écriture ciblée avec WHERE complet, et affectation immédiate de FOUND.'
  },
  {
    id: 's4-code-2',
    type: 'code_fill',
    session: 'S4',
    difficulty: 'Fondamental',
    question:
      'Complétez la procédure suivante pour masquer en une seule requête les annonces expirées encore visibles et récupérer dans v_nb le nombre exact de lignes modifiées.',
    codeTemplate: `CREATE OR REPLACE PROCEDURE masquer_annonces(p_jour DATE)
LANGUAGE plpgsql AS $$
DECLARE
  v_nb BIGINT;
BEGIN
  UPDATE annonces SET visible = FALSE
  WHERE fin < p_jour AND visible;

  {{0}} v_nb = {{1}};
  RAISE NOTICE 'masquees=%', v_nb;
END;
$$;`,
    blanks: [
      {
        options: ['GET DIAGNOSTICS', 'SELECT INTO', 'SET', 'PERFORM'],
        correctIndex: 0
      },
      {
        options: ['ROW_COUNT', 'FOUND', 'COUNT(*)', 'TG_NARGS'],
        correctIndex: 0
      }
    ],
    explanation:
      'Pour obtenir le nombre entier de lignes affectées par la dernière instruction DML (INSERT, UPDATE, DELETE), PL/pgSQL fournit l’instruction GET DIAGNOSTICS variable = ROW_COUNT;.',
    takeaway:
      'FOUND donne un booléen (au moins 1 ligne) ; GET DIAGNOSTICS v_nb = ROW_COUNT donne le décompte exact.'
  },

  // -------------------- SÉANCE 5 : CODE À TROUS --------------------
  {
    id: 's5-code-1',
    type: 'code_fill',
    session: 'S5',
    difficulty: 'Intermédiaire',
    question:
      'Complétez la création du trigger qui appelle historiser_statut() après la mise à jour de la colonne statut d’une commande, uniquement lorsque le statut a réellement changé.',
    codeTemplate: `CREATE TRIGGER trg_historiser_statut
{{0}} UPDATE OF statut ON commandes
{{1}}
WHEN (OLD.statut {{2}} NEW.statut)
EXECUTE FUNCTION historiser_statut();`,
    blanks: [
      {
        options: ['AFTER', 'BEFORE', 'INSTEAD OF', 'ON'],
        correctIndex: 0
      },
      {
        options: ['FOR EACH ROW', 'FOR EACH STATEMENT', 'FOR ALL ROWS', 'BY ROW'],
        correctIndex: 0
      },
      {
        options: ['IS DISTINCT FROM', '<>', '!=', 'IS NOT'],
        correctIndex: 0
      }
    ],
    explanation:
      'L’historisation dans une table d’audit se fait AFTER l’écriture effective. Comme on compare OLD.statut et NEW.statut ligne par ligne, la granularité doit être FOR EACH ROW. L’opérateur IS DISTINCT FROM gère proprement les comparaisons même en présence éventuelle de NULL.',
    takeaway:
      'Historisation = AFTER UPDATE ... FOR EACH ROW + WHEN (OLD.col IS DISTINCT FROM NEW.col).'
  },
  {
    id: 's5-code-2',
    type: 'code_fill',
    session: 'S5',
    difficulty: 'Piège classique',
    question:
      'Complétez cette fonction trigger BEFORE DELETE qui interdit la suppression d’une commande déjà expédiée et autorise la suppression dans les autres cas.',
    codeTemplate: `CREATE OR REPLACE FUNCTION proteger_commande()
RETURNS {{0}} LANGUAGE plpgsql AS $$
BEGIN
  IF {{1}}.statut = 'expediee' THEN
    RAISE EXCEPTION 'Commande expédiée : suppression interdite';
  END IF;
  RETURN {{2}};
END;
$$;`,
    blanks: [
      {
        options: ['TRIGGER', 'VOID', 'BOOLEAN', 'RECORD'],
        correctIndex: 0
      },
      {
        options: ['OLD', 'NEW', 'TG_OP', 'CURRENT'],
        correctIndex: 0
      },
      {
        options: ['OLD', 'NEW', 'NULL', 'TRUE'],
        correctIndex: 0
      }
    ],
    explanation:
      'Toute fonction trigger doit déclarer RETURNS TRIGGER. Lors d’un événement DELETE, NEW vaut NULL et la ligne supprimée se trouve dans OLD : on teste donc OLD.statut et on termine par RETURN OLD pour autoriser la suppression (RETURN NULL annulerait silencieusement la suppression).',
    takeaway:
      'Dans un trigger BEFORE DELETE FOR EACH ROW : lire OLD et retourner OLD pour valider la suppression.'
  },

  // -------------------- SÉANCE 6 : CODE À TROUS --------------------
  {
    id: 's6-code-1',
    type: 'code_fill',
    session: 'S6',
    difficulty: 'Fondamental',
    question:
      'Complétez cette transaction pour insérer la commande 7, tenter d’ajouter une option puis annuler uniquement l’option tout en validant la commande 7.',
    codeTemplate: `BEGIN;
INSERT INTO commandes VALUES (7, 'Alice');
{{0}} avant_option;
INSERT INTO options VALUES (7, 'emballage_cadeau');
-- L'option est indisponible, on y renonce :
{{1}} avant_option;
COMMIT;`,
    blanks: [
      {
        options: ['SAVEPOINT', 'BEGIN', 'CHECKPOINT', 'SET TRANSACTION'],
        correctIndex: 0
      },
      {
        options: ['ROLLBACK TO SAVEPOINT', 'ROLLBACK', 'RELEASE SAVEPOINT', 'ABORT TO'],
        correctIndex: 0
      }
    ],
    explanation:
      'SAVEPOINT nom; pose un jalon intermédiaire dans la transaction courante. ROLLBACK TO SAVEPOINT nom; annule uniquement les modifications postérieures à ce jalon sans annuler le début de la transaction, permettant au COMMIT final de valider la commande 7.',
    takeaway:
      'SAVEPOINT + ROLLBACK TO SAVEPOINT permet un retour arrière partiel au sein d’une même transaction.'
  },
  {
    id: 's6-code-2',
    type: 'code_fill',
    session: 'S6',
    difficulty: 'Piège classique',
    question:
      'Pour éviter qu’une seconde session n’écrase la réservation déjà validée d’Alice sur le siège 12A (anomalie de mise à jour perdue en READ COMMITTED), complétez la condition WHERE de Bruno.',
    codeTemplate: `UPDATE sieges
SET statut = 'reserve', client = 'Bruno'
WHERE siege_id = '12A'
  AND {{0}} = '{{1}}';`,
    blanks: [
      {
        options: ['statut', 'client', 'siege_id', 'OLD.statut'],
        correctIndex: 0
      },
      {
        options: ['libre', 'reserve', 'NULL', 'Bruno'],
        correctIndex: 0
      }
    ],
    explanation:
      'En READ COMMITTED, lorsque Bruno est débloqué après le COMMIT d’Alice, PostgreSQL réévalue la clause WHERE sur la nouvelle version validée de la ligne. En ajoutant AND statut = \'libre\', la condition devient fausse (le siège est désormais \'reserve\') : 0 ligne est modifiée et la réservation d’Alice est préservée !',
    takeaway:
      'Revérifier la précondition métier (statut = \'libre\') directement dans le WHERE de l’UPDATE protège contre la mise à jour perdue.'
  }
];

// ============================================================================
// MOTEUR DE GÉNÉRATION PROCÉDURALE DE NOUVEAUX CYCLES (42 EXERCICES INÉDITS)
// ============================================================================
const DOMAIN_THEMES = [
  {
    name: 'Bibliothèque',
    parentTable: 'lecteurs',
    parentId: 'lecteur_id',
    parentLabel: 'nom',
    childTable: 'emprunts',
    childId: 'emprunt_id',
    itemCol: 'categorie',
    valA: 'ROMAN',
    valB: 'BD',
    stateCol: 'statut',
    stateOk: 'disponible',
    stateDone: 'archive',
    metricCol: 'duree_jours',
    minVal: 7,
    maxVal: 21,
    badVal: 3,
    entities: ['Victor', 'Clara', 'Sami', 'Inès']
  },
  {
    name: 'Aérien',
    parentTable: 'aeroports',
    parentId: 'aeroport_id',
    parentLabel: 'ville',
    childTable: 'vols',
    childId: 'vol_id',
    itemCol: 'type_vol',
    valA: 'CARGO',
    valB: 'PASSAGER',
    stateCol: 'etat',
    stateOk: 'programme',
    stateDone: 'annule',
    metricCol: 'passagers',
    minVal: 50,
    maxVal: 180,
    badVal: 12,
    entities: ['Orly', 'Lyon', 'Nantes', 'Bordeaux']
  },
  {
    name: 'Entrepôt Logistique',
    parentTable: 'entrepots',
    parentId: 'entrepot_id',
    parentLabel: 'site',
    childTable: 'colis',
    childId: 'colis_id',
    itemCol: 'format',
    valA: 'PALETTE',
    valB: 'CARTON',
    stateCol: 'statut',
    stateOk: 'en_stock',
    stateDone: 'expedie',
    metricCol: 'poids_kg',
    minVal: 10,
    maxVal: 35,
    badVal: 2,
    entities: ['Nord', 'Est', 'Ouest', 'Sud']
  },
  {
    name: 'Clinique Vétérinaire',
    parentTable: 'cliniques',
    parentId: 'clinique_id',
    parentLabel: 'nom',
    childTable: 'consultations',
    childId: 'consult_id',
    itemCol: 'espece',
    valA: 'FELIN',
    valB: 'CANIN',
    stateCol: 'etat',
    stateOk: 'planifiee',
    stateDone: 'cloturee',
    metricCol: 'duree_min',
    minVal: 15,
    maxVal: 45,
    badVal: 5,
    entities: ['Pasteur', 'Curie', 'Buffon', 'Lamarck']
  },
  {
    name: 'Université',
    parentTable: 'departements',
    parentId: 'dept_id',
    parentLabel: 'intitule',
    childTable: 'examens',
    childId: 'exam_id',
    itemCol: 'modalite',
    valA: 'ECRIT',
    valB: 'ORAL',
    stateCol: 'statut',
    stateOk: 'ouvert',
    stateDone: 'clos',
    metricCol: 'note_sur_100',
    minVal: 40,
    maxVal: 95,
    badVal: 15,
    entities: ['Informatique', 'Mathématiques', 'Physique', 'Biologie']
  }
];

function generateNewExerciseCycle(cycleNumber) {
  const d = DOMAIN_THEMES[(cycleNumber - 2) % DOMAIN_THEMES.length];
  const dayStart = 10 + ((cycleNumber * 3) % 12); // entre 10 et 21
  const dayEnd = dayStart + 4;
  const dayAfter = dayEnd + 1;
  const month = String(((cycleNumber + 3) % 9) + 1).padStart(2, '0');
  const pId1 = 100 + cycleNumber * 10 + 1;
  const pId2 = 100 + cycleNumber * 10 + 2;
  const cId1 = 500 + cycleNumber * 10 + 1;
  const cId2 = 500 + cycleNumber * 10 + 2;
  const cId3 = 500 + cycleNumber * 10 + 3;
  const initVar = 40 + cycleNumber * 7;
  const val1 = d.minVal + 2;
  const val2 = d.maxVal - 3;

  const generated = [
    // ==================== SÉANCE 1 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s1-q1`,
      session: 'S1',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] La table ${d.parentTable} contient (${pId1}, '${d.entities[0]}') et (${pId2}, '${d.entities[1]}'). La table ${d.childTable} contient uniquement (${cId1}, ${pId1}, '${d.valA}') et (${cId2}, ${pId2}, '${d.valB}'). Que renvoie cette requête ?`,
      code: `SELECT p.${d.parentLabel}, COUNT(c.${d.childId}) AS nb_${d.valA.toLowerCase()}
FROM ${d.parentTable} AS p
LEFT JOIN ${d.childTable} AS c
  ON c.${d.parentId} = p.${d.parentId} AND c.${d.itemCol} = '${d.valA}'
GROUP BY p.${d.parentId}, p.${d.parentLabel}
ORDER BY p.${d.parentId};`,
      options: [
        `${d.entities[0]} | 1 et ${d.entities[1]} | 0`,
        `${d.entities[0]} | 1 uniquement (${d.entities[1]} est éliminé)`,
        `${d.entities[0]} | 1 et ${d.entities[1]} | 1`,
        `${d.entities[0]} | 1 et ${d.entities[1]} | NULL`
      ],
      correctIndex: 0,
      explanation: `Le LEFT JOIN conserve toutes les lignes de ${d.parentTable} (${d.entities[0]} et ${d.entities[1]}). Comme le filtre c.${d.itemCol} = '${d.valA}' est dans ON, ${d.entities[1]} est conservé avec c.${d.childId} = NULL, et COUNT(c.${d.childId}) renvoie 0.`,
      takeaway: 'Avec LEFT JOIN, un filtre sur la table de droite placé dans ON préserve les lignes sans correspondance avec un compte à 0.'
    },
    {
      id: `c${cycleNumber}-s1-q2`,
      session: 'S1',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Aucune ligne de ${d.childTable} ne satisfait ${d.childId} > 99999. Que retourne exactement cette requête d’agrégation sans GROUP BY ?`,
      code: `SELECT COUNT(*) AS total,
       COUNT(commentaire) AS avec_note,
       AVG(${d.metricCol}) AS moyenne
FROM ${d.childTable}
WHERE ${d.childId} > 99999;`,
      options: [
        'Aucune ligne (ensemble vide)',
        '1 ligne : total = 0, avec_note = 0, moyenne = NULL',
        '1 ligne : total = 0, avec_note = NULL, moyenne = NULL',
        '1 ligne : total = 0, avec_note = 0, moyenne = 0'
      ],
      correctIndex: 1,
      explanation: 'Sans GROUP BY, une requête purement agrégée produit toujours 1 ligne. Sur 0 ligne retenue, COUNT(*) et COUNT(colonne) renvoient 0, tandis que AVG, MIN et MAX renvoient NULL.',
      takeaway: 'Sans GROUP BY sur un ensemble vide : COUNT vaut 0, mais AVG/MIN/MAX valent NULL.'
    },
    {
      id: `c${cycleNumber}-s1-q3`,
      session: 'S1',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] La colonne horodatage est de type TIMESTAMP. Quelle condition sélectionne exactement la période du ${dayStart}/${month}/2026 au ${dayEnd}/${month}/2026 inclus ?`,
      code: `-- horodatage TIMESTAMP dans ${d.childTable}`,
      options: [
        `WHERE horodatage BETWEEN DATE '2026-${month}-${dayStart}' AND DATE '2026-${month}-${dayEnd}'`,
        `WHERE horodatage >= TIMESTAMP '2026-${month}-${dayStart} 00:00:00' AND horodatage < TIMESTAMP '2026-${month}-${dayAfter} 00:00:00'`,
        `WHERE horodatage >= TIMESTAMP '2026-${month}-${dayStart} 00:00:00' AND horodatage <= TIMESTAMP '2026-${month}-${dayEnd} 00:00:00'`,
        `WHERE horodatage = DATE '2026-${month}-${dayStart}'`
      ],
      correctIndex: 1,
      explanation: `Une DATE comparée à un TIMESTAMP vaut 00:00:00 : BETWEEN exclurait toutes les heures du ${dayEnd}/${month} après minuit. L’intervalle semi-ouvert [< ${dayAfter}/${month} 00:00:00] couvre toute la journée du ${dayEnd}/${month}.`,
      takeaway: 'Toujours utiliser un intervalle semi-ouvert [>= début, < lendemain fin[ sur un TIMESTAMP.'
    },
    {
      id: `c${cycleNumber}-s1-q4`,
      session: 'S1',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Chaque entité de ${d.parentTable} (4 lignes au total) possède exactement 3 enregistrements dans ${d.childTable}. Que renvoie COUNT(*) après un INNER JOIN entre ces deux tables ?`,
      code: `SELECT COUNT(*) AS nb
FROM ${d.parentTable} AS p
JOIN ${d.childTable} AS c ON c.${d.parentId} = p.${d.parentId};`,
      options: [
        '4 (le nombre de parents)',
        '12 (le grain devient celui de la table enfant après jointure)',
        '3 (le nombre d’enfants par parent)',
        '7 (4 + 3)'
      ],
      correctIndex: 1,
      explanation: 'Joindre une table parente (4 lignes) à ses enfants (3 par parent) produit 4 × 3 = 12 lignes. Le grain du résultat est désormais celui de la table enfant.',
      takeaway: 'Une jointure 1-N modifie le grain du résultat ; utilisez COUNT(DISTINCT p.id) pour compter les parents.'
    },
    {
      id: `c${cycleNumber}-s1-q5`,
      session: 'S1',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] Pourquoi la requête suivante est-elle rejetée par PostgreSQL ?`,
      code: `SELECT ${d.itemCol}, COUNT(*) AS nb
FROM ${d.childTable}
GROUP BY ${d.itemCol}
ORDER BY ${d.childId} DESC;`,
      options: [
        `La colonne ${d.childId} n’est ni dans le GROUP BY ni dans une fonction d’agrégation`,
        'COUNT(*) ne peut pas être utilisé avec GROUP BY',
        'ORDER BY doit toujours précéder GROUP BY',
        `Il manque HAVING COUNT(*) > 0`
      ],
      correctIndex: 0,
      explanation: `Après GROUP BY ${d.itemCol}, chaque ligne de sortie représente un groupe. Trier par une colonne non regroupée (${d.childId}) est ambigu et interdit par SQL.`,
      takeaway: 'Après GROUP BY, ORDER BY ne peut référencer que des colonnes du GROUP BY ou des agrégats.'
    },
    {
      id: `c${cycleNumber}-s1-code-1`,
      type: 'code_fill',
      session: 'S1',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] Complétez la requête pour filtrer les enregistrements de ${d.childTable} du ${dayStart}/${month}/2026 au ${dayEnd}/${month}/2026 inclus sur la colonne TIMESTAMP horodatage.`,
      codeTemplate: `SELECT ${d.childId}, horodatage
FROM ${d.childTable}
WHERE horodatage {{0}} TIMESTAMP '2026-${month}-${dayStart} 00:00:00'
  AND horodatage {{1}} TIMESTAMP '2026-${month}-${dayAfter} 00:00:00';`,
      blanks: [
        { options: ['>=', '>', '=', 'BETWEEN'], correctIndex: 0 },
        { options: ['<', '<=', '!=', '<>'], correctIndex: 0 }
      ],
      explanation: `L’opérateur >= inclut le début de la journée du ${dayStart}/${month}, et l’opérateur strict < avant minuit du ${dayAfter}/${month} inclut toutes les heures jusqu’à la fin du ${dayEnd}/${month}.`,
      takeaway: 'Intervalle semi-ouvert >= debut AND < lendemain_fin sur TIMESTAMP.'
    },
    {
      id: `c${cycleNumber}-s1-code-2`,
      type: 'code_fill',
      session: 'S1',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez la requête pour afficher tous les éléments de ${d.parentTable} (y compris ceux ayant 0 élément '${d.valA}') et leur nombre d’éléments '${d.valA}'.`,
      codeTemplate: `SELECT p.${d.parentLabel}, COUNT(c.${d.childId}) AS nb
FROM ${d.parentTable} AS p
{{0}} ${d.childTable} AS c
  {{1}} c.${d.parentId} = p.${d.parentId} AND c.${d.itemCol} = '${d.valA}'
GROUP BY p.${d.parentId}, p.${d.parentLabel};`,
      blanks: [
        { options: ['LEFT JOIN', 'INNER JOIN', 'RIGHT JOIN', 'CROSS JOIN'], correctIndex: 0 },
        { options: ['ON', 'WHERE', 'HAVING', 'USING'], correctIndex: 0 }
      ],
      explanation: `LEFT JOIN conserve tous les parents à gauche, et le filtre sur la table de droite dans ON évite d’éliminer les lignes sans correspondance.`,
      takeaway: 'LEFT JOIN + condition sur la table de droite dans ON.'
    },

    // ==================== SÉANCE 2 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s2-q1`,
      session: 'S2',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] On définit : ${d.metricCol} INTEGER CHECK (${d.metricCol} BETWEEN ${d.minVal} AND ${d.maxVal}) (sans NOT NULL). Que se passe-t-il si on insère (${cId1}, NULL) puis (${cId2}, ${d.badVal}) ?`,
      code: `CREATE TABLE test_${d.childTable} (
  id INTEGER PRIMARY KEY,
  ${d.metricCol} INTEGER CHECK (${d.metricCol} BETWEEN ${d.minVal} AND ${d.maxVal})
);`,
      options: [
        `(${cId1}, NULL) est ACCEPTÉ (UNKNOWN) ; (${cId2}, ${d.badVal}) est REFUSÉ (FALSE)`,
        'Les deux insertions sont refusées',
        `(${cId1}, NULL) est refusé ; (${cId2}, ${d.badVal}) est accepté`,
        'Les deux insertions sont acceptées'
      ],
      correctIndex: 0,
      explanation: `CHECK ne rejette que le résultat FALSE (${d.badVal} hors [${d.minVal}, ${d.maxVal}]). Pour NULL, la comparaison renvoie UNKNOWN et PostgreSQL accepte la ligne en l’absence de NOT NULL.`,
      takeaway: 'CHECK accepte TRUE et UNKNOWN (NULL), et ne rejette que FALSE.'
    },
    {
      id: `c${cycleNumber}-s2-q2`,
      session: 'S2',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Dans une table ayant une contrainte UNIQUE (${d.parentId}, ${d.itemCol}), quelle insertion est rejetée après (${pId1}, '${d.valA}') et (${pId1}, '${d.valB}') ?`,
      code: `UNIQUE (${d.parentId}, ${d.itemCol})`,
      options: [
        `(${pId2}, '${d.valA}')`,
        `(${pId1}, '${d.valA}') même avec une nouvelle clé primaire`,
        `(${pId2}, '${d.valB}')`,
        `(${pId1}, NULL)`
      ],
      correctIndex: 1,
      explanation: `La contrainte UNIQUE porte sur le couple (${d.parentId}, ${d.itemCol}). Répéter le couple (${pId1}, '${d.valA}') viole l’unicité métier, quel que soit l’identifiant technique.`,
      takeaway: 'UNIQUE sur plusieurs colonnes interdit la répétition de la combinaison exacte.'
    },
    {
      id: `c${cycleNumber}-s2-q3`,
      session: 'S2',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] La colonne ${d.parentId} de ${d.childTable} est déclarée : INTEGER NOT NULL REFERENCES ${d.parentTable}(${d.parentId}) ON DELETE SET NULL. Que se passe-t-il lors de la suppression d’un parent référencé ?`,
      code: `DELETE FROM ${d.parentTable} WHERE ${d.parentId} = ${pId1};`,
      options: [
        'La suppression échoue en violant la contrainte NOT NULL de la table enfant',
        'La création de table avait déjà échoué',
        'La suppression réussit et met la clé étrangère à NULL',
        'La ligne enfant est supprimée automatiquement'
      ],
      correctIndex: 0,
      explanation: 'Le DDL est valide, mais à l’exécution du DELETE, ON DELETE SET NULL tente d’écrire NULL dans une colonne NOT NULL, ce qui déclenche une erreur et annule la suppression.',
      takeaway: 'ON DELETE SET NULL est incompatible à l’exécution avec NOT NULL.'
    },
    {
      id: `c${cycleNumber}-s2-q4`,
      session: 'S2',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] On exécute ALTER TABLE ${d.childTable} ADD CONSTRAINT chk_val CHECK (${d.metricCol} >= ${d.minVal}); alors qu’une ligne existante a ${d.metricCol} = ${d.badVal}. Que se passe-t-il ?`,
      code: `ALTER TABLE ${d.childTable} ADD CONSTRAINT chk_val CHECK (${d.metricCol} >= ${d.minVal});`,
      options: [
        'L’ajout de contrainte échoue immédiatement et la contrainte n’est pas créée',
        'La contrainte est créée mais ne s’applique qu’aux futures lignes',
        `La ligne avec ${d.badVal} est automatiquement corrigée à ${d.minVal}`,
        `La ligne avec ${d.badVal} est supprimée`
      ],
      correctIndex: 0,
      explanation: 'Par défaut, ALTER TABLE ADD CONSTRAINT valide toutes les lignes déjà présentes dans la table ; si une ligne viole la règle, la commande échoue.',
      takeaway: 'Ajouter une contrainte vérifie immédiatement l’intégrité des données existantes.'
    },
    {
      id: `c${cycleNumber}-s2-q5`,
      session: 'S2',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] La colonne ${d.stateCol} est déclarée TEXT NOT NULL DEFAULT '${d.stateOk}'. Que produit INSERT INTO ${d.childTable} (${d.childId}, ${d.stateCol}) VALUES (${cId1}, NULL); ?`,
      code: `${d.stateCol} TEXT NOT NULL DEFAULT '${d.stateOk}'`,
      options: [
        `La ligne est insérée avec '${d.stateOk}'`,
        'Une erreur de violation de contrainte NOT NULL',
        'La ligne est insérée avec NULL',
        'Une chaîne vide est insérée'
      ],
      correctIndex: 1,
      explanation: 'DEFAULT n’intervient que si la colonne est omise ou si le mot-clé DEFAULT est utilisé. Passer explicitement NULL tente d’insérer NULL, ce qui viole NOT NULL.',
      takeaway: 'DEFAULT ne remplace jamais un NULL fourni explicitement.'
    },
    {
      id: `c${cycleNumber}-s2-code-1`,
      type: 'code_fill',
      session: 'S2',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez la contrainte CHECK garantissant que si ${d.stateCol} vaut '${d.stateDone}', alors date_cloture est obligatoirement renseignée.`,
      codeTemplate: `CREATE TABLE suivi_${d.childTable} (
  id INTEGER PRIMARY KEY,
  ${d.stateCol} TEXT NOT NULL,
  date_cloture DATE,
  CONSTRAINT date_si_clos CHECK (
    ${d.stateCol} {{0}} '${d.stateDone}' {{1}} date_cloture IS NOT NULL
  )
);`,
      blanks: [
        { options: ['<>', '=', 'IS NOT', 'LIKE'], correctIndex: 0 },
        { options: ['OR', 'AND', 'XOR', 'THEN'], correctIndex: 0 }
      ],
      explanation: `L’implication logique (A => B) s’écrit (NON A OU B) : ${d.stateCol} <> '${d.stateDone}' OR date_cloture IS NOT NULL.`,
      takeaway: 'Implication logique en CHECK : CHECK (NOT condition_A OR condition_B).'
    },
    {
      id: `c${cycleNumber}-s2-code-2`,
      type: 'code_fill',
      session: 'S2',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez le DDL pour que ${d.parentId} référence ${d.parentTable}(${d.parentId}) avec suppression en cascade, et que (${d.parentId}, ${d.itemCol}) soit unique.`,
      codeTemplate: `CREATE TABLE ${d.childTable} (
  ${d.childId} BIGINT PRIMARY KEY,
  ${d.parentId} BIGINT NOT NULL {{0}} ${d.parentTable}(${d.parentId}) ON DELETE {{1}},
  ${d.itemCol} TEXT NOT NULL,
  CONSTRAINT uq_parent_item {{2}} (${d.parentId}, ${d.itemCol})
);`,
      blanks: [
        { options: ['REFERENCES', 'FOREIGN KEY', 'CHECK', 'DEFAULT'], correctIndex: 0 },
        { options: ['CASCADE', 'SET NULL', 'NO ACTION', 'RESTRICT'], correctIndex: 0 },
        { options: ['UNIQUE', 'PRIMARY KEY', 'CHECK', 'INDEX'], correctIndex: 0 }
      ],
      explanation: 'REFERENCES déclare la clé étrangère au niveau colonne, ON DELETE CASCADE supprime les enfants avec le parent, et UNIQUE interdit les doublons sur le couple.',
      takeaway: 'Combinaison classique clé étrangère en cascade + contrainte UNIQUE métier.'
    },

    // ==================== SÉANCE 3 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s3-q1`,
      session: 'S3',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] v_val est initialisé à ${initVar}. Aucune ligne de ${d.parentTable} n’a ${d.parentLabel} = 'INCONNU'. Que valent v_val et FOUND après ce SELECT INTO ?`,
      code: `v_val INTEGER := ${initVar};
SELECT p.${d.parentId} INTO v_val
FROM ${d.parentTable} AS p
WHERE p.${d.parentLabel} = 'INCONNU';`,
      options: [
        `v_val = ${initVar} et FOUND = FALSE`,
        'v_val = NULL et FOUND = FALSE',
        'v_val = NULL et FOUND = TRUE',
        'Une exception est levée'
      ],
      correctIndex: 1,
      explanation: `Sans STRICT, SELECT INTO qui ne retourne aucune ligne écrase l’ancienne valeur (${initVar}) par NULL et positionne FOUND à FALSE.`,
      takeaway: 'SELECT INTO sans STRICT remplace toujours la variable par NULL si 0 ligne est trouvée.'
    },
    {
      id: `c${cycleNumber}-s3-q2`,
      session: 'S3',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] Aucune ligne ne satisfait le WHERE de ce SELECT COUNT(*) INTO v_nb. Que valent v_nb et FOUND ?`,
      code: `SELECT COUNT(*) INTO v_nb
FROM ${d.childTable} AS c
WHERE c.${d.stateCol} = 'INEXISTANT';`,
      options: [
        'v_nb = 0 et FOUND = FALSE',
        'v_nb = 0 et FOUND = TRUE',
        'v_nb = NULL et FOUND = FALSE',
        'v_nb = NULL et FOUND = TRUE'
      ],
      correctIndex: 1,
      explanation: 'Un agrégat COUNT(*) sans GROUP BY retourne toujours 1 ligne contenant 0. Comme 1 ligne est retournée, FOUND vaut TRUE.',
      takeaway: 'Ne jamais tester IF NOT FOUND après un SELECT COUNT(*) sans GROUP BY.'
    },
    {
      id: `c${cycleNumber}-s3-q3`,
      session: 'S3',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Le parent ${pId1} a deux enregistrements avec ${d.metricCol} valant ${val1} et ${val2}. v_somme n’est pas initialisé (v_somme INTEGER;). Que retourne la boucle FOR ?`,
      code: `DECLARE
  v_somme INTEGER;
  v_rec RECORD;
BEGIN
  FOR v_rec IN SELECT ${d.metricCol} FROM ${d.childTable} WHERE ${d.parentId} = ${pId1} LOOP
    v_somme := v_somme + v_rec.${d.metricCol};
  END LOOP;
  RETURN v_somme;
END;`,
      options: [
        `${val1 + val2}`,
        'NULL (car v_somme démarre à NULL et NULL + nombre = NULL)',
        '0',
        'Erreur de compilation'
      ],
      correctIndex: 1,
      explanation: `Non initialisée, v_somme vaut NULL. À chaque itération, NULL + ${val1} donne NULL. Il faut initialiser avec v_somme INTEGER := 0;.`,
      takeaway: 'Toujours initialiser les accumulateurs à 0 avant une boucle FOR.'
    },
    {
      id: `c${cycleNumber}-s3-q4`,
      session: 'S3',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] Dans une fonction déclarée RETURNS TABLE (id BIGINT), comment agit l’instruction RETURN QUERY SELECT ... ?`,
      code: `RETURN QUERY SELECT ${d.childId} FROM ${d.childTable} WHERE ${d.parentId} = ${pId1};
RETURN QUERY SELECT ${d.childId} FROM ${d.childTable} WHERE ${d.parentId} = ${pId2};`,
      options: [
        'Le premier RETURN QUERY quitte immédiatement la fonction',
        'Chaque RETURN QUERY ajoute ses lignes au résultat et poursuit l’exécution du bloc',
        'Le second RETURN QUERY écrase les lignes du premier',
        'Une fonction ne peut contenir qu’un seul RETURN QUERY'
      ],
      correctIndex: 1,
      explanation: 'RETURN QUERY accumule les lignes dans le jeu de résultats sans interrompre la fonction (contrairement au RETURN d’une fonction scalaire).',
      takeaway: 'RETURN QUERY empile des lignes dans la sortie sans quitter la fonction.'
    },
    {
      id: `c${cycleNumber}-s3-q5`,
      session: 'S3',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Pourquoi faut-il écrire SELECT c.${d.childId} FROM ${d.childTable} AS c dans une fonction ayant RETURNS TABLE (${d.childId} BIGINT) ?`,
      code: `CREATE FUNCTION lister_ids() RETURNS TABLE (${d.childId} BIGINT) ...`,
      options: [
        `Pour éviter l’ambiguïté entre la variable de sortie ${d.childId} et la colonne de la table`,
        'Parce que l’alias AS c est obligatoire dans toute requête PostgreSQL',
        'Pour trier automatiquement les résultats',
        'Pour éviter une erreur de type BIGINT'
      ],
      correctIndex: 0,
      explanation: 'Les colonnes de RETURNS TABLE sont des variables PL/pgSQL visibles dans tout le corps : qualifier par un alias de table lève toute ambiguïté.',
      takeaway: 'Toujours préfixer les colonnes par un alias de table dans les fonctions PL/pgSQL.'
    },
    {
      id: `c${cycleNumber}-s3-code-1`,
      type: 'code_fill',
      session: 'S3',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez cette fonction qui récupère ${d.metricCol} pour l’identifiant p_id et retourne NULL si aucune ligne n’existe.`,
      codeTemplate: `CREATE OR REPLACE FUNCTION lire_mesure(p_id BIGINT)
RETURNS INTEGER LANGUAGE plpgsql AS $$
DECLARE
  v_mesure INTEGER;
BEGIN
  SELECT c.${d.metricCol} {{0}} v_mesure
  FROM ${d.childTable} AS c
  WHERE c.${d.childId} = p_id;

  IF {{1}} THEN
    RETURN NULL;
  END IF;

  RETURN v_mesure;
END;
$$;`,
      blanks: [
        { options: ['INTO', 'AS', 'TO', 'FROM'], correctIndex: 0 },
        { options: ['NOT FOUND', 'v_mesure = NULL', 'FOUND', 'ROW_COUNT = 0'], correctIndex: 0 }
      ],
      explanation: 'SELECT ... INTO affecte la variable et met à jour FOUND. IF NOT FOUND permet de détecter l’absence de ligne.',
      takeaway: 'SELECT ... INTO + IF NOT FOUND.'
    },
    {
      id: `c${cycleNumber}-s3-code-2`,
      type: 'code_fill',
      session: 'S3',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez cette fonction retournant l’ensemble des identifiants de ${d.childTable} à l’état '${d.stateOk}'.`,
      codeTemplate: `CREATE OR REPLACE FUNCTION ids_actifs()
RETURNS {{0}} (${d.childId} BIGINT) LANGUAGE plpgsql AS $$
BEGIN
  {{1}}
  SELECT c.${d.childId}
  FROM ${d.childTable} AS c
  WHERE c.${d.stateCol} = '${d.stateOk}';
END;
$$;`,
      blanks: [
        { options: ['TABLE', 'RECORD', 'SETOF', 'ARRAY'], correctIndex: 0 },
        { options: ['RETURN QUERY', 'RETURN', 'SELECT INTO', 'PERFORM'], correctIndex: 0 }
      ],
      explanation: 'RETURNS TABLE déclare les colonnes retournées, et RETURN QUERY alimente l’ensemble de résultats.',
      takeaway: 'RETURNS TABLE (...) + RETURN QUERY SELECT ...'
    },

    // ==================== SÉANCE 4 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s4-q1`,
      session: 'S4',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber}] Dans une procédure, on écrit IF p_id = NULL THEN RAISE EXCEPTION 'absent'; ELSE RAISE NOTICE 'ok'; END IF;. Que se passe-t-il si p_id vaut NULL ?`,
      code: `IF p_id = NULL THEN
  RAISE EXCEPTION 'absent';
ELSE
  RAISE NOTICE 'ok';
END IF;`,
      options: [
        'L’exception "absent" est levée',
        'La branche ELSE s’exécute et affiche "ok" car p_id = NULL vaut UNKNOWN',
        'Erreur de compilation sur = NULL',
        'La procédure s’arrête silencieusement'
      ],
      correctIndex: 1,
      explanation: 'Comparer à NULL avec = renvoie UNKNOWN (pas TRUE). L’exécution passe donc dans ELSE. Il faut utiliser IF p_id IS NULL.',
      takeaway: 'Toujours tester NULL avec IS NULL, jamais = NULL.'
    },
    {
      id: `c${cycleNumber}-s4-q2`,
      session: 'S4',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] L’enregistrement ${cId1} est déjà '${d.stateDone}'. Après l’UPDATE ci-dessous, un PERFORM 1 cherche ${cId1}. Que vaut FOUND au moment du IF ?`,
      code: `UPDATE ${d.childTable} SET ${d.stateCol} = '${d.stateDone}'
WHERE ${d.childId} = ${cId1} AND ${d.stateCol} = '${d.stateOk}';

PERFORM 1 FROM ${d.childTable} WHERE ${d.childId} = ${cId1};

IF FOUND THEN
  RAISE NOTICE 'Transition effectuee';
END IF;`,
      options: [
        'FALSE, car l’UPDATE n’a rien modifié',
        'TRUE à tort, car le PERFORM suivant a trouvé la ligne et écrasé FOUND',
        'Erreur car PERFORM exige INTO',
        'NULL'
      ],
      correctIndex: 1,
      explanation: 'PERFORM exécute une requête SQL et met à jour FOUND (ici à TRUE), écrasant le FALSE laissé par l’UPDATE.',
      takeaway: 'Capturer FOUND immédiatement après l’instruction d’écriture, avant tout PERFORM.'
    },
    {
      id: `c${cycleNumber}-s4-q3`,
      session: 'S4',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] L’enregistrement ${cId1} a déjà ${d.stateCol} = '${d.stateDone}'. On exécute UPDATE ${d.childTable} SET ${d.stateCol} = '${d.stateDone}' WHERE ${d.childId} = ${cId1};. Que vaut ROW_COUNT ?`,
      code: `UPDATE ${d.childTable} SET ${d.stateCol} = '${d.stateDone}' WHERE ${d.childId} = ${cId1};
GET DIAGNOSTICS v_nb = ROW_COUNT;`,
      options: [
        '0, car la valeur était déjà identique',
        '1, car la ligne satisfait le WHERE et a été réécrite',
        'NULL',
        'GET DIAGNOSTICS réinitialise FOUND à FALSE'
      ],
      correctIndex: 1,
      explanation: 'ROW_COUNT compte toutes les lignes sélectionnées par le WHERE de l’UPDATE, même si la nouvelle valeur est égale à l’ancienne.',
      takeaway: 'ROW_COUNT mesure les lignes ciblées par le WHERE, pas les changements de valeur.'
    },
    {
      id: `c${cycleNumber}-s4-q4`,
      session: 'S4',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] Dans un bloc BEGIN; CALL ma_proc(${cId1}); ROLLBACK;, la procédure a effectué un UPDATE valide avant le ROLLBACK. Quel est l’état final en base ?`,
      code: `BEGIN;
CALL archiver_element(${cId1});
ROLLBACK;`,
      options: [
        'L’état initial est restauré : CALL ne fait pas de COMMIT automatique',
        'La modification est conservée car CALL valide automatiquement',
        'ROLLBACK échoue après un CALL',
        'Seule la moitié de la procédure est annulée'
      ],
      correctIndex: 0,
      explanation: 'CALL exécute la procédure dans la transaction courante sans la valider ; ROLLBACK annule donc ses effets.',
      takeaway: 'CALL n’implique jamais de COMMIT automatique.'
    },
    {
      id: `c${cycleNumber}-s4-q5`,
      session: 'S4',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber}] Comment invoque-t-on en SQL une procédure declencher_bilan(IN p_id BIGINT, OUT p_ok BOOLEAN) ?`,
      code: `CREATE PROCEDURE declencher_bilan(IN p_id BIGINT, OUT p_ok BOOLEAN) ...`,
      options: [
        `SELECT declencher_bilan(${cId1}, NULL);`,
        `CALL declencher_bilan(${cId1}, NULL);`,
        `CALL declencher_bilan(${cId1});`,
        `EXEC declencher_bilan(${cId1});`
      ],
      correctIndex: 1,
      explanation: 'Une procédure s’appelle avec CALL et nécessite de passer un argument (tel que NULL) pour chaque paramètre OUT sans valeur par défaut.',
      takeaway: 'CALL proc(arg_in, NULL) pour un paramètre OUT en SQL.'
    },
    {
      id: `c${cycleNumber}-s4-code-1`,
      type: 'code_fill',
      session: 'S4',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez cette procédure qui archive un élément actif et renvoie via p_fait si la transition a eu lieu.`,
      codeTemplate: `CREATE OR REPLACE {{0}} archiver_item(
  IN p_id BIGINT, {{1}} p_fait BOOLEAN
)
LANGUAGE plpgsql AS $$
BEGIN
  IF p_id {{2}} OR p_id <= 0 THEN
    RAISE EXCEPTION 'id invalide';
  END IF;

  UPDATE ${d.childTable} SET ${d.stateCol} = '${d.stateDone}'
  WHERE ${d.childId} = p_id AND ${d.stateCol} = '${d.stateOk}';

  p_fait := {{3}};
END;
$$;`,
      blanks: [
        { options: ['PROCEDURE', 'FUNCTION', 'TRIGGER', 'ROUTINE'], correctIndex: 0 },
        { options: ['OUT', 'IN', 'RETURNS', 'RESULT'], correctIndex: 0 },
        { options: ['IS NULL', '= NULL', '== NULL', 'IS EMPTY'], correctIndex: 0 },
        { options: ['FOUND', 'NOT FOUND', 'ROW_COUNT', 'TRUE'], correctIndex: 0 }
      ],
      explanation: 'PROCEDURE + mode OUT + garde IS NULL + affectation immédiate de FOUND après l’UPDATE.',
      takeaway: 'Structure standard d’une procédure transactionnelle avec diagnostic OUT.'
    },
    {
      id: `c${cycleNumber}-s4-code-2`,
      type: 'code_fill',
      session: 'S4',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez la procédure pour récupérer dans v_nb le nombre exact d’enregistrements archivés.`,
      codeTemplate: `CREATE OR REPLACE PROCEDURE cloturer_lot(p_parent BIGINT)
LANGUAGE plpgsql AS $$
DECLARE
  v_nb BIGINT;
BEGIN
  UPDATE ${d.childTable} SET ${d.stateCol} = '${d.stateDone}'
  WHERE ${d.parentId} = p_parent AND ${d.stateCol} = '${d.stateOk}';

  {{0}} v_nb = {{1}};
  RAISE NOTICE 'clotures=%', v_nb;
END;
$$;`,
      blanks: [
        { options: ['GET DIAGNOSTICS', 'SELECT INTO', 'SET', 'PERFORM'], correctIndex: 0 },
        { options: ['ROW_COUNT', 'FOUND', 'COUNT(*)', 'TG_NARGS'], correctIndex: 0 }
      ],
      explanation: 'GET DIAGNOSTICS v_nb = ROW_COUNT; copie le nombre entier de lignes modifiées par la dernière commande SQL.',
      takeaway: 'GET DIAGNOSTICS variable = ROW_COUNT.'
    },

    // ==================== SÉANCE 5 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s5-q1`,
      session: 'S5',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Dans un trigger BEFORE INSERT ON ${d.childTable} FOR EACH ROW, que vaut OLD ?`,
      code: `CREATE TRIGGER trg_init BEFORE INSERT ON ${d.childTable} FOR EACH ROW ...`,
      options: [
        'NULL (car la ligne n’existait pas avant l’insertion)',
        'La même valeur que NEW',
        'Accéder à OLD lève une erreur fatale',
        'La dernière ligne insérée dans la table'
      ],
      correctIndex: 0,
      explanation: 'En INSERT, seul NEW est défini ; OLD vaut NULL sans déclencher d’erreur.',
      takeaway: 'INSERT => OLD est NULL ; DELETE => NEW est NULL ; UPDATE => OLD et NEW existent.'
    },
    {
      id: `c${cycleNumber}-s5-q2`,
      session: 'S5',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] La table ${d.childTable} contient (${cId1}, '${d.stateOk}') et (${cId2}, '${d.stateDone}'). Un trigger BEFORE DELETE FOR EACH ROW lève RAISE EXCEPTION si OLD.${d.stateCol} = '${d.stateDone}'. Que fait DELETE FROM ${d.childTable} WHERE ${d.childId} IN (${cId1}, ${cId2}); ?`,
      code: `DELETE FROM ${d.childTable} WHERE ${d.childId} IN (${cId1}, ${cId2});`,
      options: [
        `Supprime ${cId1} et conserve ${cId2}`,
        'Annule toute la commande : aucune des deux lignes n’est supprimée',
        'Supprime les deux lignes',
        `Supprime uniquement ${cId2}`
      ],
      correctIndex: 1,
      explanation: 'RAISE EXCEPTION interrompt et annule atomiquement toute l’instruction DELETE, y compris la ligne traitée avant l’erreur.',
      takeaway: 'Une exception dans un trigger annule l’intégralité de la requête en cours.'
    },
    {
      id: `c${cycleNumber}-s5-q3`,
      session: 'S5',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber}] Que produit RETURN NULL dans un trigger BEFORE DELETE FOR EACH ROW ?`,
      code: `IF OLD.${d.stateCol} = '${d.stateDone}' THEN RETURN NULL; END IF;`,
      options: [
        'Il saute silencieusement la suppression de cette ligne et poursuit sur les suivantes',
        'Il lève une exception SQL',
        'Il supprime la ligne mais met ses colonnes à NULL',
        'Il est interdit en BEFORE DELETE'
      ],
      correctIndex: 0,
      explanation: 'En BEFORE ... FOR EACH ROW, RETURN NULL annule l’opération uniquement pour la ligne courante sans provoquer d’erreur.',
      takeaway: 'En BEFORE ROW : RETURN NULL = ignorer la ligne ; RAISE EXCEPTION = tout annuler.'
    },
    {
      id: `c${cycleNumber}-s5-q4`,
      session: 'S5',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Quel est l’avantage d’écrire WHEN (OLD.${d.stateCol} IS DISTINCT FROM NEW.${d.stateCol}) dans CREATE TRIGGER plutôt qu’un IF dans la fonction ?`,
      code: `CREATE TRIGGER trg_audit AFTER UPDATE ON ${d.childTable}
FOR EACH ROW WHEN (OLD.${d.stateCol} IS DISTINCT FROM NEW.${d.stateCol}) ...`,
      options: [
        'La fonction trigger n’est même pas appelée si la colonne n’a pas changé de valeur',
        'WHEN permet de modifier NEW dans un trigger AFTER',
        'IF ne fonctionne pas sur les colonnes TEXT',
        'WHEN s’exécute une seule fois par instruction'
      ],
      correctIndex: 0,
      explanation: 'La clause WHEN filtre l’invocation même de la fonction trigger avant son exécution.',
      takeaway: 'WHEN filtre l’appel du trigger ; IF filtre le traitement interne.'
    },
    {
      id: `c${cycleNumber}-s5-q5`,
      session: 'S5',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Où doit-on placer l’envoi d’une notification externe (webhook / e-mail) suite à la clôture d’un élément dans ${d.childTable} ?`,
      code: `-- Arbitrage architectural`,
      options: [
        'Dans un trigger BEFORE UPDATE',
        'Dans un trigger AFTER UPDATE',
        'Dans le code applicatif, uniquement après la validation (COMMIT) de la transaction',
        'Dans une contrainte CHECK'
      ],
      correctIndex: 2,
      explanation: 'Un effet externe ne peut pas être annulé si la transaction fait un ROLLBACK après le trigger ; il relève donc de l’application après COMMIT.',
      takeaway: 'Jamais d’appels externes (e-mail, API) dans un trigger.'
    },
    {
      id: `c${cycleNumber}-s5-code-1`,
      type: 'code_fill',
      session: 'S5',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez la déclaration du trigger d’audit déclenché après modification de ${d.stateCol}, ligne par ligne, uniquement en cas de changement réel.`,
      codeTemplate: `CREATE TRIGGER trg_audit_${d.childTable}
{{0}} UPDATE OF ${d.stateCol} ON ${d.childTable}
{{1}}
WHEN (OLD.${d.stateCol} {{2}} NEW.${d.stateCol})
EXECUTE FUNCTION audit_changement();`,
      blanks: [
        { options: ['AFTER', 'BEFORE', 'INSTEAD OF', 'ON'], correctIndex: 0 },
        { options: ['FOR EACH ROW', 'FOR EACH STATEMENT', 'FOR ALL ROWS', 'BY ROW'], correctIndex: 0 },
        { options: ['IS DISTINCT FROM', '<>', '!=', 'IS NOT'], correctIndex: 0 }
      ],
      explanation: 'AFTER UPDATE + FOR EACH ROW + WHEN (OLD.col IS DISTINCT FROM NEW.col) est le patron canonique d’historisation.',
      takeaway: 'AFTER + FOR EACH ROW + IS DISTINCT FROM pour l’audit.'
    },
    {
      id: `c${cycleNumber}-s5-code-2`,
      type: 'code_fill',
      session: 'S5',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez cette fonction trigger BEFORE DELETE qui bloque la suppression si l’élément est '${d.stateDone}'.`,
      codeTemplate: `CREATE OR REPLACE FUNCTION bloquer_suppression()
RETURNS {{0}} LANGUAGE plpgsql AS $$
BEGIN
  IF {{1}}.${d.stateCol} = '${d.stateDone}' THEN
    RAISE EXCEPTION 'Suppression interdite';
  END IF;
  RETURN {{2}};
END;
$$;`,
      blanks: [
        { options: ['TRIGGER', 'VOID', 'BOOLEAN', 'RECORD'], correctIndex: 0 },
        { options: ['OLD', 'NEW', 'TG_OP', 'CURRENT'], correctIndex: 0 },
        { options: ['OLD', 'NEW', 'NULL', 'TRUE'], correctIndex: 0 }
      ],
      explanation: 'En BEFORE DELETE, la ligne visée est dans OLD et on retourne OLD pour autoriser la suppression.',
      takeaway: 'BEFORE DELETE : lire OLD et retourner OLD.'
    },

    // ==================== SÉANCE 6 (5 QCM + 2 CODE) ====================
    {
      id: `c${cycleNumber}-s6-q1`,
      session: 'S6',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Dans un bloc BEGIN, un premier UPDATE réussit, puis un second viole une contrainte CHECK. Si le client envoie ensuite COMMIT;, que fait PostgreSQL ?`,
      code: `BEGIN;
UPDATE ${d.childTable} SET ${d.metricCol} = ${val1} WHERE ${d.childId} = ${cId1}; -- OK
UPDATE ${d.childTable} SET ${d.metricCol} = ${d.badVal} WHERE ${d.childId} = ${cId2}; -- ERROR CHECK
COMMIT;`,
      options: [
        'Il valide le premier UPDATE et ignore le second',
        'La transaction étant en état d’échec, COMMIT annule tout (ROLLBACK) : le premier UPDATE est annulé',
        'Il force le second UPDATE',
        'Il laisse la transaction ouverte'
      ],
      correctIndex: 1,
      explanation: 'Par Atomicité, dès qu’une erreur survient dans une transaction explicite, aucune modification ne peut être validée ; COMMIT agit comme un ROLLBACK.',
      takeaway: 'Atomicité : tout ou rien dans une transaction.'
    },
    {
      id: `c${cycleNumber}-s6-q2`,
      session: 'S6',
      difficulty: 'Intermédiaire',
      question: `[Cycle #${cycleNumber} — ${d.name}] On insère ${pId1}, on pose SAVEPOINT sp1;, on insère ${cId1}, puis on exécute ROLLBACK TO SAVEPOINT sp1; et COMMIT;. Que reste-t-il en base ?`,
      code: `BEGIN;
INSERT INTO ${d.parentTable} VALUES (${pId1}, '${d.entities[0]}');
SAVEPOINT sp1;
INSERT INTO ${d.childTable} VALUES (${cId1}, ${pId1}, '${d.valA}');
ROLLBACK TO SAVEPOINT sp1;
COMMIT;`,
      options: [
        `Uniquement ${pId1} dans ${d.parentTable} (l’insertion de ${cId1} a été annulée)`,
        'Ni l’un ni l’autre',
        'Les deux lignes sont validées',
        'ROLLBACK TO SAVEPOINT ferme la transaction'
      ],
      correctIndex: 0,
      explanation: 'ROLLBACK TO SAVEPOINT annule uniquement les actions postérieures au jalon sp1 tout en gardant la transaction active.',
      takeaway: 'SAVEPOINT permet un retour arrière partiel.'
    },
    {
      id: `c${cycleNumber}-s6-q3`,
      session: 'S6',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] En READ COMMITTED, Session A et Session B lisent ${cId1} avec ${d.stateCol} = '${d.stateOk}'. A le passe à '${d.stateDone}' (sans COMMIT). B lance UPDATE ${d.childTable} SET ${d.stateCol} = 'reserve' WHERE ${d.childId} = ${cId1};. Que se passe-t-il si A fait COMMIT ?`,
      code: `-- Sans revérifier ${d.stateCol} = '${d.stateOk}' dans le WHERE de B`,
      options: [
        'B est débloquée après le COMMIT de A et écrase la modification de A (mise à jour perdue)',
        'B échoue automatiquement avec une erreur de sérialisation',
        'B avait déjà lu la modification non validée de A',
        'Les deux états sont fusionnés'
      ],
      correctIndex: 0,
      explanation: 'B attend la libération du verrou de ligne par A. Dès que A valide, B reprend son UPDATE et écrase la ligne car son WHERE ne filtre que sur la clé primaire.',
      takeaway: 'Un verrou d’écriture seul n’empêche pas une mise à jour perdue si le WHERE ne revérifie pas l’état attendu.'
    },
    {
      id: `c${cycleNumber}-s6-q4`,
      session: 'S6',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber}] En niveau d’isolation READ COMMITTED, quelle affirmation est VRAIE ?`,
      code: `-- Niveau par défaut de PostgreSQL : READ COMMITTED`,
      options: [
        'Les lectures sales (lire des données non commitées) sont impossibles, mais les lectures non reproductibles sont possibles',
        'Deux SELECT identiques dans la même transaction renvoient toujours exactement les mêmes lignes',
        'Les mises à jour perdues sont impossibles',
        'Les lectures sales sont autorisées'
      ],
      correctIndex: 0,
      explanation: 'READ COMMITTED garantit qu’on ne lit que des données validées (pas de dirty read), mais chaque instruction prend un nouvel instantané.',
      takeaway: 'READ COMMITTED : pas de lecture sale, mais lecture non reproductible possible.'
    },
    {
      id: `c${cycleNumber}-s6-q5`,
      session: 'S6',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber}] Quelle propriété ACID garantit qu’une transaction validée (COMMIT acquitté) survit à une panne matérielle brutale du serveur ?`,
      code: `-- Propriétés ACID`,
      options: ['Atomicité', 'Cohérence', 'Isolation', 'Durabilité'],
      correctIndex: 3,
      explanation: 'La Durabilité assure la persistance permanente des transactions validées sur stockage non volatile même en cas de crash immédiat.',
      takeaway: 'Durabilité = persistance après acquittement du COMMIT.'
    },
    {
      id: `c${cycleNumber}-s6-code-1`,
      type: 'code_fill',
      session: 'S6',
      difficulty: 'Fondamental',
      question: `[Cycle #${cycleNumber} — ${d.name}] Complétez la transaction pour poser un point de sauvegarde avant l’insertion enfant, puis y revenir avant de valider le parent.`,
      codeTemplate: `BEGIN;
INSERT INTO ${d.parentTable} VALUES (${pId2}, '${d.entities[1]}');
{{0}} avant_enfant;
INSERT INTO ${d.childTable} VALUES (${cId3}, ${pId2}, '${d.valB}');
{{1}} avant_enfant;
COMMIT;`,
      blanks: [
        { options: ['SAVEPOINT', 'BEGIN', 'CHECKPOINT', 'LOCK'], correctIndex: 0 },
        { options: ['ROLLBACK TO SAVEPOINT', 'ROLLBACK', 'RELEASE SAVEPOINT', 'ABORT'], correctIndex: 0 }
      ],
      explanation: 'SAVEPOINT crée le jalon et ROLLBACK TO SAVEPOINT annule uniquement les instructions exécutées après ce jalon.',
      takeaway: 'SAVEPOINT + ROLLBACK TO SAVEPOINT.'
    },
    {
      id: `c${cycleNumber}-s6-code-2`,
      type: 'code_fill',
      session: 'S6',
      difficulty: 'Piège classique',
      question: `[Cycle #${cycleNumber} — ${d.name}] Protégez cet UPDATE contre une mise à jour perdue en READ COMMITTED en revérifiant que l’élément est toujours '${d.stateOk}'.`,
      codeTemplate: `UPDATE ${d.childTable}
SET ${d.stateCol} = '${d.stateDone}'
WHERE ${d.childId} = ${cId1}
  AND {{0}} = '{{1}}';`,
      blanks: [
        { options: [d.stateCol, d.childId, d.itemCol, 'OLD.etat'], correctIndex: 0 },
        { options: [d.stateOk, d.stateDone, 'NULL', 'TRUE'], correctIndex: 0 }
      ],
      explanation: `En revérifiant AND ${d.stateCol} = '${d.stateOk}' dans le WHERE, PostgreSQL réévalue la condition après le COMMIT concurrent et ne modifie 0 ligne si l’état a déjà changé.`,
      takeaway: 'Revérifier la précondition métier dans le WHERE évite la mise à jour perdue.'
    }
  ];

  return generated;
}

// ============================================================================
// UTILITAIRES
// ============================================================================
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ============================================================================
// COMPOSANT PRINCIPAL : APPLICATION DE RÉVISION QCM
// ============================================================================
export default function App() {
  // Navigation : 'home' | 'quiz' | 'results' | 'memo'
  const [view, setView] = useState('home');

  // Banque d'exercices active (initialisée avec les 42 exercices du cours) et gestion des cycles
  const [questionBank, setQuestionBank] = useState(QUESTIONS);
  const [cycleNumber, setCycleNumber] = useState(1);
  const [completedCycles, setCompletedCycles] = useState([]); // Liste des numéros de cycles réussis à 100%
  const [isGeneratingCycle, setIsGeneratingCycle] = useState(false);

  // Filtre de format sur l'accueil : 'all' | 'qcm' | 'code_fill'
  const [formatFilter, setFormatFilter] = useState('all');

  // État du quiz en cours
  const [quizTitle, setQuizTitle] = useState('');
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  // Pour QCM classique : number | null ; Pour code_fill : Array<number | null>
  const [selectedOption, setSelectedOption] = useState(null);
  const [isValidated, setIsValidated] = useState(false);

  // Historique des réponses de la session courante : { [questionId]: { userAnswer, isCorrect } }
  const [sessionAnswers, setSessionAnswers] = useState({});

  // Suivi global persistant en mémoire pendant la session utilisateur
  const [globalHistory, setGlobalHistory] = useState({}); // { [questionId]: boolean (dernier résultat) }
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());

  // Onglet actif dans le mémo
  const [activeMemoSession, setActiveMemoSession] = useState('S1');

  // Déclencher manuellement ou automatiquement la génération d'un nouveau cycle de 42 exercices
  const triggerNewCycleGeneration = (markCurrentAsMastered = false) => {
    setIsGeneratingCycle(true);
    setTimeout(() => {
      if (markCurrentAsMastered) {
        setCompletedCycles((prev) =>
          prev.includes(cycleNumber) ? prev : [...prev, cycleNumber]
        );
      }
      const nextCycle = cycleNumber + 1;
      const freshBank = generateNewExerciseCycle(nextCycle);
      setCycleNumber(nextCycle);
      setQuestionBank(freshBank);
      setGlobalHistory({});
      setBookmarkedIds(new Set());
      setSessionAnswers({});
      setIsGeneratingCycle(false);
      setView('home');
    }, 650);
  };

  // Revenir au Cycle #1 original du cours
  const restoreOriginalCycle = () => {
    setCycleNumber(1);
    setQuestionBank(QUESTIONS);
    setGlobalHistory({});
    setBookmarkedIds(new Set());
    setSessionAnswers({});
    setView('home');
  };

  // Initialiser l'état de réponse vierge selon le type de question
  const getInitialAnswerState = (question) => {
    if (!question) return null;
    if (question.type === 'code_fill') {
      return new Array(question.blanks.length).fill(null);
    }
    return null;
  };

  // Vérifier si l'utilisateur a rempli tous les éléments nécessaires pour valider
  const isAnswerComplete = (question, answerState) => {
    if (!question || answerState === null) return false;
    if (question.type === 'code_fill') {
      return (
        Array.isArray(answerState) &&
        answerState.length === question.blanks.length &&
        answerState.every((val) => val !== null && val !== undefined)
      );
    }
    return typeof answerState === 'number';
  };

  // Évaluer si la réponse soumise est correcte
  const evaluateAnswer = (question, answerState) => {
    if (question.type === 'code_fill') {
      return question.blanks.every(
        (blank, idx) => answerState[idx] === blank.correctIndex
      );
    }
    return answerState === question.correctIndex;
  };

  // Démarrer un quiz
  const startQuiz = (questionsList, title) => {
    if (!questionsList || questionsList.length === 0) return;
    setActiveQuestions(questionsList);
    setQuizTitle(title);
    setCurrentIndex(0);
    setSelectedOption(getInitialAnswerState(questionsList[0]));
    setIsValidated(false);
    setSessionAnswers({});
    setView('quiz');
  };

  const filterQuestionsByFormat = (list, format = formatFilter) => {
    if (format === 'qcm') return list.filter((q) => q.type !== 'code_fill');
    if (format === 'code_fill') return list.filter((q) => q.type === 'code_fill');
    return list;
  };

  const startSessionQuiz = (sessionId, overrideFormat = formatFilter) => {
    const session = SESSIONS.find((s) => s.id === sessionId);
    const bySession = questionBank.filter((q) => q.session === sessionId);
    const filtered = filterQuestionsByFormat(bySession, overrideFormat);
    const suffix =
      overrideFormat === 'code_fill'
        ? ' (Code à compléter)'
        : overrideFormat === 'qcm'
        ? ' (QCM)'
        : '';
    startQuiz(filtered, `[Cycle #${cycleNumber}] ${session.number} — ${session.title}${suffix}`);
  };

  const startCodeOnlyQuiz = () => {
    const codeQuestions = questionBank.filter((q) => q.type === 'code_fill');
    startQuiz(
      codeQuestions,
      `[Cycle #${cycleNumber}] Atelier Requêtes à compléter (${codeQuestions.length} exercices S1–S6)`
    );
  };

  const startExamQuiz = (count) => {
    const pool = filterQuestionsByFormat(questionBank, formatFilter);
    const shuffled = shuffleArray(pool).slice(0, Math.min(count, pool.length));
    startQuiz(shuffled, `[Cycle #${cycleNumber}] Examen Blanc Mixte (${shuffled.length} questions S1–S6)`);
  };

  const startBookmarkedQuiz = () => {
    const filtered = questionBank.filter((q) => bookmarkedIds.has(q.id));
    if (filtered.length === 0) return;
    startQuiz(filtered, `[Cycle #${cycleNumber}] Révision ciblée (${filtered.length} questions marquées)`);
  };

  // Valider la réponse courante
  const handleValidate = () => {
    const currentQ = activeQuestions[currentIndex];
    if (!isAnswerComplete(currentQ, selectedOption) || isValidated) return;

    const isCorrect = evaluateAnswer(currentQ, selectedOption);

    setIsValidated(true);
    setSessionAnswers((prev) => ({
      ...prev,
      [currentQ.id]: { userAnswer: selectedOption, isCorrect }
    }));
    setGlobalHistory((prev) => ({
      ...prev,
      [currentQ.id]: isCorrect
    }));
  };

  // Passer à la question suivante ou aux résultats
  const handleNext = () => {
    if (currentIndex < activeQuestions.length - 1) {
      const nextIdx = currentIndex + 1;
      const nextQ = activeQuestions[nextIdx];
      const existingAnswer = sessionAnswers[nextQ.id];
      setCurrentIndex(nextIdx);
      if (existingAnswer) {
        setSelectedOption(existingAnswer.userAnswer);
        setIsValidated(true);
      } else {
        setSelectedOption(getInitialAnswerState(nextQ));
        setIsValidated(false);
      }
    } else {
      setView('results');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      const prevQ = activeQuestions[prevIdx];
      const existingAnswer = sessionAnswers[prevQ.id];
      setCurrentIndex(prevIdx);
      if (existingAnswer) {
        setSelectedOption(existingAnswer.userAnswer);
        setIsValidated(true);
      } else {
        setSelectedOption(getInitialAnswerState(prevQ));
        setIsValidated(false);
      }
    }
  };

  // Marquer / démarquer une question à revoir
  const toggleBookmark = (questionId) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  // Statistiques globales calculées sur le cycle actif
  const stats = useMemo(() => {
    const totalQuestions = questionBank.length;
    const totalAnswered = questionBank.filter((q) => globalHistory[q.id] !== undefined).length;
    const totalCorrect = questionBank.filter((q) => globalHistory[q.id] === true).length;
    const isPerfectCycle =
      totalQuestions > 0 &&
      totalAnswered === totalQuestions &&
      totalCorrect === totalQuestions;
    const bySession = {};
    SESSIONS.forEach((s) => {
      const qs = questionBank.filter((q) => q.session === s.id);
      const answered = qs.filter((q) => globalHistory[q.id] !== undefined).length;
      const correct = qs.filter((q) => globalHistory[q.id] === true).length;
      bySession[s.id] = { total: qs.length, answered, correct };
    });
    return { totalQuestions, totalAnswered, totalCorrect, isPerfectCycle, bySession };
  }, [globalHistory, questionBank]);

  // Déclenchement automatique dès que 42/42 exercices sont réussis à 100 %
  React.useEffect(() => {
    if (stats.isPerfectCycle && !isGeneratingCycle) {
      const timer = setTimeout(() => {
        triggerNewCycleGeneration(true);
      }, 2400);
      return () => clearTimeout(timer);
    }
  }, [stats.isPerfectCycle, isGeneratingCycle]);

  // ==========================================================================
  // BARRE DE NAVIGATION SUPÉRIEURE
  // ==========================================================================
  const renderNavbar = () => (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => setView('home')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-900 text-white flex items-center justify-center shadow-sm group-hover:bg-rose-800 transition-colors">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                Bases de données 2
              </span>
              <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-200">
                Cycle #{cycleNumber} {cycleNumber === 1 ? '(Cours)' : '(Généré)'}
              </span>
              {completedCycles.length > 0 && (
                <span
                  className="hidden md:inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200"
                  title="Cycles maîtrisés à 100 % (42/42)"
                >
                  <Trophy className="w-3 h-3 text-amber-600" />
                  <span>{completedCycles.length}× 100%</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Entraînement QCM interactif — Séances S1 à S6
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => setView('home')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              view === 'home'
                ? 'bg-rose-50 text-rose-900 border border-rose-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Accueil</span>
          </button>

          <button
            onClick={() => setView('memo')}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              view === 'memo'
                ? 'bg-rose-50 text-rose-900 border border-rose-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Fiche Mémo</span>
          </button>

          {bookmarkedIds.size > 0 && (
            <button
              onClick={startBookmarkedQuiz}
              className="px-3 py-2 rounded-lg text-sm font-medium bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 flex items-center gap-1.5 transition-colors"
              title="Réviser les questions marquées"
            >
              <Bookmark className="w-4 h-4 fill-amber-500 text-amber-600" />
              <span>{bookmarkedIds.size}</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );

  // ==========================================================================
  // VUE 1 : TABLEAU DE BORD D'ACCUEIL
  // ==========================================================================
  const renderHome = () => {
    const progressPercent = Math.round((stats.totalAnswered / stats.totalQuestions) * 100);
    const successRate =
      stats.totalAnswered > 0
        ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
        : 0;
    const totalCodeQuestions = questionBank.filter((q) => q.type === 'code_fill').length;
    const totalQcmQuestions = questionBank.filter((q) => q.type !== 'code_fill').length;

    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Bannière automatique lors de l'atteinte du 100 % (42/42) */}
        {(stats.isPerfectCycle || isGeneratingCycle) && (
          <section className="rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-950 text-white p-6 shadow-lg border border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <Trophy className="w-7 h-7 text-amber-300" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Score parfait atteint : {stats.totalQuestions}/{stats.totalQuestions} (100 %)
                </div>
                <h2 className="text-lg sm:text-xl font-bold">
                  Félicitations ! Cycle #{cycleNumber} entièrement maîtrisé !
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/90 mt-0.5">
                  Génération automatique de 42 nouveaux exercices inédits (Cycle #{cycleNumber + 1}) en cours...
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold bg-white/10 px-4 py-2 rounded-xl border border-white/15">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
              <span>Création du Cycle #{cycleNumber + 1}</span>
            </div>
          </section>
        )}

        {/* Bannière héroïque + statistiques */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Cycle #{cycleNumber} {cycleNumber === 1 ? '— Référentiel Cours' : `— Série générée (${DOMAIN_THEMES[(cycleNumber - 2) % DOMAIN_THEMES.length].name})`}
                  </span>
                </div>
                {cycleNumber > 1 && (
                  <button
                    onClick={restoreOriginalCycle}
                    className="text-xs font-medium text-slate-500 hover:text-rose-900 underline cursor-pointer"
                  >
                    Revenir au Cycle #1
                  </button>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Maîtrisez PostgreSQL, les contraintes, PL/pgSQL et les transactions
              </h1>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Entraînez-vous sur <strong>{stats.totalQuestions} exercices interactifs</strong> ({totalQcmQuestions} QCM
                et {totalCodeQuestions} requêtes SQL/PL/pgSQL à compléter). Dès que vous atteignez{' '}
                <strong>100 % de réussite ({stats.totalQuestions}/{stats.totalQuestions})</strong>, le programme génère
                automatiquement un nouveau cycle de 42 exercices inédits !
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => startExamQuiz(15)}
                  className="px-5 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Examen Blanc (15 questions)</span>
                </button>
                <button
                  onClick={startCodeOnlyQuiz}
                  className="px-4 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Requêtes à compléter ({totalCodeQuestions})</span>
                </button>
                <button
                  onClick={() => setView('memo')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm flex items-center gap-2 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Fiche synthèse</span>
                </button>
              </div>
            </div>

            {/* Encart statistiques utilisateur */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 min-w-[270px] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Progression Cycle #{cycleNumber}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerNewCycleGeneration(false)}
                    className="text-xs text-indigo-700 hover:text-indigo-900 font-medium flex items-center gap-1 cursor-pointer"
                    title="Générer immédiatement une nouvelle série de 42 exercices"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Nouveaux exos</span>
                  </button>
                  {stats.totalAnswered > 0 && (
                    <button
                      onClick={() => setGlobalHistory({})}
                      className="text-xs text-slate-400 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                      title="Réinitialiser les statistiques"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-2xl font-bold text-slate-900">
                    {stats.totalAnswered}
                    <span className="text-sm font-normal text-slate-400">/{stats.totalQuestions}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Exercices traités</div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-2xl font-bold text-emerald-700">
                    {stats.totalAnswered > 0 ? `${successRate}%` : '—'}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Taux de réussite</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Objectif 100 % ({stats.totalCorrect}/{stats.totalQuestions} réussis)</span>
                  <span className="font-semibold">{progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-900 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Grille des 6 séances */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Réviser par séance de cours</h2>
              <p className="text-sm text-slate-500">
                Filtrez le format souhaité puis sélectionnez un chapitre (S1 à S6)
              </p>
            </div>

            {/* Sélecteur de format d'exercice */}
            <div className="inline-flex p-1 rounded-xl bg-slate-200/80 border border-slate-200 self-start">
              <button
                onClick={() => setFormatFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  formatFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tout ({stats.totalQuestions})
              </button>
              <button
                onClick={() => setFormatFilter('qcm')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  formatFilter === 'qcm'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                QCM ({totalQcmQuestions})
              </button>
              <button
                onClick={() => setFormatFilter('code_fill')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  formatFilter === 'code_fill'
                    ? 'bg-indigo-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Code à trous ({totalCodeQuestions})</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SESSIONS.map((session) => {
              const IconComponent = session.icon;
              const sStats = stats.bySession[session.id];
              const pct = Math.round((sStats.correct / sStats.total) * 100);
              const matchingCount = filterQuestionsByFormat(
                questionBank.filter((q) => q.session === session.id)
              ).length;

              return (
                <div
                  key={session.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-rose-300 hover:shadow-md transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-lg ${session.color} text-white flex items-center justify-center shrink-0`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
                            {session.number}
                          </span>
                          <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {session.ilo}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-rose-900 transition-colors">
                        {session.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {session.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Maîtrise globale :{' '}
                        <strong className="text-slate-800">
                          {sStats.correct}/{sStats.total}
                        </strong>
                      </span>
                      <span className="font-semibold text-slate-700">{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => startSessionQuiz(session.id)}
                        className="flex-1 py-2 px-3 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          Lancer ({matchingCount}{' '}
                          {formatFilter === 'code_fill'
                            ? 'requêtes'
                            : formatFilter === 'qcm'
                            ? 'QCM'
                            : 'exercices'}
                          )
                        </span>
                      </button>
                      <button
                        onClick={() => {
                          setActiveMemoSession(session.id);
                          setView('memo');
                        }}
                        className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                        title="Voir le mémo de cette séance"
                      >
                        Mémo
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    );
  };

  // ==========================================================================
  // RENDU INTERACTIF D'UN BLOC DE CODE À TROUS (code_fill)
  // ==========================================================================
  const renderCodeFillEditor = (question) => {
    const currentAnswers = Array.isArray(selectedOption)
      ? selectedOption
      : new Array(question.blanks.length).fill(null);

    const handleBlankChange = (blankIndex, optionIndex) => {
      if (isValidated) return;
      const updated = [...currentAnswers];
      updated[blankIndex] = optionIndex === '' ? null : Number(optionIndex);
      setSelectedOption(updated);
    };

    // Découpage du template autour des marqueurs {{0}}, {{1}}, etc.
    const parts = question.codeTemplate.split(/(\{\{\d+\}\})/g);

    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-900 text-slate-100 p-4 sm:p-6 overflow-x-auto border border-slate-800 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pb-3 mb-3 border-b border-slate-800 font-mono">
            <span className="flex items-center gap-1.5 text-indigo-300 font-semibold">
              <Code2 className="w-3.5 h-3.5" />
              <span>Complétez les {question.blanks.length} emplacements dans la requête</span>
            </span>
            <span>PostgreSQL / PL/pgSQL</span>
          </div>

          <pre className="text-xs sm:text-sm font-mono leading-loose text-emerald-300 whitespace-pre">
            {parts.map((part, idx) => {
              const match = part.match(/^\{\{(\d+)\}\}$/);
              if (!match) {
                return <span key={idx}>{part}</span>;
              }

              const blankIdx = Number(match[1]);
              const blankDef = question.blanks[blankIdx];
              const chosenOptIdx = currentAnswers[blankIdx];
              const isBlankCorrect = chosenOptIdx === blankDef.correctIndex;

              let selectStyle =
                'bg-slate-800 text-amber-300 border-amber-400/70 hover:border-amber-300 focus:ring-2 focus:ring-amber-400';

              if (!isValidated && chosenOptIdx !== null) {
                selectStyle =
                  'bg-indigo-950 text-white border-indigo-400 ring-1 ring-indigo-400';
              } else if (isValidated) {
                if (isBlankCorrect) {
                  selectStyle =
                    'bg-emerald-950 text-emerald-300 border-emerald-500 ring-1 ring-emerald-500 font-bold';
                } else {
                  selectStyle =
                    'bg-red-950 text-red-300 border-red-500 ring-1 ring-red-500 line-through';
                }
              }

              return (
                <span key={idx} className="inline-flex items-center align-baseline mx-1 my-0.5">
                  <select
                    disabled={isValidated}
                    value={chosenOptIdx === null ? '' : chosenOptIdx}
                    onChange={(e) => handleBlankChange(blankIdx, e.target.value)}
                    aria-label={`Emplacement ${blankIdx + 1}`}
                    className={`font-mono text-xs sm:text-sm px-2.5 py-1 rounded-md border outline-none transition-all cursor-pointer disabled:cursor-default ${selectStyle}`}
                  >
                    <option value="" className="bg-slate-900 text-slate-400">
                      [{blankIdx + 1} : choisir...]
                    </option>
                    {blankDef.options.map((opt, optIdx) => (
                      <option
                        key={optIdx}
                        value={optIdx}
                        className="bg-slate-900 text-white font-mono"
                      >
                        {opt}
                      </option>
                    ))}
                  </select>
                  {isValidated && !isBlankCorrect && (
                    <span className="ml-1.5 px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold not-italic">
                      ✓ {blankDef.options[blankDef.correctIndex]}
                    </span>
                  )}
                </span>
              );
            })}
          </pre>
        </div>

        {/* Récapitulatif visuel emplacement par emplacement après validation */}
        {isValidated && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.blanks.map((blank, bIdx) => {
              const userChoice = currentAnswers[bIdx];
              const ok = userChoice === blank.correctIndex;
              return (
                <div
                  key={bIdx}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    ok
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : 'bg-red-50/80 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    <span className="font-semibold">Trou #{bIdx + 1} :</span>
                    <code className="font-mono font-bold px-1.5 py-0.5 rounded bg-white/80">
                      {userChoice !== null ? blank.options[userChoice] : 'vide'}
                    </code>
                  </div>
                  {!ok && (
                    <span className="font-mono text-emerald-800 font-bold">
                      Attendu : {blank.options[blank.correctIndex]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // VUE 2 : INTERFACE DE QUIZ INTERACTIVE
  // ==========================================================================
  const renderQuiz = () => {
    const currentQ = activeQuestions[currentIndex];
    if (!currentQ) return null;

    const sessionMeta = SESSIONS.find((s) => s.id === currentQ.session);
    const isBookmarked = bookmarkedIds.has(currentQ.id);
    const progress = ((currentIndex + 1) / activeQuestions.length) * 100;
    const isCodeFill = currentQ.type === 'code_fill';
    const currentIsCorrect = isValidated && evaluateAnswer(currentQ, selectedOption);

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* En-tête du quiz & barre de progression */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('home')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Quitter</span>
              </button>
              <span className="text-slate-300">|</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate max-w-[220px] sm:max-w-md">
                {quizTitle}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                Question {currentIndex + 1} / {activeQuestions.length}
              </span>
              <button
                onClick={() => toggleBookmark(currentQ.id)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'bg-amber-50 border-amber-300 text-amber-700'
                    : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                }`}
                title={isBookmarked ? 'Retirer des questions à revoir' : 'Marquer à revoir'}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
              </button>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-900 transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Carte de la question */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          {/* Badges séance + format + difficulté */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${sessionMeta.badgeBg}`}
            >
              {sessionMeta.number} : {sessionMeta.title}
            </span>
            {isCodeFill ? (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center gap-1">
                <Code2 className="w-3.5 h-3.5" />
                <span>Requête à compléter</span>
              </span>
            ) : (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                QCM
              </span>
            )}
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                currentQ.difficulty === 'Piège classique'
                  ? 'bg-amber-100 text-amber-900'
                  : currentQ.difficulty === 'Intermédiaire'
                  ? 'bg-sky-100 text-sky-900'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {currentQ.difficulty}
            </span>
          </div>

          {/* Énoncé */}
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
            {currentQ.question}
          </h2>

          {/* Zone interactive selon le type de question */}
          {isCodeFill ? (
            renderCodeFillEditor(currentQ)
          ) : (
            <>
              {/* Bloc de code SQL / PL/pgSQL en lecture seule pour QCM */}
              {currentQ.code && (
                <div className="rounded-xl bg-slate-900 text-slate-100 p-4 sm:p-5 overflow-x-auto border border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 mb-2 border-b border-slate-800 font-mono">
                    <span>PostgreSQL / PL/pgSQL</span>
                    <span>Extrait du cours</span>
                  </div>
                  <pre className="text-xs sm:text-sm font-mono leading-relaxed text-emerald-300 whitespace-pre">
                    {currentQ.code}
                  </pre>
                </div>
              )}

              {/* Liste des propositions QCM */}
              <div className="space-y-3">
                {currentQ.options.map((optionText, idx) => {
                  const letter = String.fromCharCode(65 + idx); // A, B, C, D
                  const isSelected = selectedOption === idx;
                  const isCorrectOption = idx === currentQ.correctIndex;

                  let containerStyle =
                    'border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50/30 text-slate-800';
                  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';

                  if (!isValidated && isSelected) {
                    containerStyle =
                      'border-rose-900 bg-rose-50/70 text-rose-950 ring-1 ring-rose-900';
                    badgeStyle = 'bg-rose-900 text-white border-rose-900';
                  } else if (isValidated) {
                    if (isCorrectOption) {
                      containerStyle =
                        'border-emerald-600 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-600';
                      badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                    } else if (isSelected && !isCorrectOption) {
                      containerStyle =
                        'border-red-500 bg-red-50/80 text-red-950 ring-1 ring-red-500';
                      badgeStyle = 'bg-red-600 text-white border-red-600';
                    } else {
                      containerStyle =
                        'border-slate-200 bg-slate-50/50 text-slate-400 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isValidated}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${containerStyle} ${
                        isValidated ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug flex-1">
                        {optionText}
                      </span>
                      {isValidated && isCorrectOption && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      {isValidated && isSelected && !isCorrectOption && (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Feedback et explication détaillée après validation */}
          {isValidated && (
            <div
              className={`rounded-xl p-5 border space-y-3 animate-fadeIn ${
                currentIsCorrect
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-rose-50/70 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-base">
                {currentIsCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-900">
                      {isCodeFill
                        ? 'Requête parfaitement complétée !'
                        : 'Excellente réponse !'}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-900">
                      {isCodeFill
                        ? 'Certains emplacements sont incorrects — Vérifiez la correction ci-dessus'
                        : `Réponse incorrecte — La bonne réponse était ${String.fromCharCode(
                            65 + currentQ.correctIndex
                          )}`}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-800 leading-relaxed">{currentQ.explanation}</p>

              <div className="bg-white/90 rounded-lg p-3.5 border border-slate-200/80 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900 uppercase tracking-wide">À retenir : </strong>
                  {currentQ.takeaway}
                </div>
              </div>
            </div>
          )}

          {/* Boutons d'action en bas de carte */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-sm font-medium flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Précédente</span>
            </button>

            {!isValidated ? (
              <button
                onClick={handleValidate}
                disabled={!isAnswerComplete(currentQ, selectedOption)}
                className="px-6 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 disabled:bg-slate-300 text-white font-semibold text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" />
                <span>Valider ma réponse</span>
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <span>
                  {currentIndex < activeQuestions.length - 1
                    ? 'Question suivante'
                    : 'Voir mon bilan'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </main>
    );
  };

  // ==========================================================================
  // VUE 3 : BILAN ET CORRECTION DÉTAILLÉE
  // ==========================================================================
  const renderResults = () => {
    const total = activeQuestions.length;
    const correctCount = activeQuestions.filter(
      (q) => sessionAnswers[q.id]?.isCorrect
    ).length;
    const noteSur20 = ((correctCount / total) * 20).toFixed(1);
    const failedQuestions = activeQuestions.filter(
      (q) => !sessionAnswers[q.id]?.isCorrect
    );

    let appreciation = 'Continuez vos révisions sur les points clés.';
    if (correctCount / total >= 0.85) {
      appreciation = 'Très belle maîtrise des concepts du cours !';
    } else if (correctCount / total >= 0.6) {
      appreciation = 'Bon niveau général, relisez les pièges ci-dessous.';
    }

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Carte Score */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-900 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-900">Bilan de la session</h1>
            <p className="text-sm text-slate-500">{quizTitle}</p>
          </div>

          <div className="flex justify-center items-baseline gap-6 py-2">
            <div>
              <div className="text-4xl font-extrabold text-rose-900">
                {correctCount}
                <span className="text-xl font-semibold text-slate-400">/{total}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Bonnes réponses</div>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <div className="text-4xl font-extrabold text-slate-900">
                {noteSur20}
                <span className="text-xl font-semibold text-slate-400">/20</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Note équivalente</div>
            </div>
          </div>

          <p className="text-sm font-medium text-slate-700">{appreciation}</p>

          {stats.isPerfectCycle && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-950 text-sm flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left">
                <Trophy className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  <strong>Incroyable !</strong> Vous avez atteint <strong>100 % sur les 42 exercices</strong> du Cycle #{cycleNumber}. Génération d’un nouveau cycle de 42 exercices...
                </span>
              </div>
              <button
                onClick={() => triggerNewCycleGeneration(true)}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Lancer Cycle #{cycleNumber + 1}</span>
              </button>
            </div>
          )}

          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => startQuiz(activeQuestions, quizTitle)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recommencer cette série</span>
            </button>

            {failedQuestions.length > 0 && (
              <button
                onClick={() =>
                  startQuiz(
                    failedQuestions,
                    `Correction ciblée (${failedQuestions.length} erreurs)`
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Retravailler mes {failedQuestions.length} erreurs</span>
              </button>
            )}

            <button
              onClick={() => setView('home')}
              className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
            >
              Retour à l’accueil
            </button>
          </div>
        </div>

        {/* Détail question par question */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Revue détaillée des réponses</h2>
          {activeQuestions.map((q, idx) => {
            const ans = sessionAnswers[q.id];
            const ok = ans?.isCorrect;
            const isCodeFill = q.type === 'code_fill';

            return (
              <div
                key={q.id}
                className={`bg-white rounded-xl border p-5 space-y-3 ${
                  ok ? 'border-slate-200' : 'border-red-200 bg-red-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {ok ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {q.session} • Q{idx + 1}
                    </span>
                    {isCodeFill && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900">
                        Code à compléter
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleBookmark(q.id)}
                    className="text-xs text-slate-500 hover:text-amber-700 flex items-center gap-1"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        bookmarkedIds.has(q.id) ? 'fill-amber-500 text-amber-600' : ''
                      }`}
                    />
                    <span>{bookmarkedIds.has(q.id) ? 'Marquée' : 'À revoir'}</span>
                  </button>
                </div>

                <p className="font-semibold text-slate-900 text-sm sm:text-base">{q.question}</p>

                {isCodeFill ? (
                  <div className="text-xs sm:text-sm space-y-1.5">
                    {!ok && ans && Array.isArray(ans.userAnswer) && (
                      <p className="text-red-700 font-mono">
                        <strong>Votre saisie :</strong>{' '}
                        {q.blanks
                          .map(
                            (b, bIdx) =>
                              `#${bIdx + 1} ${
                                ans.userAnswer[bIdx] !== null
                                  ? b.options[ans.userAnswer[bIdx]]
                                  : '—'
                              }`
                          )
                          .join(' | ')}
                      </p>
                    )}
                    <p className="text-emerald-800 font-mono">
                      <strong>Solution attendue :</strong>{' '}
                      {q.blanks
                        .map((b, bIdx) => `#${bIdx + 1} ${b.options[b.correctIndex]}`)
                        .join(' | ')}
                    </p>
                  </div>
                ) : (
                  <div className="text-xs sm:text-sm space-y-1">
                    {!ok && ans && (
                      <p className="text-red-700">
                        <strong>Votre choix :</strong> {q.options[ans.userAnswer]}
                      </p>
                    )}
                    <p className="text-emerald-800">
                      <strong>Bonne réponse :</strong> {q.options[q.correctIndex]}
                    </p>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </main>
    );
  };

  // ==========================================================================
  // VUE 4 : FICHE MÉMO / SYNTHÈSE DU COURS
  // ==========================================================================
  const renderMemo = () => {
    const currentSession =
      SESSIONS.find((s) => s.id === activeMemoSession) || SESSIONS[0];

    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Fiche Mémo — Essentiel du cours (S1 à S6)
            </h1>
            <p className="text-sm text-slate-500">
              Synthèse des règles, syntaxes PostgreSQL et pièges d’examen
            </p>
          </div>
          <button
            onClick={() => startSessionQuiz(currentSession.id)}
            className="px-4 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-sm font-semibold flex items-center gap-2 self-start cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Tester mes acquis sur {currentSession.id}</span>
          </button>
        </div>

        {/* Sélecteur d'onglets S1 - S6 */}
        <div className="flex flex-wrap gap-2">
          {SESSIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveMemoSession(s.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeMemoSession === s.id
                  ? 'bg-rose-900 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s.number}
            </button>
          ))}
        </div>

        {/* Contenu de la fiche de la séance active */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
              {currentSession.number} • {currentSession.ilo}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              {currentSession.title}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{currentSession.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSession.memo.map((item, index) => (
              <div
                key={index}
                className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 space-y-1.5"
              >
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-900 text-white text-xs flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span>{item.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-7">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {renderNavbar()}
      <div className="flex-1">
        {view === 'home' && renderHome()}
        {view === 'quiz' && renderQuiz()}
        {view === 'results' && renderResults()}
        {view === 'memo' && renderMemo()}
      </div>
      <footer className="border-t border-slate-200 bg-white py-4 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs text-slate-500">
          Bases de données 2 (PostgreSQL & PL/pgSQL) • Application d’entraînement interactif
        </div>
      </footer>
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 2a1cc8d8b3795988261011c635fe483af29e0cd2
