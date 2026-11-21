# Analyse OWASP Top 10 — StageConnect

## Introduction

Ce document présente l'analyse des dix catégories OWASP Top 10 (édition 2025) dans le contexte de l'application StageConnect, une plateforme de recrutement et de demande de stage développée à des fins pédagogiques.

L'objectif est d'identifier, pour chaque catégorie, les fonctionnalités concernées, les risques associés, la manière dont chaque vulnérabilité sera étudiée, et les recommandations de correction.

> **⚠️ AVERTISSEMENT** : Les vulnérabilités décrites sont intentionnelles et limitées à un environnement de laboratoire local. Cette application ne doit jamais être exposée sur Internet.

---

## A01 – Broken Access Control (Contrôle d'accès défaillant)

### Principe
Le contrôle d'accès impose que les utilisateurs ne puissent pas agir en dehors des permissions qui leur sont accordées. Les défaillances conduisent à la divulgation, la modification ou la destruction non autorisée de données.

### Pertinence pour StageConnect
**Élevée.** L'application gère trois rôles (candidat, entreprise, administrateur) et des ressources privées (profils, candidatures, CV). Les contrôles d'accès sont au cœur de la sécurité de l'application.

### Fonctionnalités concernées
- Consultation de profils utilisateurs (IDOR sur `/api/auth/profile/`)
- Gestion des offres d'emploi (modification/suppression inter-entreprises)
- Téléchargement de CV (accès sans vérification de permission)
- Endpoints administratifs (accessible sans vérification de rôle côté client)

### Risque
Un utilisateur authentifié peut accéder aux données d'un autre utilisateur en manipulant les identifiants dans les requêtes (IDOR), ou accéder à des fonctionnalités réservées à un rôle supérieur.

### Étude dans le laboratoire
1. **IDOR sur le profil** : L'endpoint `/api/auth/profile/?user_id=X` permet à un candidat de consulter le profil complet d'un autre utilisateur en spécifiant son ID.
2. **Modification d'offres inter-entreprises** : L'endpoint `/api/jobs/my/<id>/` ne vérifie pas que l'offre appartient à l'entreprise authentifiée.
3. **Téléchargement de CV non autorisé** : L'endpoint de téléchargement de CV ne vérifie pas que l'utilisateur a le droit d'accéder au fichier.

### Recommandations de correction
- Implémenter des vérifications d'appartenance (object-level permissions) sur chaque vue.
- Utiliser les permissions DRF (`IsOwnerOrReadOnly`, permissions personnalisées).
- Refuser par défaut et accorder explicitement.
- Ne jamais se fier aux paramètres de requête pour identifier l'utilisateur courant ; utiliser `request.user`.
- Ajouter des tests automatisés vérifiant l'isolation des données entre utilisateurs.

---

## A02 – Security Misconfiguration (Mauvaise configuration de sécurité)

### Principe
Les mauvaises configurations de sécurité résultent de paramètres par défaut non sécurisés, de configurations incomplètes, de stockages ouverts, d'en-têtes HTTP mal configurés, ou de messages d'erreur verbeux contenant des informations sensibles.

### Pertinence pour StageConnect
**Élevée.** La configuration Django du laboratoire présente intentionnellement plusieurs défauts courants.

### Fonctionnalités concernées
- Configuration globale de Django (`settings.py`)
- En-têtes HTTP de réponse
- Interface d'administration Django
- Messages d'erreur et pages de debug

### Risque
Exposition d'informations techniques (stack traces, structure du projet), accès non restreint à l'interface d'administration, absence d'en-têtes de sécurité HTTP.

### Étude dans le laboratoire
1. **DEBUG = True** : Les pages d'erreur affichent des informations détaillées sur le code et la configuration.
2. **SECRET_KEY codée en dur** : La clé secrète Django est visible dans le code source.
3. **ALLOWED_HOSTS = ['*']** : Aucune restriction sur les hôtes acceptés.
4. **Absence d'en-têtes de sécurité** : Pas de `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, `Content-Security-Policy`.
5. **Admin Django accessible** : L'interface `/admin/` est accessible sans restriction supplémentaire.
6. **CORS permissif** : `CORS_ALLOW_ALL_ORIGINS = True`.

### Recommandations de correction
- Passer `DEBUG = False` en production.
- Stocker `SECRET_KEY` dans une variable d'environnement non versionnée.
- Restreindre `ALLOWED_HOSTS` aux domaines autorisés.
- Ajouter les en-têtes de sécurité via `SecurityMiddleware` et middleware dédié.
- Protéger l'accès à `/admin/` (IP filtering, 2FA).
- Configurer CORS de manière restrictive.

---

## A03 – Software Supply Chain Failures (Défaillances de la chaîne d'approvisionnement logicielle)

