from django.db import models


class Job(models.Model):
    TYPE_CHOICES = [
        ('stage', 'Stage'),
        ('emploi', 'Emploi'),
        ('alternance', 'Alternance'),
    ]
    DOMAIN_CHOICES = [
        ('developpement', 'Développement'),
        ('data', 'Data Science / IA'),
        ('cybersecurite', 'Cybersécurité'),
        ('devops', 'DevOps'),
        ('design', 'Design UX/UI'),
        ('gestion_projet', 'Gestion de projet'),
        ('reseau', 'Réseaux & Systèmes'),
        ('autre', 'Autre'),
    ]
    STATUS_CHOICES = [
        ('brouillon', 'Brouillon'),
        ('publiee', 'Publiée'),
        ('fermee', 'Fermée'),
    ]

    company = models.ForeignKey(
        'companies.Company',
        on_delete=models.CASCADE,
        related_name='jobs',
    )
    titre = models.CharField(max_length=200)
    description = models.TextField()
    type_offre = models.CharField(max_length=20, choices=TYPE_CHOICES)
    domaine = models.CharField(max_length=50, choices=DOMAIN_CHOICES)
    competences_requises = models.JSONField(default=list)
    localisation = models.CharField(max_length=200)
    salaire_min = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    salaire_max = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    date_debut = models.DateField(null=True, blank=True)
    duree = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='publiee')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Offre'
        verbose_name_plural = 'Offres'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.titre} - {self.company.nom}"
