# Architecture de Sécurité — StageConnect

## Introduction

Ce document décrit l'architecture de sécurité de l'application StageConnect dans son état actuel (laboratoire) et identifie les améliorations nécessaires pour atteindre un niveau de sécurité adapté à un environnement de production.

---

## 1. Architecture de sécurité actuelle

### 1.1 Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────┐
│                    RÉSEAU LOCAL (localhost)                  │
│                                                             │
│  ┌──────────────┐    HTTP     ┌──────────────┐             │
│  │   Frontend   │◄──────────►│   Backend    │             │
│  │  React App   │  :3000     │  Django API  │             │
│  │  (Port 3000) │            │  (Port 8000) │             │
│  └──────────────┘            └──────┬───────┘             │
│                                      │                     │
│                                      │ TCP :5432           │
│                                      │                     │
│                              ┌───────▼───────┐             │
│                              │  PostgreSQL   │             │
│                              │  (Port 5432)  │             │
│                              └───────────────┘             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Composants

| Composant | Technologie | Port | Rôle |
|-----------|------------|------|------|
| Frontend | React + TypeScript | 3000 | Interface utilisateur SPA |
| Backend | Django + DRF | 8000 | API REST, logique métier |
| Base de données | PostgreSQL 16 | 5432 | Persistance des données |
| Reverse proxy | Aucun | — | Non implémenté |

### 1.3 Protocole d'authentification

```
Client                    Backend                   Base de données
  │                          │                           │
  │  POST /api/auth/login/   │                           │
  │  {username, password}    │                           │
  │─────────────────────────►│                           │
  │                          │  Vérification credentials │
  │                          │──────────────────────────►│
  │                          │◄──────────────────────────│
  │                          │                           │
  │  {access_token,          │                           │
  │   refresh_token}         │                           │
  │◄─────────────────────────│                           │
  │                          │                           │
  │  GET /api/resource/      │                           │
  │  Authorization: Bearer   │                           │
  │  <access_token>          │                           │
  │─────────────────────────►│                           │
  │                          │  Validation JWT           │
  │                          │  (signature + expiration) │
  │                          │                           │
  │  {data}                  │                           │
  │◄─────────────────────────│                           │
```

**Mécanisme** : JWT (JSON Web Token) via SimpleJWT
- Stockage côté client : `localStorage` (vulnérable au XSS)
- Durée de vie access token : 24 heures (trop long)
- Durée de vie refresh token : 7 jours (trop long)
- Pas de mécanisme de révocation

---

## 2. Frontières de confiance

### 2.1 Schéma des frontières