### Principe
Cette catégorie couvre les risques liés aux dépendances tierces : bibliothèques vulnérables, absence de vérification d'intégrité, processus CI/CD non sécurisés.

### Pertinence pour StageConnect
**Moyenne.** Dans un projet réel, le risque est significatif. Dans notre laboratoire, nous pouvons l'illustrer de manière limitée.

### Fonctionnalités concernées
- Fichier `requirements.txt` (backend Python)
- Fichier `package.json` (frontend Node.js)
- Images Docker utilisées

### Risque
L'utilisation de dépendances avec des vulnérabilités connues peut introduire des failles exploitables. L'absence de fichiers de verrouillage (lock files) rend les builds non reproductibles.

### Étude dans le laboratoire
1. **Absence de fichier `requirements.txt` avec hachages** : Les dépendances Python ne sont pas vérifiées par leur intégrité.
2. **Absence d'audit des dépendances** : Pas de processus `pip audit` ou `npm audit` intégré.
3. **Images Docker sans tag de version spécifique** : Risque de changement inattendu de base image.

### Limites
Cette catégorie est principalement observable via des outils d'analyse (SCA — Software Composition Analysis) et non via un scan OWASP ZAP. Elle sera documentée et analysée manuellement.

### Recommandations de correction
- Utiliser des fichiers de verrouillage (`pip freeze`, `package-lock.json`).
- Intégrer `pip audit` et `npm audit` dans le processus de build.
- Épingler les versions exactes des dépendances.
- Vérifier les hachages des paquets.
- Utiliser des images Docker avec des tags de version spécifiques.
- Mettre en place un processus de mise à jour régulière des dépendances.

---

## A04 – Cryptographic Failures (Défaillances cryptographiques)

### Principe
Les défaillances cryptographiques concernent l'absence ou la mauvaise utilisation de la cryptographie pour protéger les données sensibles (en transit et au repos).

### Pertinence pour StageConnect
**Élevée.** L'application manipule des données sensibles fictives (mots de passe, informations personnelles, CV).

### Fonctionnalités concernées
- Stockage des réponses de sécurité pour la récupération de mot de passe
- Transmission des données (HTTP vs HTTPS)
- Tokens JWT
- Cookies de session

### Risque
Exposition de données sensibles en clair, interception de communications non chiffrées, vol de tokens d'authentification.

### Étude dans le laboratoire
1. **Réponse de sécurité en clair** : Le champ `security_answer` du modèle utilisateur est stocké en texte clair dans la base de données (devrait être haché).
2. **Communication HTTP** : L'application fonctionne sans HTTPS en développement.
3. **Cookies non sécurisés** : `SESSION_COOKIE_SECURE = False`, `CSRF_COOKIE_SECURE = False`.
4. **JWT sans rotation** : Les tokens d'accès ont une durée de vie longue (24h) sans mécanisme de révocation.

