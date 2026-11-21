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
    """Liste et création des offres pour l'entreprise connectée.

    OWASP A06 - Insecure Design: aucune limite sur le nombre d'offres.
    """
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        try:
            company = self.request.user.company
            return Job.objects.filter(company=company)
        except Exception:
            return Job.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


class CompanyJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Gestion d'une offre par l'entreprise.

    OWASP A01 - Broken Access Control: ne vérifie pas que l'offre
    appartient à l'entreprise de l'utilisateur connecté.
    Tout utilisateur entreprise peut modifier/supprimer n'importe quelle offre.
    """
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Job.objects.all()
