# Stratégie Zero Trust — StageConnect

## Introduction

Ce document présente la stratégie Zero Trust pour l'application StageConnect. Il distingue l'état actuel du laboratoire, les insuffisances observées, l'architecture cible sécurisée, et les mesures à implémenter lors de la phase de remédiation.

Le modèle Zero Trust repose sur un principe fondamental : **"Never trust, always verify"** — ne jamais faire confiance, toujours vérifier. Contrairement à l'approche périmétrique traditionnelle qui fait confiance au réseau interne, le Zero Trust considère que chaque requête, chaque utilisateur et chaque appareil peut être compromis.

---

## 1. Principes Zero Trust appliqués à StageConnect

### 1.1 Les sept piliers du Zero Trust

| # | Pilier | Description | Application à StageConnect |
|---|--------|-------------|---------------------------|
| 1 | Vérification systématique des identités | Chaque requête doit prouver l'identité de l'émetteur | Authentification JWT sur chaque endpoint protégé |
| 2 | Accès au moindre privilège | N'accorder que les permissions strictement nécessaires | Rôles (candidat, entreprise, admin) avec permissions granulaires |
| 3 | Micro-segmentation | Isoler les ressources et limiter les mouvements latéraux | Séparation des apps Django, isolation des données par rôle |
| 4 | Vérification de chaque requête | Ne pas supposer qu'une requête est légitime parce que la session est valide | Vérification des permissions à chaque appel API |
| 5 | Surveillance continue | Journaliser et analyser toute activité | Logging structuré, détection d'anomalies |
| 6 | Chiffrement de bout en bout | Protéger les données en transit et au repos | HTTPS, chiffrement des données sensibles |
| 7 | Automatisation de la réponse | Réagir automatiquement aux menaces détectées | Verrouillage de compte, révocation de token |

---

## 2. État actuel du laboratoire

### 2.1 Analyse par pilier

#### Pilier 1 : Vérification des identités

**État actuel** :
- ✅ Authentification JWT implémentée
- ❌ Pas de validation de complexité des mots de passe
- ❌ Pas de vérification d'email
- ❌ Pas d'authentification multi-facteurs (2FA)
- ❌ Pas de vérification de l'état du compte (suspension) à chaque requête
- ❌ Tokens à longue durée de vie sans révocation

**Risque** : Un attaquant peut créer un compte avec un mot de passe faible, ou utiliser un token volé pendant 24 heures sans possibilité de révocation.

#### Pilier 2 : Moindre privilège

**État actuel** :
- ✅ Trois rôles définis (candidat, entreprise, admin)
- ❌ Pas de permissions au niveau des objets (IDOR)
- ❌ Un utilisateur entreprise peut accéder aux offres d'autres entreprises
- ❌ Tout utilisateur authentifié peut télécharger n'importe quel CV
- ❌ Les permissions sont principalement vérifiées côté frontend

**Risque** : Un utilisateur peut accéder à des ressources qui ne lui appartiennent pas en manipulant les identifiants dans les requêtes API.

#### Pilier 3 : Micro-segmentation

**État actuel** :
- ✅ Applications Django séparées (accounts, companies, jobs, applications)
- ✅ Conteneurs Docker isolés
- ❌ Base de données unique partagée sans isolation des schémas
- ❌ Pas de séparation réseau entre les services
- ❌ Tous les endpoints API sous le même domaine

**Risque** : La compromission d'un composant donne accès à l'ensemble des données.

#### Pilier 4 : Vérification de chaque requête

**État actuel** :
- ✅ Token JWT vérifié (signature + expiration) à chaque requête authentifiée
- ❌ Pas de vérification du rôle sur certains endpoints
- ❌ Pas de vérification d'appartenance des ressources
- ❌ Pas de vérification de l'IP source
- ❌ Pas de rate limiting

**Risque** : Des requêtes techniquement authentifiées mais logiquement non autorisées sont acceptées.

#### Pilier 5 : Surveillance continue

