from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta

from .models import User, LoginLog
from .serializers import (
    RegisterSerializer, UserSerializer, UserListSerializer,
    LoginSerializer, ChangePasswordSerializer,
)
from config.security_logging import log_auth_event, log_admin_event


class RegisterView(generics.CreateAPIView):
    """Inscription d'un nouvel utilisateur."""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Connexion utilisateur avec JWT."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        username = request.data.get('username', '')
        ip = request.META.get('REMOTE_ADDR', '127.0.0.1')

        success = serializer.is_valid()

        LoginLog.objects.create(username=username, ip=ip, success=success)
        log_auth_event('LOGIN', username, ip, success=success)

        if not success:
            return Response(
                {'detail': 'Identifiants invalides.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class ProfileView(generics.RetrieveUpdateAPIView):
    """Profil de l'utilisateur connecté."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    """Liste des utilisateurs (admin)."""
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserListSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['role', 'is_active', 'is_suspended']
    search_fields = ['username', 'email', 'first_name', 'last_name']

    def get_queryset(self):
        if self.request.user.role != 'admin':
            return User.objects.none()
        return super().get_queryset()


class UserDetailView(generics.RetrieveUpdateAPIView):
    """Détail d'un utilisateur (admin)."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != 'admin':
            return User.objects.none()
        return super().get_queryset()


class SuspendUserView(APIView):
    """Suspendre / réactiver un utilisateur (admin)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'detail': 'Non autorisé.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response(
                {'detail': 'Utilisateur non trouvé.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        user.is_suspended = not user.is_suspended
        user.is_active = not user.is_suspended
        user.save()
        log_admin_event(
            'USER_SUSPEND_TOGGLE',
            admin_id=request.user.id,
            target=f'user:{pk}',
            suspended=user.is_suspended,
        )
        return Response(UserSerializer(user).data)


class AdminStatsView(APIView):
    """Statistiques pour le tableau de bord admin."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'detail': 'Non autorisé.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        from jobs.models import Job
        from applications.models import Application

        now = timezone.now()
        last_30_days = now - timedelta(days=30)

        users_by_role = dict(
            User.objects.values_list('role').annotate(count=Count('id')).values_list('role', 'count')
        )

        jobs_by_type = dict(
            Job.objects.values_list('type_offre').annotate(count=Count('id')).values_list('type_offre', 'count')
        )

        applications_by_status = dict(
            Application.objects.values_list('status').annotate(count=Count('id')).values_list('status', 'count')
        )

        stats = {
            'utilisateurs': {
                'total': User.objects.count(),
                'candidats': users_by_role.get('candidat', 0),
                'entreprises': users_by_role.get('entreprise', 0),
                'admins': users_by_role.get('admin', 0),
                'suspendus': User.objects.filter(is_suspended=True).count(),
                'nouveaux_30j': User.objects.filter(date_joined__gte=last_30_days).count(),
            },
            'offres': {
                'total': Job.objects.count(),
                'stages': jobs_by_type.get('stage', 0),
                'emplois': jobs_by_type.get('emploi', 0),
                'alternances': jobs_by_type.get('alternance', 0),
                'publiees': Job.objects.filter(status='publiee').count(),
            },
            'candidatures': {
                'total': Application.objects.count(),
                'en_attente': applications_by_status.get('en_attente', 0),
                'en_cours': applications_by_status.get('en_cours', 0),
                'preselectionne': applications_by_status.get('preselectionne', 0),
                'accepte': applications_by_status.get('accepte', 0),
                'refuse': applications_by_status.get('refuse', 0),
                'nouvelles_30j': Application.objects.filter(created_at__gte=last_30_days).count(),
            },
        }

        return Response(stats)
