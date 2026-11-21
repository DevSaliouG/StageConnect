from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('candidat', 'Candidat'),
        ('entreprise', 'Entreprise'),
        ('admin', 'Administrateur'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='candidat')
    telephone = models.CharField(max_length=20, blank=True)
    adresse = models.TextField(blank=True)
    date_naissance = models.DateField(null=True, blank=True)
    photo = models.ImageField(upload_to='photos/', null=True, blank=True)
    is_suspended = models.BooleanField(default=False)

    # Candidate-specific fields
    titre = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    competences = models.JSONField(default=list, blank=True)
    formation = models.JSONField(default=list, blank=True)
    experience = models.JSONField(default=list, blank=True)
    cv = models.FileField(upload_to='cvs/', null=True, blank=True)
    linkedin = models.URLField(blank=True)
    github = models.URLField(blank=True)

    # OWASP A04 - Cryptographic Failures: security answer stored in plaintext
    security_answer = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return f"{self.get_full_name()} ({self.role})"


class LoginLog(models.Model):
    username = models.CharField(max_length=150)
    ip = models.GenericIPAddressField(null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    success = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Journal de connexion'
        verbose_name_plural = 'Journal de connexions'
        ordering = ['-timestamp']

    def __str__(self):
        status = 'OK' if self.success else 'ECHEC'
        return f"{self.username} - {status} - {self.timestamp}"