**État actuel** :
- ❌ Journalisation minimale (uniquement tentatives de connexion, via SQL vulnérable)
- ❌ Pas de journalisation des accès aux ressources sensibles
- ❌ Pas de détection d'anomalies
- ❌ Pas de système d'alerte
- ❌ Logs non structurés

**Risque** : Les attaques ne sont ni détectées ni investigables.

#### Pilier 6 : Chiffrement

**État actuel** :
- ✅ Mots de passe hachés (PBKDF2 par Django)
- ❌ Communication en HTTP (pas HTTPS)
- ❌ Réponses de sécurité en clair
- ❌ Cookies sans flag Secure
- ❌ Pas de chiffrement des données sensibles au repos

**Risque** : Interception des données en transit, exposition des données sensibles en cas de fuite de la base.

#### Pilier 7 : Automatisation de la réponse

**État actuel** :
- ❌ Pas de verrouillage automatique de compte
- ❌ Pas de révocation automatique de tokens
- ❌ Pas d'alertes automatisées
- ❌ Pas de réponse automatique aux incidents

**Risque** : Les attaques peuvent se poursuivre sans entrave jusqu'à détection manuelle.

### 2.2 Synthèse

```
Pilier                          Score actuel    Score cible
──────────────────────────────  ──────────────  ───────────
1. Vérification des identités   ██░░░░░░░░ 20%  ██████████ 100%
2. Moindre privilège            ██░░░░░░░░ 20%  ██████████ 100%
3. Micro-segmentation           ███░░░░░░░ 30%  ████████░░  80%
4. Vérification requêtes        ██░░░░░░░░ 20%  ██████████ 100%
5. Surveillance continue        █░░░░░░░░░ 10%  ████████░░  80%
6. Chiffrement                  ██░░░░░░░░ 20%  ██████████ 100%
7. Automatisation réponse       ░░░░░░░░░░  0%  ███████░░░  70%
```

---

## 3. Insuffisances observées

### 3.1 Insuffisances critiques

| # | Insuffisance | Pilier Zero Trust | Impact |
|---|-------------|-------------------|--------|
| 1 | Injection SQL dans la journalisation | P4, P5 | Compromission de la base de données |
| 2 | IDOR sur les profils, offres et CV | P2, P4 | Accès non autorisé aux données |
| 3 | Absence de rate limiting | P1, P7 | Attaques par force brute |
| 4 | SECRET_KEY codée en dur | P6 | Forgeage de sessions |
| 5 | DEBUG activé | P5 | Divulgation d'informations |

### 3.2 Insuffisances élevées

| # | Insuffisance | Pilier Zero Trust | Impact |
|---|-------------|-------------------|--------|
| 6 | Mots de passe faibles acceptés | P1 | Comptes facilement compromis |
| 7 | Absence de journalisation | P5 | Attaques non détectables |
| 8 | Données sensibles en clair | P6 | Exposition en cas de fuite |
| 9 | Tokens à longue durée | P1, P7 | Fenêtre d'exploitation prolongée |
| 10 | Absence d'en-têtes de sécurité | P6 | Vulnérabilités XSS, clickjacking |

### 3.3 Insuffisances moyennes

| # | Insuffisance | Pilier Zero Trust | Impact |
|---|-------------|-------------------|--------|
| 11 | CORS permissif | P4 | Requêtes cross-origin non contrôlées |
| 12 | Admin Django accessible | P2 | Surface d'attaque élargie |
| 13 | Transitions de statut non validées | P4 | Intégrité des données métier |
| 14 | Fichiers uploadés non validés | P4 | Fichiers malveillants |
| 15 | Supply chain non auditée | P6 | Dépendances vulnérables |

---

## 4. Architecture cible sécurisée

### 4.1 Architecture Zero Trust cible