### Recommandations de correction
- Hacher les réponses de sécurité avec `make_password()` / `check_password()`.
- Activer HTTPS en production avec des certificats valides.
- Configurer `SECURE_SSL_REDIRECT = True`, `SESSION_COOKIE_SECURE = True`.
- Réduire la durée de vie des tokens JWT (15 min pour l'accès, 1h pour le refresh).
- Implémenter une liste noire de tokens révoqués.

---

## A05 – Injection

### Principe
Les injections (SQL, NoSQL, OS, LDAP) surviennent lorsque des données non fiables sont envoyées à un interpréteur sans validation ni échappement approprié.

### Pertinence pour StageConnect
**Élevée.** L'injection SQL est l'une des vulnérabilités les plus critiques et les plus démonstratives.

### Fonctionnalités concernées
- Journalisation des tentatives de connexion (SQL brut)
- Recherche d'offres (potentiel XSS via les champs de recherche)

### Risque
Extraction non autorisée de données de la base, modification ou suppression de données, contournement de l'authentification.

### Étude dans le laboratoire
1. **Injection SQL dans la connexion** : La vue `LoginView` utilise une requête SQL brute avec concaténation de chaînes pour enregistrer les tentatives de connexion :
   ```python
   cursor.execute(f"INSERT INTO accounts_loginlog (username, ip, timestamp) VALUES ('{username}', '{ip}', NOW())")
   ```
   Un attaquant peut injecter du SQL via le champ `username`.

2. **Absence de validation des entrées** : Les champs de texte libre (description, lettre de motivation) ne sont pas assainis.

### Recommandations de correction
- Utiliser exclusivement l'ORM Django pour les requêtes base de données.
- Si SQL brut est nécessaire, utiliser des requêtes paramétrées :
  ```python
  cursor.execute("INSERT INTO accounts_loginlog (username, ip, timestamp) VALUES (%s, %s, NOW())", [username, ip])
  ```
- Valider et assainir toutes les entrées utilisateur.
- Utiliser les sérialiseurs DRF pour la validation des données entrantes.

---

## A06 – Insecure Design (Conception non sécurisée)

### Principe
La conception non sécurisée représente les défauts dans la logique métier et l'architecture de l'application, distincts des défauts d'implémentation. Même un code parfaitement implémenté peut être vulnérable si la conception est défaillante.

### Pertinence pour StageConnect
**Moyenne à élevée.** Plusieurs aspects de la logique métier manquent de contrôles.

### Fonctionnalités concernées
- Publication d'offres (absence de limites)
- Soumission de candidatures (absence de limitations)
- Récupération de mot de passe (question de sécurité faible)
- Gestion des statuts de candidature

### Risque
Abus des fonctionnalités légitimes, contournement des règles métier, déni de service applicatif.

### Étude dans le laboratoire
1. **Absence de limite de publication** : Une entreprise peut créer un nombre illimité d'offres (pas de rate limiting ni de quota).
2. **Candidatures multiples** : Bien que contraint par `unique_together`, il n'y a pas de limite au nombre total de candidatures par candidat.
3. **Question de sécurité prédictible** : Le mécanisme de récupération par question de sécurité est intrinsèquement faible.
4. **Transitions de statut non contrôlées** : Un statut de candidature peut passer directement de "en_attente" à "accepté" sans étapes intermédiaires obligatoires.

### Recommandations de correction
- Implémenter des quotas et des limites (rate limiting, nombre maximum d'offres).
- Définir un automate de transitions de statuts valides.
- Remplacer les questions de sécurité par des mécanismes plus robustes (email, 2FA).
- Modéliser les menaces (threat modeling) dès la phase de conception.

---

## A07 – Authentication Failures (Défaillances d'authentification)

### Principe
Les défaillances d'authentification permettent à un attaquant d'usurper l'identité d'un autre utilisateur, temporairement ou définitivement.

### Pertinence pour StageConnect
**Élevée.** L'authentification est la première ligne de défense et protège les données de tous les utilisateurs.

### Fonctionnalités concernées
- Création de compte
- Connexion
- Gestion des tokens JWT
- Récupération de mot de passe

### Risque
Accès non autorisé aux comptes, usurpation d'identité, compromission des données.

### Étude dans le laboratoire
1. **Absence d'exigences de complexité** : Les mots de passe faibles (ex: `password123`) sont acceptés.
2. **Pas de verrouillage de compte** : Aucune limitation du nombre de tentatives de connexion échouées.
3. **Pas de limitation de débit (rate limiting)** : L'endpoint de connexion peut être sollicité sans restriction.
4. **Tokens à longue durée** : Les tokens d'accès JWT sont valides 24 heures.
5. **Pas de 2FA** : Aucun second facteur d'authentification n'est proposé.

### Recommandations de correction
- Imposer des règles de complexité des mots de passe (longueur minimale, caractères spéciaux).
- Implémenter un verrouillage temporaire après N tentatives échouées.
- Ajouter un rate limiting sur les endpoints d'authentification (`django-ratelimit`).
- Réduire la durée de vie des tokens JWT.
- Proposer l'authentification à deux facteurs (TOTP, email).
- Utiliser les validateurs de mot de passe Django.

---

## A08 – Software or Data Integrity Failures (Défaillances d'intégrité des logiciels ou des données)

### Principe
Les défaillances d'intégrité surviennent lorsqu'une application ne vérifie pas l'intégrité des données, des mises à jour logicielles, ou des pipelines CI/CD.

### Pertinence pour StageConnect
**Moyenne.** Dans le contexte de notre MVP, cette catégorie est principalement observable au niveau des transitions de données.

### Fonctionnalités concernées
- Mise à jour du statut des candidatures
- Téléversement de fichiers (CV)
- Sérialisation/désérialisation des données

### Risque
Modification non autorisée de données métier, exécution de fichiers malveillants, contournement de la logique de validation.

### Étude dans le laboratoire
1. **Absence de validation des transitions de statut** : Le statut d'une candidature peut être modifié arbitrairement sans vérification de la transition (ex : passer de "refusé" à "accepté").
2. **Absence de validation des fichiers uploadés** : Les CV uploadés ne sont pas vérifiés (type MIME, contenu réel, taille).
3. **Absence de signature des données** : Les données échangées entre frontend et backend ne sont pas signées.

### Recommandations de correction
- Implémenter un automate de transitions de statut avec des règles métier.
- Valider le type et le contenu des fichiers uploadés.
- Limiter la taille des fichiers uploadés.
- Scanner les fichiers uploadés contre les malwares (dans un contexte réel).

---

## A09 – Security Logging and Alerting Failures (Défaillances de journalisation et d'alerte)

### Principe
L'absence ou l'insuffisance de journalisation, de détection et de réponse aux incidents rend les attaques invisibles et empêche l'investigation post-incident.

### Pertinence pour StageConnect
**Élevée.** Sans journalisation adéquate, les autres vulnérabilités deviennent impossibles à détecter et à analyser.

### Fonctionnalités concernées
- Tentatives de connexion (réussies et échouées)
- Modifications de données sensibles
- Accès aux ressources protégées
- Actions administratives
- Téléchargement de CV

### Risque
Impossibilité de détecter les attaques en cours, de faire une analyse forensique post-incident, ou de prouver la conformité.

### Étude dans le laboratoire
1. **Journalisation minimale** : Seules les tentatives de connexion sont journalisées (et de manière vulnérable — cf. A05).
2. **Absence de journalisation des actions critiques** : Les modifications de statut de candidature, les téléchargements de CV, les modifications de profil ne sont pas journalisés.
3. **Pas de mécanisme d'alerte** : Aucune alerte en cas d'activité suspecte (tentatives de connexion multiples, accès inhabituels).
4. **Logs non structurés** : Pas de format standardisé pour les journaux.

### Recommandations de correction
- Implémenter une journalisation structurée (format JSON) avec le module `logging` de Python.
- Journaliser tous les événements d'authentification (connexion, déconnexion, échecs).
- Journaliser les accès aux ressources sensibles (CV, données personnelles).
- Journaliser les actions administratives (suspension, modification de rôle).
- Mettre en place des alertes sur les seuils d'activité suspecte.
- Centraliser les logs (ELK, Graylog dans un contexte réel).
- Ne jamais journaliser de données sensibles (mots de passe, tokens).

---

## A10 – Mishandling of Exceptional Conditions (Gestion inadéquate des conditions exceptionnelles)

### Principe
La mauvaise gestion des exceptions peut exposer des informations sensibles, provoquer des comportements imprévus, ou rendre l'application instable.

### Pertinence pour StageConnect
**Moyenne.** Dans le contexte Django, le framework gère par défaut de nombreuses exceptions, mais la configuration de debug expose des informations.

### Fonctionnalités concernées
- Gestion des erreurs API
- Pages d'erreur (404, 500)
- Validation des formulaires
- Gestion des fichiers uploadés

### Risque
Divulgation d'informations techniques (stack traces, chemins de fichiers, versions), comportements imprévus en cas d'erreur, déni de service.

### Étude dans le laboratoire
1. **Stack traces exposées** : Avec `DEBUG = True`, les erreurs 500 affichent le code source, les variables locales et la configuration Django.
2. **Absence de gestion d'erreurs cohérente** : Les erreurs API ne suivent pas un format standardisé.
3. **Exceptions non capturées** : Certaines vues ne gèrent pas les cas d'erreur (fichier introuvable, objet inexistant).
4. **Erreurs de validation verboses** : Les messages d'erreur de validation peuvent révéler la structure de la base de données.

### Limites
Avec `DEBUG = True`, Django fournit naturellement des informations détaillées. L'étude portera principalement sur la différence de comportement entre le mode debug et le mode production, et sur la gestion explicite des erreurs dans les vues API.

### Recommandations de correction
- Passer `DEBUG = False` en production.
- Implémenter un gestionnaire d'exceptions global pour l'API (`EXCEPTION_HANDLER` dans DRF settings).
- Retourner des messages d'erreur génériques à l'utilisateur final.
- Journaliser les détails techniques côté serveur.
- Gérer explicitement les cas d'erreur dans chaque vue.
- Tester les cas limites (fichiers corrompus, données manquantes, dépassement de limites).

---

## Matrice de synthèse

| Catégorie | Pertinence | Démonstrable via ZAP | Composant principal |
|-----------|-----------|---------------------|-------------------|
| A01 – Broken Access Control | Élevée | Partiellement | accounts, jobs, applications |
| A02 – Security Misconfiguration | Élevée | Oui | config/settings.py |
| A03 – Supply Chain Failures | Moyenne | Non | requirements.txt, package.json |
| A04 – Cryptographic Failures | Élevée | Partiellement | accounts, config |
| A05 – Injection | Élevée | Oui | accounts (LoginView) |
| A06 – Insecure Design | Moyenne | Non | jobs, applications |
| A07 – Authentication Failures | Élevée | Partiellement | accounts |
| A08 – Integrity Failures | Moyenne | Non | applications |
| A09 – Logging Failures | Élevée | Non | Transversal |
| A10 – Exceptional Conditions | Moyenne | Partiellement | config, vues API |
