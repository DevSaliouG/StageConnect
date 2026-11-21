# Guide de Remédiation — StageConnect

## Introduction

Ce guide détaille les mesures correctives pour chaque vulnérabilité documentée dans le registre. Pour chaque vulnérabilité, nous décrivons le problème, expliquons le risque, identifions le composant concerné, présentons la correction recommandée avec un exemple de code sécurisé, et définissons un test de validation.

> **Convention** : Les identifiants (VULN-XXX) font référence au [Registre des Vulnérabilités](VULNERABILITY_REGISTER.md).

---

## VULN-001 — IDOR sur le profil utilisateur

### Problème
L'endpoint `/api/auth/profile/` accepte un paramètre `user_id` en query string, permettant à un utilisateur authentifié de consulter le profil complet d'un autre utilisateur.

### Pourquoi c'est un risque
Un attaquant peut énumérer les profils de tous les utilisateurs en incrémentant l'identifiant, accédant ainsi aux informations personnelles, compétences, et données de contact.

### Fichier concerné
`backend/accounts/views.py` — classe `ProfileView`

### Correction
Supprimer la logique de chargement par `user_id` et utiliser exclusivement `request.user`.

```python
# AVANT (vulnérable)
class ProfileView(generics.RetrieveUpdateAPIView):
    def get_object(self):
        user_id = self.request.GET.get('user_id')
        if user_id:
            return User.objects.get(id=user_id)
        return self.request.user

# APRÈS (sécurisé)
class ProfileView(generics.RetrieveUpdateAPIView):
    def get_object(self):
        return self.request.user
```

### Test de validation
1. Authentifier l'utilisateur `candidat1`.
2. Envoyer `GET /api/auth/profile/?user_id=2`.
3. Vérifier que la réponse retourne le profil de `candidat1` (et non de l'utilisateur avec l'ID 2).

---

## VULN-002 — Modification d'offres inter-entreprises

### Problème
L'endpoint `/api/jobs/my/<id>/` ne vérifie pas que l'offre appartient à l'entreprise authentifiée. Une entreprise peut modifier ou supprimer les offres d'une autre.

### Pourquoi c'est un risque
Une entreprise malveillante peut corrompre ou supprimer les offres de ses concurrents.

### Fichier concerné
`backend/jobs/views.py` — classe `CompanyJobDetailView`

### Correction
Filtrer le queryset pour n'inclure que les offres de l'entreprise courante.

```python
# AVANT (vulnérable)
class CompanyJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]

# APRÈS (sécurisé)
class CompanyJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(company__user=self.request.user)
```

### Test de validation
1. Authentifier `entreprise1`.
2. Récupérer l'ID d'une offre créée par `entreprise2`.
3. Envoyer `PUT /api/jobs/my/<id>/` avec des données modifiées.
4. Vérifier que la réponse est `404 Not Found`.

---

## VULN-003 — Téléchargement de CV non autorisé

### Problème
L'endpoint de téléchargement de CV ne vérifie pas que l'utilisateur a le droit d'accéder au fichier.

### Pourquoi c'est un risque
N'importe quel utilisateur authentifié peut télécharger le CV de n'importe quel candidat, violant la confidentialité des documents personnels.

### Fichier concerné
`backend/applications/views.py` — `DownloadCVView`

### Correction
Vérifier que l'utilisateur est soit le candidat propriétaire du CV, soit une entreprise ayant reçu une candidature de ce candidat, soit un administrateur.

```python
# APRÈS (sécurisé)
class DownloadCVView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        application = get_object_or_404(Application, pk=pk)

        user = request.user
        is_owner = application.candidat == user
        is_company = application.job.company.user == user
        is_admin = user.role == 'admin'

        if not (is_owner or is_company or is_admin):
            return Response(
                {"detail": "Accès non autorisé."},
                status=status.HTTP_403_FORBIDDEN
            )

        if not application.cv:
            return Response(
                {"detail": "Aucun CV associé."},
                status=status.HTTP_404_NOT_FOUND
            )

        return FileResponse(application.cv.open(), as_attachment=True)
```

### Test de validation
1. Authentifier `candidat2`.
2. Tenter de télécharger le CV d'une candidature de `candidat1`.
3. Vérifier que la réponse est `403 Forbidden`.

