# StageConnect - Plateforme de Recrutement et de Stage

## Description

StageConnect est une application web de démonstration développée dans le cadre d'un projet académique sur la cybersécurité applicative. Elle permet aux candidats de rechercher des offres de stage et d'emploi publiées par des entreprises, et de soumettre leurs candidatures.

**AVERTISSEMENT : Cette application est un laboratoire de sécurité. Elle contient des vulnérabilités intentionnelles à des fins pédagogiques. Ne JAMAIS déployer en production ou exposer sur Internet.**

## Fonctionnalités

### Module Candidat
- Création de compte et authentification
- Gestion du profil (informations, compétences, CV)
- Recherche et filtrage d'offres (type, domaine, entreprise, localisation)
- Candidature aux offres avec lettre de motivation et CV
- Suivi des candidatures et de leur statut

### Module Entreprise
- Création de compte entreprise
- Gestion du profil entreprise
- Publication et gestion d'offres (stage, emploi, alternance)
- Consultation des candidatures reçues
- Gestion du statut des candidatures

### Module Administrateur
- Tableau de bord avec statistiques
- Gestion des utilisateurs (consultation, suspension)
- Consultation des entreprises, offres et candidatures

## Technologies

| Composant | Technologie |
|-----------|------------|
| Backend | Python 3, Django 5, Django REST Framework |
| Frontend | React 18, TypeScript, Tailwind CSS |
| Base de données | PostgreSQL 16 |
| Infrastructure | Docker, Docker Compose |
| Authentification | JWT (SimpleJWT) |

## Prérequis

- Docker et Docker Compose
- Git

## Installation et lancement

### 1. Cloner le projet

```bash
git clone <url-du-depot>
cd Projet_OWASAP
```

### 2. Copier le fichier d'environnement

```bash
cp .env.example .env
```

### 3. Lancer l'application

```bash
docker-compose up --build
```

### 4. Accéder à l'application

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:8000/api/
- **Admin Django** : http://localhost:8000/admin/

### Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|------|------------|-------------|
| Administrateur | admin | admin123 |
| Candidat 1 | candidat1 | password123 |
| Candidat 2 | candidat2 | password123 |
| Candidat 3 | candidat3 | password123 |
| Entreprise 1 | entreprise1 | password123 |
| Entreprise 2 | entreprise2 | password123 |

## API Endpoints

### Authentification
- `POST /api/auth/register/` - Inscription
- `POST /api/auth/login/` - Connexion
- `GET/PUT /api/auth/profile/` - Profil utilisateur
- `GET /api/auth/users/` - Liste des utilisateurs (admin)
- `GET /api/auth/stats/` - Statistiques (admin)

### Entreprises
- `GET /api/companies/` - Liste des entreprises
- `GET /api/companies/<id>/` - Détail d'une entreprise
- `GET/PUT /api/companies/profile/` - Profil entreprise

### Offres
- `GET /api/jobs/` - Liste des offres (publique)
- `GET /api/jobs/<id>/` - Détail d'une offre (publique)
- `GET/POST /api/jobs/company/` - Offres de l'entreprise connectée
- `GET/PUT/DELETE /api/jobs/company/<id>/` - Gestion d'une offre

### Candidatures
- `GET/POST /api/applications/candidat/` - Candidatures du candidat
- `GET /api/applications/candidat/<id>/` - Détail candidature
- `GET /api/applications/company/` - Candidatures reçues (entreprise)
- `GET/PUT /api/applications/company/<id>/` - Modifier statut
- `GET /api/applications/admin/` - Toutes les candidatures (admin)
- `GET /api/applications/<id>/cv/` - Télécharger un CV

## Laboratoire de sécurité OWASP

Cette application fait partie d'un laboratoire pédagogique sur les vulnérabilités OWASP Top 10. La documentation complète se trouve dans le dossier `/docs/security/`.

### Documentation disponible
- `OWASP_TOP_10_ANALYSIS.md` - Analyse des 10 catégories OWASP
- `VULNERABILITY_REGISTER.md` - Registre des vulnérabilités
- `REMEDIATION_GUIDE.md` - Guide de remédiation
- `SECURITY_ARCHITECTURE.md` - Architecture de sécurité
- `ZAP_TEST_PLAN.md` - Plan de test OWASP ZAP
- `ZERO_TRUST_STRATEGY.md` - Stratégie Zero Trust

## Structure du projet

```
StageConnect/
├── backend/             # API Django REST Framework
│   ├── config/          # Configuration Django
│   ├── accounts/        # Gestion des utilisateurs
│   ├── companies/       # Gestion des entreprises
│   ├── jobs/            # Gestion des offres
│   └── applications/    # Gestion des candidatures
├── frontend/            # Application React
│   └── src/
│       ├── components/  # Composants réutilisables
│       ├── pages/       # Pages de l'application
│       ├── services/    # Services API
│       ├── context/     # Contextes React
│       ├── hooks/       # Hooks personnalisés
│       └── types/       # Types TypeScript
├── docs/
│   └── security/        # Documentation de sécurité
├── docker-compose.yml
└── README.md
```

## Licence

Projet académique - Usage éducatif uniquement.
