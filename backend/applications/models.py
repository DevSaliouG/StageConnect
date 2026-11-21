from django.db import models


class Application(models.Model):
    STATUS_CHOICES = [
        ('en_attente', 'En attente'),
        ('en_cours', "En cours d'examen"),
        ('preselectionne', 'Présélectionné'),
        ('accepte', 'Accepté'),
        ('refuse', 'Refusé'),
    ]

    candidat = models.ForeignKey(
        'accounts.User',
        on_delete=models.CASCADE,
        related_name='applications',
    )
    job = models.ForeignKey(
        'jobs.Job',
        on_delete=models.CASCADE,
        related_name='applications',
    )
    lettre_motivation = models.TextField(blank=True)
    cv = models.FileField(upload_to='candidatures/cvs/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='en_attente')
    notes_entreprise = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Candidature'
        verbose_name_plural = 'Candidatures'
        unique_together = ['candidat', 'job']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.candidat.get_full_name()} -> {self.job.titre}"