---

## VULN-004 / VULN-026 — DEBUG activé en production

### Problème
`DEBUG = True` dans `settings.py` expose des stack traces détaillées, les chemins de fichiers, les variables d'environnement et la configuration Django lors des erreurs.

### Pourquoi c'est un risque
Un attaquant peut collecter des informations précieuses sur la structure de l'application, les technologies utilisées, les chemins de fichiers, et potentiellement des secrets.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# AVANT (vulnérable)
DEBUG = True

# APRÈS (sécurisé)
import os
DEBUG = os.environ.get('DEBUG', 'False').lower() == 'true'
```

Créer également des pages d'erreur personnalisées (404.html, 500.html) qui ne divulguent aucune information technique.

### Test de validation
1. Passer `DEBUG=False` dans les variables d'environnement.
2. Accéder à une URL inexistante.
3. Vérifier que la page affichée ne contient aucune information technique.
4. Provoquer une erreur 500 et vérifier l'absence de stack trace.

---

## VULN-005 — SECRET_KEY codée en dur

### Problème
La clé secrète Django est écrite directement dans le code source, accessible à quiconque a accès au dépôt.

### Pourquoi c'est un risque
La `SECRET_KEY` est utilisée pour signer les sessions, les tokens CSRF et les messages. Sa compromission permet de forger des sessions et de contourner les protections CSRF.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# AVANT (vulnérable)
SECRET_KEY = 'insecure-lab-secret-key-do-not-use-in-production'

# APRÈS (sécurisé)
import os
SECRET_KEY = os.environ.get('SECRET_KEY')
if not SECRET_KEY:
    raise ValueError("La variable d'environnement SECRET_KEY doit être définie.")
```

Générer une clé robuste :
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### Test de validation
1. Retirer `SECRET_KEY` du code source.
2. Lancer l'application sans la variable d'environnement.
3. Vérifier qu'elle refuse de démarrer avec un message d'erreur explicite.
4. Vérifier que la clé n'apparaît dans aucun fichier versionné (`grep -r SECRET_KEY`).

---

## VULN-006 — ALLOWED_HOSTS permissif

### Problème
`ALLOWED_HOSTS = ['*']` accepte les requêtes avec n'importe quel en-tête `Host`.

### Pourquoi c'est un risque
Facilite les attaques par empoisonnement d'en-tête Host (Host Header Injection), pouvant mener à des redirections malveillantes.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# APRÈS (sécurisé)
ALLOWED_HOSTS = os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')
```

### Test de validation
1. Restreindre `ALLOWED_HOSTS` à `['localhost']`.
2. Envoyer une requête avec `Host: malicious.com`.
3. Vérifier que la réponse est `400 Bad Request`.

---

## VULN-007 — Absence d'en-têtes de sécurité HTTP

### Problème
Les réponses HTTP ne contiennent pas les en-têtes de sécurité standards.

### Pourquoi c'est un risque
Vulnérabilité au clickjacking (`X-Frame-Options`), au MIME sniffing (`X-Content-Type-Options`), et aux attaques XSS (`Content-Security-Policy`).

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# Ajouter dans settings.py
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'

# Ajouter un middleware CSP ou utiliser django-csp
CSP_DEFAULT_SRC = ("'self'",)
CSP_SCRIPT_SRC = ("'self'",)
CSP_STYLE_SRC = ("'self'", "'unsafe-inline'")
```

### Test de validation
1. Envoyer une requête GET à n'importe quel endpoint.
2. Vérifier la présence de `X-Content-Type-Options: nosniff`.
3. Vérifier la présence de `X-Frame-Options: DENY`.
4. Scanner avec OWASP ZAP et vérifier l'absence d'alertes sur les en-têtes manquants.

---

## VULN-008 — CORS permissif

### Problème
`CORS_ALLOW_ALL_ORIGINS = True` autorise les requêtes cross-origin de toute provenance.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# AVANT (vulnérable)
CORS_ALLOW_ALL_ORIGINS = True

