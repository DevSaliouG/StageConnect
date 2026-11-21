from rest_framework import serializers
from .models import Application
from accounts.serializers import UserListSerializer
from jobs.serializers import JobListSerializer


class ApplicationSerializer(serializers.ModelSerializer):
    candidat_info = UserListSerializer(source='candidat', read_only=True)
    job_info = JobListSerializer(source='job', read_only=True)

    class Meta:
        model = Application
        fields = [
            'id', 'candidat', 'job', 'candidat_info', 'job_info',
            'lettre_motivation', 'cv', 'status', 'notes_entreprise',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'candidat', 'created_at', 'updated_at']


class ApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ['id', 'job', 'lettre_motivation', 'cv']

    def validate_job(self, value):
        if value.status != 'publiee':
            raise serializers.ValidationError("Cette offre n'est plus disponible.")
        return value

    def validate(self, data):
        request = self.context['request']
        if Application.objects.filter(candidat=request.user, job=data['job']).exists():
            raise serializers.ValidationError(
                "Vous avez déjà postulé à cette offre."
            )
        return data


class ApplicationStatusSerializer(serializers.ModelSerializer):
    """OWASP A08 - Software/Data Integrity Failures:
    no validation of allowed status transitions.
    """
    class Meta:
        model = Application
        fields = ['status', 'notes_entreprise']