```
┌─────────────────────────────────────────────────────────┐
│ ZONE NON FIABLE                                         │
│ (Navigateur web / Client HTTP)                          │
│                                                         │
│  ┌─────────────────────────────────────────────┐        │
│  │ Données saisies par l'utilisateur           │        │
│  │ Tokens JWT stockés en localStorage          │        │
│  │ Code JavaScript côté client                 │        │
│  └─────────────────────────────────────────────┘        │
└────────────────────────┬────────────────────────────────┘
                         │ ← FRONTIÈRE DE CONFIANCE 1
                         │   (HTTP, pas HTTPS)
┌────────────────────────▼────────────────────────────────┐
│ ZONE PARTIELLEMENT FIABLE                               │
│ (API Backend Django)                                    │
│                                                         │
│  ┌─────────────────────────────────────────────┐        │
│  │ Validation des entrées (incomplète)         │        │
│  │ Authentification JWT (sans rate limiting)    │        │
│  │ Contrôle d'accès (avec failles IDOR)        │        │
│  │ Logique métier (sans validation workflow)    │        │
│  └─────────────────────────────────────────────┘        │
└────────────────────────┬────────────────────────────────┘
                         │ ← FRONTIÈRE DE CONFIANCE 2
                         │   (TCP, credentials en clair
                         │    dans la configuration)
┌────────────────────────▼────────────────────────────────┐
│ ZONE FIABLE                                             │
│ (Base de données PostgreSQL)                            │
│                                                         │
│  ┌─────────────────────────────────────────────┐        │
│  │ Données utilisateurs                        │        │
│  │ Réponses de sécurité en clair               │        │
│  │ Fichiers CV (accès non contrôlé)            │        │
│  └─────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Insuffisances aux frontières

| Frontière | Insuffisance | Conséquence |
|-----------|-------------|-------------|
| Client → API | Pas de HTTPS | Interception possible des tokens et données |
| Client → API | Pas de validation CSRF | Requêtes forgées possibles |
| Client → API | Pas de rate limiting | Attaques par force brute possibles |
| API → BDD | Requêtes SQL brutes | Injection SQL possible |
| API → BDD | Credentials en clair dans config | Accès non autorisé à la BDD |
| API → Fichiers | Pas de validation d'upload | Fichiers malveillants possibles |

---

## 3. Rôles et permissions

### 3.1 Matrice des rôles

| Ressource / Action | Anonyme | Candidat | Entreprise | Admin |
|---|---|---|---|---|
| Consulter les offres publiques | ✅ | ✅ | ✅ | ✅ |
| Consulter le détail d'une offre | ✅ | ✅ | ✅ | ✅ |
| Créer un compte | ✅ | — | — | — |
| Se connecter | ✅ | — | — | — |
| Modifier son profil | — | ✅ | ✅ | ✅ |
| Postuler à une offre | — | ✅ | — | — |
| Voir ses candidatures | — | ✅ | — | — |
| Uploader un CV | — | ✅ | — | — |
| Créer une offre | — | — | ✅ | — |
| Modifier/supprimer ses offres | — | — | ✅ | — |
| Voir les candidatures reçues | — | — | ✅ | — |
| Modifier le statut d'une candidature | — | — | ✅ | — |
| Télécharger un CV | — | — | ✅ | ✅ |
| Voir tous les utilisateurs | — | — | — | ✅ |
| Suspendre un utilisateur | — | — | — | ✅ |
| Voir les statistiques | — | — | — | ✅ |

### 3.2 Implémentation actuelle

L'application utilise un champ `role` sur le modèle `User` avec trois valeurs : `candidat`, `entreprise`, `admin`.

**Insuffisances observées** :
- Les permissions sont vérifiées principalement côté frontend (masquage de l'interface).
- Côté backend, certaines vues ne vérifient pas le rôle de l'utilisateur.
- Le contrôle d'accès au niveau des objets (object-level) est incomplet (IDOR).
- Il n'y a pas de système de permissions granulaire (uniquement basé sur les rôles).

---

## 4. Flux d'authentification

### 4.1 Inscription

```
1. L'utilisateur remplit le formulaire (nom, email, mot de passe, rôle)
2. Le frontend envoie POST /api/auth/register/
3. Le backend crée l'utilisateur (SANS validation de complexité du mot de passe)
4. Le backend retourne les tokens JWT
5. Le frontend stocke les tokens dans localStorage
6. L'utilisateur est redirigé vers son tableau de bord
```

**Insuffisances** :
- Pas de validation d'email (pas de confirmation par email)
- Pas de CAPTCHA
- Mots de passe faibles acceptés

### 4.2 Connexion

```
1. L'utilisateur saisit username + password
2. Le frontend envoie POST /api/auth/login/
3. Le backend vérifie les credentials
4. Le backend journalise la tentative (via SQL brut — VULNÉRABLE)
5. Si succès : retourne les tokens JWT
6. Le frontend stocke les tokens dans localStorage
```

**Insuffisances** :
- Injection SQL dans la journalisation
- Pas de verrouillage de compte
- Pas de rate limiting
- Pas de 2FA

### 4.3 Accès aux ressources protégées

```
1. Le frontend inclut le token dans l'en-tête Authorization
2. Le backend valide la signature et l'expiration du token
3. Le backend identifie l'utilisateur à partir du token
4. Le backend vérifie les permissions (partiellement)
5. Retourne la ressource ou une erreur 403
```

**Insuffisances** :
- Token stocké dans localStorage (vulnérable au XSS)
- Pas de vérification que l'utilisateur n'est pas suspendu à chaque requête
- Contrôle d'accès incomplet sur certaines vues

---

## 5. Flux de données

### 5.1 Données sensibles manipulées

| Donnée | Sensibilité | Stockage | Protection actuelle |
|--------|-----------|----------|-------------------|
| Mots de passe | Critique | BDD (haché par Django) | ✅ Hachage PBKDF2 par défaut |
| Réponses de sécurité | Élevée | BDD (texte clair) | ❌ Non protégé |
| Informations personnelles | Élevée | BDD | ❌ Pas de chiffrement au repos |
| CV (fichiers PDF) | Élevée | Système de fichiers | ❌ Pas de contrôle d'accès |
| Tokens JWT | Critique | localStorage (client) | ❌ Vulnérable au XSS |
| Notes d'entreprise | Moyenne | BDD | ✅ Accès limité aux entreprises |

### 5.2 Flux de données critiques

```
Inscription → [données personnelles] → API → BDD
                                              │