```
┌──────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Navigateur)                           │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  • Token stocké en httpOnly cookie (plus localStorage)         │  │
│  │  • HTTPS obligatoire                                           │  │
│  │  • CSP restrictive                                             │  │
│  └────────────────────┬───────────────────────────────────────────┘  │
└───────────────────────┼──────────────────────────────────────────────┘
                        │ HTTPS (TLS 1.3)
                        ▼
┌───────────────────────────────────────────────────────────────────────┐
│                    REVERSE PROXY (Nginx)                              │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │  • Terminaison TLS                                               │ │
│  │  • En-têtes de sécurité (CSP, HSTS, X-Frame-Options)            │ │
│  │  • Rate limiting global                                          │ │
│  │  • WAF (ModSecurity / OWASP CRS)                                 │ │
│  └─────────────────────┬───────────────────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────────────────┘
                         │ HTTP interne
                         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    API GATEWAY / BACKEND                               │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │  COUCHE AUTHENTIFICATION                                          │ │
│  │  • JWT avec durée de vie courte (15 min)                          │ │
│  │  • Refresh token rotation                                         │ │
│  │  • Blacklist de tokens révoqués                                   │ │
│  │  • 2FA (TOTP)                                                     │ │
│  │  • Verrouillage après 5 échecs                                    │ │
│  │  • Rate limiting par IP et par utilisateur                        │ │
│  ├──────────────────────────────────────────────────────────────────┤ │
│  │  COUCHE AUTORISATION                                              │ │
│  │  • RBAC (Role-Based Access Control)                               │ │
│  │  • Object-level permissions                                       │ │
│  │  • Vérification d'appartenance systématique                       │ │
│  │  • Principe du moindre privilège                                  │ │
│  ├──────────────────────────────────────────────────────────────────┤ │
│  │  COUCHE VALIDATION                                                │ │
│  │  • Validation des entrées (sérialiseurs DRF)                      │ │
│  │  • Requêtes paramétrées (ORM uniquement)                          │ │
│  │  • Validation des fichiers uploadés                               │ │
│  │  • Assainissement des sorties                                     │ │
│  ├──────────────────────────────────────────────────────────────────┤ │
│  │  COUCHE JOURNALISATION                                            │ │
│  │  • Logging structuré (JSON)                                       │ │
│  │  • Événements d'authentification                                  │ │
│  │  • Accès aux ressources sensibles                                 │ │
│  │  • Actions administratives                                        │ │
│  │  • Alertes automatisées                                           │ │
│  └──────────────────────────────────────────────────────────────────┘ │
└───────────────────────┬────────────────────────────────────────────────┘
                        │ Connexion chiffrée (SSL)
                        ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    BASE DE DONNÉES                                     │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │  • Chiffrement au repos                                           │ │
│  │  • Credentials dans un gestionnaire de secrets                    │ │
│  │  • Sauvegardes chiffrées                                          │ │
│  │  • Accès réseau restreint (réseau Docker interne uniquement)      │ │
│  │  • Utilisateur BDD avec privilèges minimaux                       │ │
│  └──────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Comparaison état actuel vs état cible

| Composant | État actuel | État cible Zero Trust |
|-----------|------------|----------------------|
| Transport | HTTP | HTTPS (TLS 1.3) |
| Reverse proxy | Aucun | Nginx + WAF |
| Authentification | JWT basique, mots de passe faibles | JWT court + 2FA + rate limiting |
| Autorisation | Rôle simple, IDOR | RBAC + object-level permissions |
| Validation | Partielle | Stricte sur toutes les entrées |
| Journalisation | Minimale et vulnérable | Structurée + alertes |
| Secrets | Codés en dur | Gestionnaire de secrets |
| BDD | Accès root, pas de chiffrement | Privilèges minimaux, chiffrement |
| Fichiers | Pas de validation | Validation type + taille + scan |
| Erreurs | Debug exposé | Générique + log détaillé |

---

## 5. Mesures à implémenter — Phase de remédiation

### 5.1 Priorité 1 — Corrections critiques (Sprint 1)

#### M1 : Corriger l'injection SQL
- **Action** : Remplacer la requête SQL brute par l'ORM Django
- **Fichier** : `backend/accounts/views.py`
- **Pilier** : P4 (Vérification de chaque requête)

#### M2 : Corriger les IDOR
- **Action** : Implémenter des permissions au niveau des objets
- **Fichiers** : `accounts/views.py`, `jobs/views.py`, `applications/views.py`
- **Pilier** : P2 (Moindre privilège)

#### M3 : Sécuriser la configuration
- **Action** : `DEBUG=False`, `SECRET_KEY` en variable d'environnement, `ALLOWED_HOSTS` restrictif
- **Fichier** : `backend/config/settings.py`
- **Pilier** : P6 (Chiffrement)

#### M4 : Ajouter le rate limiting
- **Action** : Installer `django-ratelimit` ou configurer le throttling DRF
- **Fichiers** : `settings.py`, `accounts/views.py`
- **Pilier** : P1 (Vérification des identités), P7 (Automatisation)

### 5.2 Priorité 2 — Renforcement (Sprint 2)

#### M5 : Renforcer l'authentification
- **Actions** :
  - Activer `AUTH_PASSWORD_VALIDATORS`
  - Implémenter le verrouillage de compte (`django-axes`)
  - Réduire la durée de vie des tokens JWT (15 min / 1h)
  - Implémenter la rotation et la blacklist des tokens
- **Pilier** : P1

#### M6 : Protéger les données sensibles
- **Actions** :
  - Hacher les réponses de sécurité
  - Configurer les cookies Secure + HttpOnly
  - Ajouter les en-têtes de sécurité HTTP
- **Pilier** : P6

#### M7 : Implémenter la journalisation
- **Actions** :
  - Configurer le logging structuré (JSON)
  - Journaliser les événements d'authentification
  - Journaliser les accès aux ressources sensibles
  - Journaliser les actions administratives
- **Pilier** : P5

### 5.3 Priorité 3 — Durcissement (Sprint 3)

#### M8 : Valider les entrées et les fichiers
- **Actions** :
  - Implémenter la validation des transitions de statut
  - Valider le type et la taille des fichiers uploadés
  - Renforcer la validation des sérialiseurs
- **Pilier** : P4

#### M9 : Sécuriser la supply chain
- **Actions** :
  - Intégrer `pip audit` et `npm audit`
  - Épingler les versions exactes
  - Vérifier les hachages
- **Pilier** : P6

#### M10 : Ajouter un reverse proxy
- **Actions** :
  - Configurer Nginx comme reverse proxy
  - Activer HTTPS avec des certificats auto-signés (lab)
  - Configurer les en-têtes de sécurité au niveau Nginx
  - Ajouter un WAF basique (ModSecurity)
- **Pilier** : P3, P6

### 5.4 Priorité 4 — Excellence (Sprint 4)

#### M11 : Authentification multi-facteurs
- **Action** : Implémenter 2FA via TOTP (`django-otp`)
- **Pilier** : P1

#### M12 : Alertes et réponse automatique
- **Actions** :
  - Configurer des seuils d'alerte
  - Implémenter la suspension automatique en cas d'abus
  - Configurer des notifications
- **Pilier** : P7

#### M13 : Sécuriser la base de données
- **Actions** :
  - Créer un utilisateur PostgreSQL avec privilèges minimaux
  - Configurer la connexion SSL entre Django et PostgreSQL
  - Mettre en place des sauvegardes chiffrées
- **Pilier** : P3, P6

---

## 6. Contrôle d'accès Zero Trust — Matrice détaillée

### 6.1 Règles d'accès par endpoint

```
Endpoint                           Auth?  Rôle        Object-Level          Rate Limit
─────────────────────────────────  ─────  ──────────  ────────────────────  ──────────
POST /api/auth/register/           Non    —           —                     5/min
POST /api/auth/login/              Non    —           —                     5/min
GET  /api/auth/profile/            Oui    Tous        self uniquement       30/min
PUT  /api/auth/profile/            Oui    Tous        self uniquement       10/min
GET  /api/auth/users/              Oui    Admin       —                     30/min
POST /api/auth/users/:id/suspend/  Oui    Admin       —                     10/min
GET  /api/jobs/                    Non    —           —                     60/min
GET  /api/jobs/:id/                Non    —           —                     60/min
POST /api/jobs/my/                 Oui    Entreprise  company = self        10/min
PUT  /api/jobs/my/:id/             Oui    Entreprise  job.company = self    10/min
DELETE /api/jobs/my/:id/           Oui    Entreprise  job.company = self    10/min
POST /api/applications/my/         Oui    Candidat    —                     10/min
GET  /api/applications/my/         Oui    Candidat    candidat = self       30/min
GET  /api/applications/received/   Oui    Entreprise  job.company = self    30/min
PUT  /api/applications/received/:id/ Oui  Entreprise  job.company = self    10/min
GET  /api/applications/:id/cv/     Oui    Ent/Admin   candidature liée      10/min
GET  /api/auth/stats/              Oui    Admin       —                     30/min
```

### 6.2 Séparation des responsabilités

```
                    Candidat         Entreprise        Admin
                    ────────         ──────────        ─────
