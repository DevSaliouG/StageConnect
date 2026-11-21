from django.core.management.base import BaseCommand
from accounts.models import User
from companies.models import Company
from jobs.models import Job
from applications.models import Application
from datetime import date


class Command(BaseCommand):
    help = 'Charge les données fictives de démonstration pour StageConnect'

    def handle(self, *args, **options):
        self.stdout.write('Chargement des données fictives...')

        # Admin
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@stageconnect.local',
                'first_name': 'Admin',
                'last_name': 'StageConnect',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(self.style.SUCCESS('  Admin créé: admin / admin123'))

        # Candidats
        candidats = []
        candidats_data = [
            {
                'username': 'candidat1',
                'email': 'marie.dupont@email.local',
                'first_name': 'Marie',
                'last_name': 'Dupont',
                'titre': 'Développeuse Full Stack',
                'bio': 'Étudiante en Master 2 Informatique, passionnée par le développement web et la cybersécurité.',
                'competences': ['Python', 'Django', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
                'formation': [
                    {'diplome': 'Master Informatique', 'etablissement': 'Université Paris-Saclay', 'annee': '2024-2026'},
                    {'diplome': 'Licence Informatique', 'etablissement': 'Université Paris-Saclay', 'annee': '2021-2024'},
                ],
                'experience': [
                    {'poste': 'Stage Développeuse Web', 'entreprise': 'WebAgency', 'duree': '3 mois', 'annee': '2024'},
                ],
                'telephone': '06 12 34 56 78',
                'security_answer': 'Paris',
            },
            {
                'username': 'candidat2',
                'email': 'jean.martin@email.local',
                'first_name': 'Jean',
                'last_name': 'Martin',
                'titre': 'Data Scientist Junior',
                'bio': 'Passionné de data science et de machine learning. En recherche de stage de fin d\'études.',
                'competences': ['Python', 'TensorFlow', 'Pandas', 'SQL', 'Scikit-learn', 'R'],
                'formation': [
                    {'diplome': 'Master Data Science', 'etablissement': 'ENSAE', 'annee': '2024-2026'},
                ],
                'experience': [],
                'telephone': '06 98 76 54 32',
                'security_answer': 'Lyon',
            },
            {
                'username': 'candidat3',
                'email': 'fatou.diallo@email.local',
                'first_name': 'Fatou',
                'last_name': 'Diallo',
                'titre': 'Ingénieure Cybersécurité',
                'bio': 'Spécialisée en sécurité des applications web et audit de vulnérabilités.',
                'competences': ['Pentest', 'OWASP', 'Burp Suite', 'Python', 'Linux', 'Wireshark'],
                'formation': [
                    {'diplome': 'Master Cybersécurité', 'etablissement': 'EPITA', 'annee': '2024-2026'},
                ],
                'experience': [
                    {'poste': 'Analyste SOC (alternance)', 'entreprise': 'CyberDefense SAS', 'duree': '12 mois', 'annee': '2024'},
                ],
                'telephone': '07 11 22 33 44',
                'security_answer': 'Dakar',
            },
        ]

        for data in candidats_data:
            user, created = User.objects.get_or_create(
                username=data['username'],
                defaults={
                    'email': data['email'],
                    'first_name': data['first_name'],
                    'last_name': data['last_name'],
                    'role': 'candidat',
                    'titre': data['titre'],
                    'bio': data['bio'],
                    'competences': data['competences'],
                    'formation': data['formation'],
                    'experience': data['experience'],
                    'telephone': data['telephone'],
                    'security_answer': data['security_answer'],
                }
            )
            if created:
                user.set_password('password123')
                user.save()
                self.stdout.write(self.style.SUCCESS(f'  Candidat créé: {data["username"]} / password123'))
            candidats.append(user)

        # Entreprises
        entreprises_data = [
            {
                'username': 'entreprise1',
                'email': 'contact@techcorp.local',
                'first_name': 'TechCorp',
                'last_name': 'Admin',
                'company': {
                    'nom': 'TechCorp',
                    'description': 'Entreprise innovante spécialisée dans le développement de solutions cloud et intelligence artificielle. Plus de 500 collaborateurs à travers la France.',
                    'secteur': 'tech',
                    'site_web': 'https://techcorp.local',
                    'adresse': '42 Avenue des Champs-Élysées',
                    'ville': 'Paris',
                    'taille': '500-1000 employés',
                    'date_creation': date(2010, 3, 15),
                },
            },
            {
                'username': 'entreprise2',
                'email': 'rh@datasolutions.local',
                'first_name': 'DataSolutions',
                'last_name': 'RH',
                'company': {
                    'nom': 'DataSolutions',
                    'description': 'Cabinet de conseil spécialisé en data engineering et cybersécurité. Nous accompagnons les entreprises dans leur transformation numérique.',
                    'secteur': 'consulting',
                    'site_web': 'https://datasolutions.local',
                    'adresse': '15 Rue de la Innovation',
                    'ville': 'Lyon',
                    'taille': '50-200 employés',
                    'date_creation': date(2015, 9, 1),
                },
            },
        ]

        companies = []
        for data in entreprises_data:
            user, created = User.objects.get_or_create(
                username=data['username'],
                defaults={
                    'email': data['email'],
                    'first_name': data['first_name'],
                    'last_name': data['last_name'],
                    'role': 'entreprise',
                }
            )
            if created:
                user.set_password('password123')
                user.save()
                self.stdout.write(self.style.SUCCESS(f'  Entreprise créée: {data["username"]} / password123'))

            company, _ = Company.objects.get_or_create(
                user=user,
                defaults=data['company'],
            )
            companies.append(company)

        # Offres d'emploi et de stage
        jobs_data = [
            {
                'company': companies[0],
                'titre': 'Stage Développeur Full Stack Python/React',
                'description': (
                    'Rejoignez notre équipe produit pour un stage de 6 mois.\n\n'
                    'Missions :\n'
                    '- Développer de nouvelles fonctionnalités sur notre plateforme SaaS\n'
                    '- Participer aux revues de code et aux sprints agiles\n'
                    '- Écrire des tests unitaires et d\'intégration\n'
                    '- Collaborer avec l\'équipe UX/UI\n\n'
                    'Profil recherché :\n'
                    '- Étudiant(e) en informatique (Bac+4/5)\n'
                    '- Connaissance de Python et React\n'
                    '- Curiosité et envie d\'apprendre'
                ),
                'type_offre': 'stage',
                'domaine': 'developpement',
                'competences_requises': ['Python', 'React', 'TypeScript', 'Git'],
                'localisation': 'Paris',
                'salaire_min': 1200,
                'salaire_max': 1500,
                'date_debut': date(2027, 2, 1),
                'duree': '6 mois',
            },
            {
                'company': companies[0],
                'titre': 'Ingénieur DevOps',
                'description': (
                    'Nous recherchons un(e) ingénieur(e) DevOps pour renforcer notre équipe infrastructure.\n\n'
                    'Missions :\n'
                    '- Gérer et optimiser nos pipelines CI/CD\n'
                    '- Administrer notre infrastructure cloud (AWS)\n'
                    '- Mettre en place des solutions de monitoring\n'
                    '- Automatiser les déploiements\n\n'
                    'Profil :\n'
                    '- 2+ ans d\'expérience en DevOps\n'
                    '- Maîtrise de Docker, Kubernetes, Terraform\n'
                    '- Expérience avec AWS ou GCP'
                ),
                'type_offre': 'emploi',
                'domaine': 'devops',
                'competences_requises': ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
                'localisation': 'Paris',
                'salaire_min': 45000,
                'salaire_max': 55000,
                'date_debut': date(2027, 1, 15),
                'duree': 'CDI',
            },
            {
                'company': companies[1],
                'titre': 'Stage Analyste Cybersécurité',
                'description': (
                    'Stage de fin d\'études au sein de notre pôle cybersécurité.\n\n'
                    'Missions :\n'
                    '- Réaliser des audits de sécurité d\'applications web\n'
                    '- Rédiger des rapports de vulnérabilités\n'
                    '- Participer à la veille sécurité\n'
                    '- Contribuer à l\'amélioration de nos outils internes\n\n'
                    'Profil :\n'
                    '- Étudiant(e) en cybersécurité (Bac+4/5)\n'
                    '- Connaissance de l\'OWASP Top 10\n'
                    '- Maîtrise de Burp Suite ou OWASP ZAP'
                ),
                'type_offre': 'stage',
                'domaine': 'cybersecurite',
                'competences_requises': ['OWASP', 'Pentest', 'Burp Suite', 'Linux'],
                'localisation': 'Lyon',
                'salaire_min': 1100,
                'salaire_max': 1400,
                'date_debut': date(2027, 3, 1),
                'duree': '6 mois',
            },
            {
                'company': companies[1],
                'titre': 'Data Engineer',
                'description': (
                    'Poste de Data Engineer dans notre équipe data.\n\n'
                    'Missions :\n'
                    '- Concevoir et maintenir les pipelines de données\n'
                    '- Optimiser les performances des traitements big data\n'
                    '- Collaborer avec les data scientists\n'
                    '- Assurer la qualité et la gouvernance des données\n\n'
                    'Profil :\n'
                    '- 3+ ans d\'expérience en data engineering\n'
                    '- Maîtrise de Python, SQL, Spark\n'
                    '- Expérience avec un cloud provider'
                ),
                'type_offre': 'emploi',
                'domaine': 'data',
                'competences_requises': ['Python', 'SQL', 'Spark', 'Airflow', 'AWS'],
                'localisation': 'Lyon',
                'salaire_min': 42000,
                'salaire_max': 52000,
                'date_debut': date(2027, 2, 15),
                'duree': 'CDI',
            },
            {
                'company': companies[0],
                'titre': 'Alternance UX/UI Designer',
                'description': (
                    'Alternance au sein de notre équipe design.\n\n'
                    'Missions :\n'
                    '- Concevoir les maquettes et prototypes\n'
                    '- Réaliser des tests utilisateurs\n'
                    '- Contribuer au design system\n'
                    '- Collaborer avec les développeurs frontend\n\n'
                    'Profil :\n'
                    '- Étudiant(e) en design numérique\n'
                    '- Maîtrise de Figma\n'
                    '- Sensibilité à l\'accessibilité web'
                ),
                'type_offre': 'alternance',
                'domaine': 'design',
                'competences_requises': ['Figma', 'Adobe XD', 'Design System', 'Accessibilité'],
                'localisation': 'Paris',
                'salaire_min': 900,
                'salaire_max': 1200,
                'date_debut': date(2027, 9, 1),
                'duree': '12 mois',
            },
        ]

        jobs = []
        for data in jobs_data:
            job, created = Job.objects.get_or_create(
                titre=data['titre'],
                company=data['company'],
                defaults={k: v for k, v in data.items() if k not in ('company',)},
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'  Offre créée: {data["titre"]}'))
            jobs.append(job)

        # Candidatures
        applications_data = [
            {'candidat': candidats[0], 'job': jobs[0], 'lettre_motivation': 'Actuellement en Master 2, je souhaite mettre en pratique mes compétences en développement Full Stack au sein de votre équipe.', 'status': 'en_cours'},
            {'candidat': candidats[1], 'job': jobs[3], 'lettre_motivation': 'Passionné de data engineering, je suis très intéressé par ce poste qui correspond parfaitement à mon profil.', 'status': 'en_attente'},
            {'candidat': candidats[2], 'job': jobs[2], 'lettre_motivation': 'Spécialisée en cybersécurité, je souhaite approfondir mes compétences en audit de sécurité au sein de votre cabinet.', 'status': 'preselectionne'},
        ]

        for data in applications_data:
            app, created = Application.objects.get_or_create(
                candidat=data['candidat'],
                job=data['job'],
                defaults={
                    'lettre_motivation': data['lettre_motivation'],
                    'status': data['status'],
                },
            )
            if created:
                self.stdout.write(self.style.SUCCESS(
                    f'  Candidature créée: {data["candidat"].username} -> {data["job"].titre}'
                ))

        self.stdout.write(self.style.SUCCESS('\nDonnées fictives chargées avec succès !'))
        self.stdout.write('\nComptes de démonstration :')
        self.stdout.write('  Admin:       admin / admin123')
        self.stdout.write('  Candidat 1:  candidat1 / password123')
        self.stdout.write('  Candidat 2:  candidat2 / password123')
        self.stdout.write('  Candidat 3:  candidat3 / password123')
        self.stdout.write('  Entreprise 1: entreprise1 / password123')
        self.stdout.write('  Entreprise 2: entreprise2 / password123')