Connexion → [credentials] → API → BDD        │
         ← [JWT tokens] ←                    │
                                              │
Candidature → [lettre + CV] → API → BDD + Filesystem
                                              │
Téléchargement CV ← [fichier PDF] ← API ← Filesystem
                                     ↑
                               (sans contrôle d'accès)
```

---

## 6. Points d'entrée de l'application

### 6.1 Endpoints publics (sans authentification)

| Endpoint | Méthode | Description | Risque |
|----------|---------|-------------|--------|
| `/api/auth/register/` | POST | Inscription | Création massive de comptes |
| `/api/auth/login/` | POST | Connexion | Injection SQL, force brute |
| `/api/jobs/` | GET | Liste des offres | Énumération |
| `/api/jobs/<id>/` | GET | Détail offre | Énumération |
| `/api/companies/` | GET | Liste entreprises | Énumération |
| `/api/companies/<id>/` | GET | Détail entreprise | Fuite d'informations |
| `/admin/` | GET | Admin Django | Cible de force brute |

### 6.2 Endpoints protégés (authentification requise)

| Endpoint | Méthode | Rôle requis | Vulnérabilité connue |
|----------|---------|------------|---------------------|
| `/api/auth/profile/` | GET/PUT | Tous | IDOR (VULN-001) |
| `/api/jobs/my/` | GET/POST | Entreprise | Pas de quota (VULN-016) |
| `/api/jobs/my/<id>/` | PUT/DELETE | Entreprise | Pas de vérification d'appartenance (VULN-002) |
| `/api/applications/my/` | GET/POST | Candidat | — |
| `/api/applications/received/` | GET | Entreprise | — |
| `/api/applications/received/<id>/` | PUT | Entreprise | Transitions non validées (VULN-021) |
| `/api/applications/<id>/cv/` | GET | Tous (auth) | Pas de contrôle d'accès (VULN-003) |
| `/api/auth/users/` | GET | Admin | — |
| `/api/auth/users/<id>/suspend/` | POST | Admin | — |

---

## 7. Zones nécessitant des contrôles supplémentaires

### 7.1 Priorité critique

1. **Endpoint de connexion** : Ajouter rate limiting, verrouillage de compte, corriger l'injection SQL.
2. **Contrôle d'accès aux objets** : Implémenter des vérifications d'appartenance sur toutes les vues de détail/modification.
3. **Gestion des fichiers** : Valider les uploads, contrôler les téléchargements.

### 7.2 Priorité élevée

4. **Configuration de sécurité** : Désactiver DEBUG, sécuriser SECRET_KEY, ajouter les en-têtes HTTP.
5. **Journalisation** : Implémenter une journalisation complète et structurée.
6. **Stockage des données sensibles** : Hacher les réponses de sécurité, chiffrer les données sensibles.

### 7.3 Priorité moyenne

7. **Tokens JWT** : Réduire les durées de vie, implémenter la révocation.
8. **Validation des entrées** : Renforcer la validation sur tous les endpoints.
9. **Gestion des erreurs** : Implémenter un gestionnaire d'exceptions global.
10. **Supply chain** : Auditer et sécuriser les dépendances.

---

## 8. Synthèse des écarts de sécurité

```
                    ÉTAT ACTUEL          ÉTAT CIBLE
                    ──────────           ──────────
Authentification    JWT basique    →     JWT + 2FA + rate limiting
Autorisation        Rôle simple    →     RBAC + object-level permissions
Chiffrement         HTTP           →     HTTPS + chiffrement au repos
Journalisation      Minimale       →     Complète + alertes
Validation          Partielle      →     Stricte + assainissement
Configuration       DEBUG=True     →     Sécurisée + en-têtes
Supply chain        Non auditée    →     Auditée + hachages
Gestion erreurs     Verbale        →     Contrôlée + structurée
```

Ce document sera mis à jour après l'implémentation des mesures correctives lors de la phase de remédiation.