# APRÈS (sécurisé)
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
]
```

### Test de validation
1. Envoyer une requête avec `Origin: http://evil.com`.
2. Vérifier que l'en-tête `Access-Control-Allow-Origin` n'inclut pas `http://evil.com`.

---

## VULN-009 — Admin Django accessible

### Problème
L'interface `/admin/` est accessible sans restriction d'accès réseau ou de second facteur.

### Fichier concerné
`backend/config/urls.py`

### Correction
Restreindre l'accès par middleware ou en rendant le chemin non prédictible :
```python
# Changer le chemin par défaut
path('gestion-interne-8f3a/', admin.site.urls),
```
En production, restreindre par IP ou ajouter une authentification 2FA (`django-otp`).

### Test de validation
1. Accéder à `/admin/` → vérifier `404 Not Found`.
2. Accéder au nouveau chemin → vérifier que l'accès nécessite l'authentification.

---

## VULN-010 / VULN-011 — Supply chain

### Problème
Les dépendances ne sont pas vérifiées par intégrité et aucun audit automatisé n'est en place.

### Fichiers concernés
`backend/requirements.txt`, `frontend/package.json`

### Correction
```bash
# Backend
pip install pip-audit
pip-audit -r requirements.txt

# Générer requirements avec hachages
pip-compile --generate-hashes requirements.in -o requirements.txt

# Frontend
npm audit
npm audit fix
```

### Test de validation
1. Exécuter `pip audit` et `npm audit`.
2. Vérifier l'absence de vulnérabilités critiques ou élevées.
3. Vérifier la présence de fichiers de verrouillage (`package-lock.json`).

---

## VULN-012 — Réponse de sécurité en clair

### Problème
Le champ `security_answer` du modèle `User` stocke la réponse en texte clair.

### Pourquoi c'est un risque
En cas de fuite de la base de données, les réponses de sécurité sont immédiatement lisibles.

### Fichier concerné
`backend/accounts/models.py`

### Correction
```python
from django.contrib.auth.hashers import make_password, check_password

class User(AbstractUser):
    security_answer_hash = models.CharField(max_length=255, blank=True)

    def set_security_answer(self, answer):
        self.security_answer_hash = make_password(answer.lower().strip())

    def check_security_answer(self, answer):
        return check_password(answer.lower().strip(), self.security_answer_hash)
```

### Test de validation
1. Définir une réponse de sécurité pour un utilisateur.
2. Vérifier en base que le champ contient un hachage (préfixé `pbkdf2_sha256$`), pas le texte original.
3. Vérifier que `check_security_answer()` fonctionne correctement.

---

## VULN-013 — Cookies non sécurisés

### Problème
`SESSION_COOKIE_SECURE = False` et `CSRF_COOKIE_SECURE = False`.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
SESSION_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_HTTPONLY = True
```

### Test de validation
1. Inspecter les cookies dans les outils de développement du navigateur.
2. Vérifier que les flags `Secure` et `HttpOnly` sont présents.

---

## VULN-014 — Tokens JWT à longue durée

### Problème
Les tokens d'accès JWT sont valides 24 heures et les tokens de refresh 7 jours, sans mécanisme de révocation.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(hours=1),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
}

# Ajouter 'rest_framework_simplejwt.token_blacklist' dans INSTALLED_APPS
```

### Test de validation
1. Obtenir un token d'accès.
2. Attendre 16 minutes.
3. Vérifier que le token est rejeté avec `401 Unauthorized`.

---

## VULN-015 — Injection SQL

### Problème
La vue `LoginView` construit une requête SQL par concaténation de chaînes pour journaliser les connexions.

### Pourquoi c'est un risque
Un attaquant peut injecter du SQL arbitraire via le champ `username`, permettant l'extraction, la modification ou la suppression de données.

### Fichier concerné
`backend/accounts/views.py` — `LoginView`

### Correction
```python
# AVANT (vulnérable)
cursor.execute(
    f"INSERT INTO accounts_loginlog (username, ip, timestamp) "
    f"VALUES ('{username}', '{ip}', NOW())"
)

# APRÈS (sécurisé) — Option 1 : Requête paramétrée
cursor.execute(
    "INSERT INTO accounts_loginlog (username, ip, timestamp) "
    "VALUES (%s, %s, NOW())",
    [username, ip]
)

# APRÈS (sécurisé) — Option 2 : Utiliser l'ORM (recommandé)
LoginLog.objects.create(username=username, ip=ip, success=success)
```

