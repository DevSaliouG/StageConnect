from django.db import models


class Company(models.Model):
    SECTOR_CHOICES = [
        ('tech', 'Technologies'),
        ('finance', 'Finance'),
        ('sante', 'Santé'),
        ('education', 'Éducation'),
        ('commerce', 'Commerce'),
        ('industrie', 'Industrie'),
        ('consulting', 'Consulting'),
        ('autre', 'Autre'),
    ]

    user = models.OneToOneField(
        'accounts.User',
        on_delete=models.CASCADE,
        related_name='company',
    )
    nom = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    secteur = models.CharField(max_length=50, choices=SECTOR_CHOICES, default='tech')
    site_web = models.URLField(blank=True)
    adresse = models.TextField(blank=True)
    ville = models.CharField(max_length=100, blank=True)
    logo = models.ImageField(upload_to='logos/', null=True, blank=True)
    taille = models.CharField(max_length=50, blank=True)
    date_creation = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Entreprise'
        verbose_name_plural = 'Entreprises'
        ordering = ['nom']

    def __str__(self):
        return self.nom
