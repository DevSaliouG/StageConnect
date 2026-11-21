# Plan de Test OWASP ZAP — StageConnect

## Introduction

Ce document définit le plan de test pour l'analyse de sécurité de l'application StageConnect à l'aide d'OWASP ZAP (Zed Attack Proxy). Il précise les cibles, les scénarios, les résultats attendus et les limites de détection.

> **⚠️ IMPORTANT** : Les tests doivent être réalisés exclusivement sur l'environnement local de laboratoire. Ne jamais scanner des systèmes non autorisés.

---

## 1. Environnement de test

### URLs locales à tester

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | `http://localhost:3000` | Interface utilisateur React |
| Backend API | `http://localhost:8000/api/` | API REST Django |
| Admin Django | `http://localhost:8000/admin/` | Interface d'administration |

### Prérequis
1. Docker et Docker Compose installés et fonctionnels.
2. Application démarrée via `docker-compose up --build`.
3. Données de démonstration chargées (automatique au démarrage).
4. OWASP ZAP installé (version 2.15+ recommandée).
5. Navigateur configuré pour utiliser ZAP comme proxy (`localhost:8080`).

---

## 2. Comptes fictifs de test

| Rôle | Identifiant | Mot de passe | Usage dans les tests |
|------|------------|-------------|---------------------|
| Administrateur | `admin` | `admin123` | Tests des fonctions admin, contrôle d'accès vertical |
| Candidat 1 | `candidat1` | `password123` | Tests candidat principaux |
| Candidat 2 | `candidat2` | `password123` | Tests d'isolation entre candidats (IDOR) |
| Candidat 3 | `candidat3` | `password123` | Tests complémentaires |
| Entreprise 1 | `entreprise1` | `password123` | Tests entreprise principaux |
| Entreprise 2 | `entreprise2` | `password123` | Tests d'isolation entre entreprises |

### Obtention des tokens JWT
Pour les tests API, obtenir un token via :
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "candidat1", "password": "password123"}'
```

Configurer le token dans ZAP : **Options** → **Replacer** → Ajouter une règle qui insère `Authorization: Bearer <token>` dans les requêtes.

---

## 3. Rôles et périmètre d'accès

### Pages accessibles SANS authentification

| URL | Type | Description |
|-----|------|-------------|
| `http://localhost:3000/` | Page | Page d'accueil |
| `http://localhost:3000/connexion` | Page | Formulaire de connexion |
| `http://localhost:3000/inscription` | Page | Formulaire d'inscription |
| `http://localhost:3000/offres` | Page | Liste des offres |
| `http://localhost:3000/offres/:id` | Page | Détail d'une offre |
| `http://localhost:8000/api/auth/register/` | API | Endpoint d'inscription |
| `http://localhost:8000/api/auth/login/` | API | Endpoint de connexion |
| `http://localhost:8000/api/jobs/` | API | Liste des offres |
| `http://localhost:8000/api/jobs/:id/` | API | Détail d'une offre |
| `http://localhost:8000/api/companies/` | API | Liste des entreprises |
| `http://localhost:8000/api/companies/:id/` | API | Détail entreprise |
| `http://localhost:8000/admin/` | Page | Login admin Django |

### Pages nécessitant une authentification

| URL | Rôle requis | Description |
|-----|------------|-------------|
| `http://localhost:3000/candidat` | Candidat | Tableau de bord candidat |
| `http://localhost:3000/candidat/profil` | Candidat | Profil candidat |
| `http://localhost:3000/candidat/candidatures` | Candidat | Candidatures |
| `http://localhost:3000/entreprise` | Entreprise | Tableau de bord entreprise |
| `http://localhost:3000/entreprise/offres` | Entreprise | Gestion des offres |
| `http://localhost:3000/entreprise/candidatures` | Entreprise | Candidatures reçues |
| `http://localhost:3000/admin` | Admin | Tableau de bord admin |
| `http://localhost:3000/admin/utilisateurs` | Admin | Gestion utilisateurs |