### Test de validation
1. Tenter de se connecter avec le username : `' OR '1'='1' --`.
2. Vérifier que la requête échoue proprement sans exécution SQL.
3. Vérifier qu'aucune donnée n'a été compromise.

---

## VULN-016 — Absence de limites de publication

### Problème
Aucune limite sur le nombre d'offres qu'une entreprise peut publier.

### Fichier concerné
`backend/jobs/views.py`

### Correction
```python
class CompanyJobListView(generics.ListCreateAPIView):
    MAX_JOBS_PER_COMPANY = 50

    def perform_create(self, serializer):
        company = self.request.user.company
        if company.jobs.count() >= self.MAX_JOBS_PER_COMPANY:
            raise ValidationError(
                f"Limite de {self.MAX_JOBS_PER_COMPANY} offres atteinte."
            )
        serializer.save(company=company)
```

### Test de validation
1. Créer 50 offres pour une entreprise.
2. Tenter de créer la 51ᵉ.
3. Vérifier que la réponse est `400 Bad Request` avec un message explicite.

---

## VULN-017 — Question de sécurité faible

### Problème
Le mécanisme de récupération de mot de passe repose sur une question de sécurité, un système intrinsèquement faible.

### Correction
Remplacer par un mécanisme de réinitialisation par email avec token temporaire :
```python
from django.core.signing import TimestampSigner

def generate_reset_token(user):
    signer = TimestampSigner()
    return signer.sign(user.pk)

def verify_reset_token(token, max_age=3600):
    signer = TimestampSigner()
    user_pk = signer.unsign(token, max_age=max_age)
    return User.objects.get(pk=user_pk)
```

### Test de validation
1. Demander une réinitialisation de mot de passe.
2. Vérifier qu'un token unique est généré.
3. Vérifier que le token expire après 1 heure.
4. Vérifier que le token ne peut être utilisé qu'une seule fois.

---

## VULN-018 — Mots de passe faibles acceptés

### Problème
Aucune validation de complexité des mots de passe à l'inscription.

### Fichier concerné
`backend/accounts/views.py` — `RegisterView`, `backend/config/settings.py`

### Correction
```python
# settings.py
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
     'OPTIONS': {'min_length': 10}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]
```

```python
# serializers.py
from django.contrib.auth.password_validation import validate_password

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
```

### Test de validation
1. Tenter de créer un compte avec le mot de passe `123`.
2. Vérifier que la réponse est `400 Bad Request` avec les règles de complexité.
3. Créer un compte avec un mot de passe conforme.
4. Vérifier que le compte est créé.

---

## VULN-019 / VULN-020 — Absence de verrouillage et de rate limiting

### Problème
Pas de protection contre les tentatives de connexion massives.

### Fichier concerné
`backend/accounts/views.py`

### Correction
```python
# Installer django-axes pour le verrouillage de compte
# pip install django-axes

# settings.py
INSTALLED_APPS += ['axes']
AUTHENTICATION_BACKENDS = [
    'axes.backends.AxesStandaloneBackend',
    'django.contrib.auth.backends.ModelBackend',
]
AXES_FAILURE_LIMIT = 5
AXES_COOLOFF_TIME = timedelta(minutes=30)
AXES_LOCKOUT_TEMPLATE = 'account_locked.html'

# Ajouter le throttling DRF
REST_FRAMEWORK = {
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '10/minute',
        'login': '5/minute',
    }
}
```

### Test de validation
1. Envoyer 6 requêtes de connexion échouées en moins d'une minute.
2. Vérifier que le 6ᵉ essai retourne `429 Too Many Requests`.
3. Attendre 30 minutes puis vérifier que le compte est déverrouillé.

---

## VULN-021 — Transitions de statut non validées

### Problème
Le statut d'une candidature peut être modifié à n'importe quelle valeur sans respect d'un workflow.

### Fichier concerné
`backend/applications/views.py`

