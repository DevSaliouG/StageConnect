from django.http import FileResponse, Http404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Application
from .serializers import (
    ApplicationSerializer, ApplicationCreateSerializer,
    ApplicationStatusSerializer,
)


class CandidatApplicationListView(generics.ListCreateAPIView):
    """Candidatures du candidat connecté."""
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ApplicationCreateSerializer
        return ApplicationSerializer

    def get_queryset(self):
        return Application.objects.filter(
            candidat=self.request.user
        ).select_related('job__company', 'candidat')

    def perform_create(self, serializer):
        serializer.save(candidat=self.request.user)


class CandidatApplicationDetailView(generics.RetrieveAPIView):
    """Détail d'une candidature pour le candidat."""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(
            candidat=self.request.user
        ).select_related('job__company', 'candidat')


class CompanyApplicationListView(generics.ListAPIView):
    """Candidatures reçues par l'entreprise connectée."""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'job']

    def get_queryset(self):
        try:
            company = self.request.user.company
            return Application.objects.filter(
                job__company=company
            ).select_related('job__company', 'candidat')
        except Exception:
            return Application.objects.none()


class CompanyApplicationDetailView(generics.RetrieveUpdateAPIView):
    """Mise à jour du statut d'une candidature par l'entreprise.

    OWASP A08 - Software/Data Integrity Failures:
    Aucune validation des transitions de statut autorisées.
    OWASP A09 - Logging Failures: pas de journalisation des changements.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return ApplicationStatusSerializer
        return ApplicationSerializer

    def get_queryset(self):
        try:
            company = self.request.user.company
            return Application.objects.filter(
                job__company=company
            ).select_related('job__company', 'candidat')
        except Exception:
            return Application.objects.none()


class AdminApplicationListView(generics.ListAPIView):
    """Toutes les candidatures (admin)."""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'job', 'candidat']

    def get_queryset(self):
        if self.request.user.role != 'admin':
            return Application.objects.none()
        return Application.objects.all().select_related('job__company', 'candidat')


class DownloadCVView(APIView):
    """Téléchargement d'un CV.

    Accès autorisé : candidat propriétaire, entreprise ayant reçu la
    candidature, administrateur.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            application = Application.objects.select_related(
                'candidat', 'job__company__user'
            ).get(pk=pk)
        except Application.DoesNotExist:
            raise Http404("Candidature non trouvée.")

        user = request.user
        is_owner = application.candidat == user
        is_company = hasattr(user, 'company') and application.job.company.user == user
        is_admin = user.role == 'admin'

        if not (is_owner or is_company or is_admin):
            return Response(
                {'detail': 'Accès non autorisé.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        cv_file = application.cv or application.candidat.cv
        if not cv_file:
            return Response(
                {'detail': 'Aucun CV disponible.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        return FileResponse(
            cv_file.open('rb'),
            content_type='application/pdf',
            as_attachment=True,
            filename=f'cv_{application.candidat.username}.pdf',
        )