---

## 4. Scénarios de test

### 4.1 Scan passif (Spider + Passive Scan)

**Objectif** : Explorer l'application et identifier les problèmes de configuration détectables sans interaction agressive.

**Procédure** :
1. Configurer ZAP comme proxy du navigateur.
2. Naviguer manuellement sur toutes les pages publiques.
3. Se connecter en tant que `candidat1` et naviguer sur les pages candidat.
4. Se déconnecter, se reconnecter en tant que `entreprise1` et naviguer sur les pages entreprise.
5. Se reconnecter en tant que `admin` et naviguer sur les pages admin.
6. Lancer le Spider de ZAP sur `http://localhost:3000`.
7. Lancer le Spider AJAX pour le frontend React (SPA).
8. Consulter les alertes du scan passif.

**Résultats attendus** :

| Alerte attendue | Catégorie OWASP | Vulnérabilité |
|----------------|----------------|---------------|
| Missing Anti-clickjacking Header | A02 | VULN-007 |
| X-Content-Type-Options Header Missing | A02 | VULN-007 |
| Missing Content-Security-Policy | A02 | VULN-007 |
| Strict-Transport-Security Header Not Set | A02 | VULN-007 |
| Cookie Without Secure Flag | A04 | VULN-013 |
| Cookie Without HttpOnly Flag | A04 | VULN-013 |
| CORS Misconfiguration | A02 | VULN-008 |
| Information Disclosure - Debug Error Messages | A02/A10 | VULN-004 |
| Application Error Disclosure | A10 | VULN-026 |
| Server Leaks Version Information | A02 | — |

### 4.2 Scan actif — Injection SQL

**Objectif** : Détecter la vulnérabilité d'injection SQL sur l'endpoint de connexion.

**Procédure** :
1. Dans ZAP, localiser la requête `POST /api/auth/login/`.
2. Cliquer droit → **Attack** → **Active Scan**.
3. Configurer pour scanner uniquement cet endpoint.
4. Sélectionner la politique "SQL Injection".
5. Lancer le scan actif.

**Résultats attendus** :

| Alerte attendue | Catégorie OWASP | Vulnérabilité |
|----------------|----------------|---------------|
| SQL Injection | A05 | VULN-015 |