### Correction
```python
VALID_TRANSITIONS = {
    'en_attente': ['en_cours', 'refuse'],
    'en_cours': ['preselectionne', 'refuse'],
    'preselectionne': ['accepte', 'refuse'],
    'accepte': [],
    'refuse': [],
}

def validate_status_transition(current_status, new_status):
    allowed = VALID_TRANSITIONS.get(current_status, [])
    if new_status not in allowed:
        raise ValidationError(
            f"Transition de '{current_status}' vers '{new_status}' non autorisée. "
            f"Transitions valides : {', '.join(allowed) or 'aucune'}."
        )
```

### Test de validation
1. Créer une candidature (statut `en_attente`).
2. Tenter de passer directement à `accepte`.
3. Vérifier que la réponse est `400 Bad Request`.
4. Passer successivement par `en_cours` → `preselectionne` → `accepte`.
5. Vérifier que chaque transition est acceptée.

---

## VULN-022 — Fichiers uploadés non validés

### Problème
Les fichiers CV ne sont pas vérifiés (type, contenu, taille).

### Fichier concerné
`backend/applications/serializers.py`

### Correction
```python
import magic

def validate_cv_file(file):
    max_size = 5 * 1024 * 1024  # 5 Mo
    allowed_types = ['application/pdf']

    if file.size > max_size:
        raise ValidationError("Le fichier ne doit pas dépasser 5 Mo.")

    mime = magic.from_buffer(file.read(2048), mime=True)
    file.seek(0)

    if mime not in allowed_types:
        raise ValidationError(
            f"Type de fichier non autorisé ({mime}). Seuls les PDF sont acceptés."
        )
```

### Test de validation
1. Uploader un fichier PDF valide de 1 Mo → succès.
2. Uploader un fichier `.exe` renommé en `.pdf` → rejeté.
3. Uploader un PDF de 10 Mo → rejeté (taille).

---

## VULN-023 / VULN-024 / VULN-025 — Défaillances de journalisation

### Problème
Absence de journalisation des actions critiques et d'alertes.

### Fichiers concernés
Transversal (toutes les vues)

### Correction
```python
# settings.py
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'json': {
            'format': '%(asctime)s %(name)s %(levelname)s %(message)s',
        },
    },
    'handlers': {
        'security': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': 'logs/security.log',
            'formatter': 'json',
        },
    },
    'loggers': {
        'security': {
            'handlers': ['security'],
            'level': 'INFO',
            'propagate': False,
        },
    },
}
```

```python
# Middleware de journalisation
import logging

security_logger = logging.getLogger('security')

class SecurityAuditMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        if request.path.startswith('/api/applications/') and request.method in ('PUT', 'PATCH'):
            security_logger.info(
                f"STATUS_CHANGE user={request.user.id} path={request.path} "
                f"method={request.method} status_code={response.status_code}"
            )

        if 'cv' in request.path.lower() and request.method == 'GET':
            security_logger.info(
                f"CV_DOWNLOAD user={request.user.id} path={request.path}"
            )

        return response
```

### Test de validation
1. Modifier un statut de candidature.
2. Vérifier l'entrée dans `logs/security.log`.
3. Télécharger un CV.
4. Vérifier l'entrée correspondante dans les logs.
5. Effectuer 10 tentatives de connexion échouées.
6. Vérifier la présence des entrées et d'une alerte éventuelle.

---

## VULN-027 — Absence de gestionnaire d'exceptions global

### Problème
Les erreurs API ne suivent pas un format standardisé et peuvent exposer des informations techniques.

### Fichier concerné
`backend/config/settings.py`

### Correction
```python
# utils/exception_handler.py
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger('security')

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is None:
        logger.error(f"Unhandled exception: {exc}", exc_info=True)
        return Response(
            {"detail": "Une erreur interne est survenue."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return response
```

```python
# settings.py
REST_FRAMEWORK = {
    'EXCEPTION_HANDLER': 'utils.exception_handler.custom_exception_handler',
}
```

### Test de validation
1. Provoquer une erreur interne (ex : requête vers un modèle inexistant).
2. Vérifier que la réponse JSON contient un message générique.
3. Vérifier que les détails techniques sont absents de la réponse.
4. Vérifier que les détails sont présents dans les logs serveur.
