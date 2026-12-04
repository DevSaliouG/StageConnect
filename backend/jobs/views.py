from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import Job
from .serializers import JobSerializer, JobListSerializer


class JobListView(generics.ListAPIView):
    """Liste publique des offres publiées, avec filtres."""
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ['type_offre', 'domaine', 'company', 'localisation']
    search_fields = ['titre', 'description', 'localisation']
    ordering_fields = ['created_at', 'salaire_min', 'titre']

    def get_queryset(self):
        return Job.objects.filter(status='publiee').select_related('company')


class JobDetailView(generics.RetrieveAPIView):
    """Détail d'une offre (public)."""
    queryset = Job.objects.select_related('company')
    serializer_class = JobSerializer
    permission_classes = [permissions.AllowAny]


class CompanyJobListView(generics.ListCreateAPIView):
    """Liste et création des offres pour l'entreprise connectée."""
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]
    MAX_JOBS_PER_COMPANY = 50

    def get_queryset(self):
        try:
            return Job.objects.filter(company=self.request.user.company)
        except Exception:
            return Job.objects.none()

    def perform_create(self, serializer):
        from rest_framework.exceptions import ValidationError
        company = self.request.user.company
        if company.jobs.count() >= self.MAX_JOBS_PER_COMPANY:
            raise ValidationError(
                f"Limite de {self.MAX_JOBS_PER_COMPANY} offres par entreprise atteinte."
            )
        serializer.save(company=company)


class CompanyJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Gestion d'une offre par l'entreprise connectée."""
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(company__user=self.request.user)