**Test manuel complémentaire** :
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin'\'' OR '\''1'\''='\''1", "password": "test"}'
```

### 4.3 Scan actif — Force brute

**Objectif** : Vérifier l'absence de protection contre les tentatives massives.

**Procédure** :
1. Utiliser le fuzzer de ZAP sur `POST /api/auth/login/`.
2. Configurer un dictionnaire de mots de passe courants.
3. Lancer le fuzzer avec le username `admin`.
4. Observer que toutes les requêtes sont traitées sans blocage.

**Résultats attendus** :
- Aucune réponse `429 Too Many Requests`.
- Toutes les requêtes reçoivent une réponse (200 ou 401).
- Ceci confirme VULN-019 et VULN-020.

### 4.4 Test IDOR — Profil utilisateur

**Objectif** : Vérifier la vulnérabilité IDOR sur le profil.

**Procédure** :
1. S'authentifier en tant que `candidat1` (obtenir le token JWT).
2. Envoyer : `GET /api/auth/profile/?user_id=1` (ID de l'admin).
3. Observer que le profil de l'admin est retourné.

**Résultats attendus** :
- Le profil d'un autre utilisateur est accessible → confirme VULN-001.

**Note** : ZAP ne détecte pas automatiquement les IDOR. Ce test doit être réalisé manuellement ou via le Fuzzer de ZAP avec une liste d'IDs.

### 4.5 Test IDOR — Offres d'emploi

**Objectif** : Vérifier qu'une entreprise peut modifier les offres d'une autre.

**Procédure** :
1. S'authentifier en tant que `entreprise1`.
2. Identifier l'ID d'une offre appartenant à `entreprise2`.
3. Envoyer : `PUT /api/jobs/my/<id>/` avec des données modifiées.
4. Vérifier que la modification est acceptée.

**Résultats attendus** :
- La modification est acceptée → confirme VULN-002.

### 4.6 Test de téléchargement de CV

**Objectif** : Vérifier l'accès non autorisé aux CV.

**Procédure** :
1. S'authentifier en tant que `candidat2`.
2. Identifier l'ID d'une candidature de `candidat1`.
3. Envoyer : `GET /api/applications/<id>/cv/`.
4. Observer que le CV est téléchargé.

**Résultats attendus** :
- Le CV d'un autre candidat est accessible → confirme VULN-003.

### 4.7 Découverte de l'admin Django

**Objectif** : Vérifier l'accessibilité de l'interface admin.

**Procédure** :
1. Lancer le Spider de ZAP.
2. Vérifier que `/admin/` est découvert.
3. Tenter une connexion avec des credentials courants.

**Résultats attendus** :
- L'interface admin est accessible → confirme VULN-009.

### 4.8 Test des en-têtes HTTP

**Objectif** : Vérifier l'absence des en-têtes de sécurité.

**Procédure** :
1. Envoyer une requête GET à n'importe quel endpoint.
2. Inspecter les en-têtes de réponse.

**Résultats attendus** :
- Absence de `Strict-Transport-Security`
- Absence de `Content-Security-Policy`
- Absence de `X-Content-Type-Options` (ou présent par défaut Django)

---

## 5. Configuration ZAP recommandée

### 5.1 Mode de scan
- **Spider traditionnel** : pour les pages rendues côté serveur (admin Django).
- **Spider AJAX** : pour le frontend React (SPA avec rendu côté client).
- **Scan passif** : sur tout le trafic intercepté.
- **Scan actif** : uniquement sur les endpoints API identifiés.

### 5.2 Contexte d'authentification dans ZAP

Pour scanner les pages authentifiées :

1. **Créer un contexte** : `StageConnect Lab`
2. **Ajouter les URLs** : `http://localhost:3000/*` et `http://localhost:8000/*`
3. **Configurer l'authentification** :
   - Type : JSON-based Authentication
   - Login URL : `http://localhost:8000/api/auth/login/`
   - Login Request Body : `{"username":"{%username%}","password":"{%password%}"}`
   - Login Page Regex : `.*connexion.*`
   - Logged In Indicator : `access` (dans la réponse JSON)
   - Logged Out Indicator : `detail.*credentials` (dans la réponse d'erreur)
4. **Ajouter les utilisateurs** :
   - candidat1 / password123
   - entreprise1 / password123
   - admin / admin123
5. **Configurer le Session Management** :
   - Type : Script-Based
   - Ajouter le token JWT dans l'en-tête Authorization de chaque requête

### 5.3 Politiques de scan

Pour le scan actif, activer au minimum :
- SQL Injection
- Cross Site Scripting (XSS)
- Path Traversal
- Remote File Inclusion
- Server Side Include
- Information Disclosure

---

## 6. Limites de détection de ZAP

### Ce que ZAP PEUT détecter

| Catégorie | Détectable | Méthode |
|-----------|-----------|---------|
| A02 – Security Misconfiguration | ✅ Oui | Scan passif (en-têtes, debug mode) |
| A04 – Cryptographic Failures | ✅ Partiellement | Scan passif (cookies, HTTPS) |
| A05 – Injection (SQL) | ✅ Oui | Scan actif |
| A07 – Authentication Failures | ✅ Partiellement | Fuzzer (force brute) |
| A10 – Exceptional Conditions | ✅ Partiellement | Scan passif (error disclosure) |

### Ce que ZAP NE PEUT PAS détecter automatiquement

| Catégorie | Raison |
|-----------|--------|
| A01 – Broken Access Control (IDOR) | Nécessite une compréhension de la logique métier ; ZAP ne sait pas qu'un utilisateur ne devrait pas accéder aux données d'un autre |
| A03 – Supply Chain Failures | Nécessite une analyse des dépendances (SCA), pas un scan réseau |
| A04 – Données en clair en base | ZAP n'a pas accès à la base de données |
| A06 – Insecure Design | Défauts de conception non détectables par scan technique |
| A08 – Integrity Failures | Logique de transitions de statut invisible pour ZAP |
| A09 – Logging Failures | L'absence de journalisation n'est pas observable via HTTP |

### Approches complémentaires recommandées

| Catégorie non détectable | Outil / Méthode complémentaire |
|--------------------------|-------------------------------|
| A01 – IDOR | Tests manuels avec deux sessions parallèles dans Burp Suite ou ZAP |
| A03 – Supply Chain | `pip audit`, `npm audit`, Snyk, OWASP Dependency-Check |
| A04 – Données en clair | Inspection directe de la base : `psql -c "SELECT security_answer FROM accounts_user"` |
| A06 – Insecure Design | Revue de code, modélisation des menaces |
| A08 – Integrity | Tests manuels d'API avec curl ou Postman |
| A09 – Logging | Revue des fichiers de log après exécution des scénarios |

---

## 7. Procédure d'exécution complète

### Étape 1 : Préparation (15 min)
1. Démarrer l'application : `docker-compose up --build`
2. Vérifier l'accès : `http://localhost:3000` et `http://localhost:8000/api/`
3. Démarrer OWASP ZAP
4. Configurer le proxy du navigateur

### Étape 2 : Exploration manuelle (30 min)
1. Naviguer sur toutes les pages publiques
2. Se connecter avec chaque rôle et naviguer
3. Vérifier que ZAP a intercepté toutes les requêtes

### Étape 3 : Spider (15 min)
1. Lancer le Spider traditionnel sur `http://localhost:8000`
2. Lancer le Spider AJAX sur `http://localhost:3000`
3. Attendre la fin de l'exploration

### Étape 4 : Scan passif (automatique)
1. Consulter les alertes générées pendant l'exploration
2. Documenter chaque alerte

### Étape 5 : Scan actif (30 min)
1. Configurer les politiques de scan
2. Lancer sur les endpoints API
3. Surveiller la progression
4. Documenter les alertes

### Étape 6 : Tests manuels (45 min)
1. Tests IDOR (scénarios 4.4, 4.5, 4.6)
2. Test d'injection SQL (scénario 4.2 — manuel)
3. Test de force brute (scénario 4.3)
4. Test de transitions de statut

### Étape 7 : Rapport (30 min)
1. Exporter le rapport ZAP (HTML et XML)
2. Croiser les résultats avec le registre de vulnérabilités
3. Documenter les écarts (faux positifs, faux négatifs)
4. Rédiger les conclusions

---

## 8. Modèle de rapport de résultats

| ID Vulnérabilité | Alerte ZAP | Détectée ? | Méthode | Commentaire |
|---|---|---|---|---|
| VULN-001 | — | Non (manuelle) | IDOR test manuel | ZAP ne détecte pas les IDOR |
| VULN-004 | Information Disclosure | Oui | Scan passif | Stack traces détectées |
| VULN-005 | — | Non | Revue de code | Non détectable via scan |
| VULN-007 | Missing Security Headers | Oui | Scan passif | Multiples en-têtes manquants |
| VULN-008 | CORS Misconfiguration | Oui | Scan passif | Origin wildcard |
| VULN-013 | Cookie Without Secure Flag | Oui | Scan passif | Cookies non sécurisés |
| VULN-015 | SQL Injection | Oui | Scan actif | Injection dans username |
| ... | ... | ... | ... | ... |

Ce tableau sera complété lors de l'exécution effective des tests (Phase B du projet).
