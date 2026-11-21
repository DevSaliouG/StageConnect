from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import Company
from .serializers import CompanySerializer, CompanyListSerializer


class CompanyListView(generics.ListAPIView):
    """Liste publique des entreprises."""
    queryset = Company.objects.all()
    serializer_class = CompanyListSerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ['secteur', 'ville']
    search_fields = ['nom', 'description']


class CompanyDetailView(generics.RetrieveAPIView):
    """Détail d'une entreprise (public).

    OWASP A01 - exposes user_email of company owner to everyone.
    """
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [permissions.AllowAny]


class CompanyProfileView(generics.RetrieveUpdateAPIView):
    """Profil de l'entreprise de l'utilisateur connecté."""
    serializer_class = CompanySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        try:
            return self.request.user.company
        except Company.DoesNotExist:
            return None

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance is None:
            return Response(
                {'detail': "Aucun profil d'entreprise trouvé."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance is None:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminCompanyListView(generics.ListAPIView):
    """Liste des entreprises pour l'admin."""
    queryset = Company.objects.select_related('user').all()
    serializer_class = CompanySerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ['nom', 'user__email']

    def get_queryset(self):
        if self.request.user.role != 'admin':
            return Company.objects.none()
        return super().get_queryset()