Ses données         CRUD             CRUD              Read
Données d'autrui   Read (offres)    Read (candidats)  Read All
Actions métier      Postuler         Gérer statuts     Suspendre
Actions système     —                —                 Stats, Gestion
```

---

## 7. Gestion des sessions — Architecture cible

### 7.1 Cycle de vie des tokens

```
Connexion réussie
    │
    ├── Access Token (15 min)
    │   └── Utilisé pour chaque requête API
    │       └── Expiré → Utiliser le Refresh Token
    │
    └── Refresh Token (1h)
        └── Utilisé pour obtenir un nouveau Access Token
            ├── Rotation : nouveau Refresh Token émis
            └── Ancien Refresh Token blacklisté
                └── Expiré → Reconnexion nécessaire
```

### 7.2 Révocation

- **Déconnexion** : Blacklister le Refresh Token actuel
- **Suspension** : Blacklister tous les tokens de l'utilisateur
- **Changement de mot de passe** : Blacklister tous les tokens existants
- **Détection d'abus** : Révocation automatique

---

## 8. Journalisation — Architecture cible

### 8.1 Événements à journaliser

| Catégorie | Événements | Niveau |
|-----------|-----------|--------|
| Authentification | Connexion réussie/échouée, déconnexion, création de compte | INFO/WARNING |
| Autorisation | Accès refusé, tentative d'accès à une ressource non autorisée | WARNING |
| Données sensibles | Consultation de profil, téléchargement de CV | INFO |
| Administration | Suspension de compte, modification de rôle | INFO |
| Erreurs | Exceptions non gérées, erreurs de validation | ERROR |
| Sécurité | Tentatives d'injection, accès suspects | CRITICAL |

### 8.2 Format de log structuré

```json
{
  "timestamp": "2026-11-20T14:30:00.000Z",
  "level": "WARNING",
  "event": "AUTH_FAILED",
  "user_id": null,
  "username": "admin",
  "ip": "127.0.0.1",
  "user_agent": "Mozilla/5.0...",
  "path": "/api/auth/login/",
  "method": "POST",
  "status_code": 401,
  "details": "Invalid credentials",
  "attempt_count": 3
}
```

---

## 9. Conclusion

L'application StageConnect dans son état actuel de laboratoire présente des insuffisances significatives par rapport aux principes Zero Trust. Ces insuffisances sont intentionnelles et constituent le matériel pédagogique du projet.

La feuille de route de remédiation en 4 sprints permet de progresser méthodiquement vers une architecture Zero Trust, en commençant par les corrections critiques (injection SQL, IDOR, configuration) et en terminant par les mesures avancées (2FA, alertes automatisées, WAF).

L'objectif final n'est pas d'atteindre un score parfait sur chaque pilier — certaines mesures (ex : WAF, chiffrement au repos) sont disproportionnées pour un MVP de laboratoire — mais de démontrer la compréhension et l'applicabilité des principes Zero Trust dans le contexte d'une application web de recrutement.
