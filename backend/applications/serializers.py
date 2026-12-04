from rest_framework import serializers
from .models import Application
from accounts.serializers import UserListSerializer
from jobs.serializers import JobListSerializer

MAX_CV_SIZE = 5 * 1024 * 1024  # 5 Mo

ALLOWED_TRANSITIONS = {
    'en_attente':     ['en_cours', 'refuse'],
    'en_cours':       ['preselectionne', 'refuse'],
    'preselectionne': ['accepte', 'refuse'],
    'accepte':        [],
    'refuse':         [],
}


def _validate_cv_file(file):
    if file.size > MAX_CV_SIZE:
        raise serializers.ValidationError(
            "Le fichier CV ne doit pas dépasser 5 Mo."
        )
    # Vérification du magic number PDF (%PDF-)
    header = file.read(5)
    file.seek(0)
    if header != b'%PDF-':
        raise serializers.ValidationError(
            "Seuls les fichiers PDF sont acceptés."
        )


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

    def validate_cv(self, file):
        if file:
            _validate_cv_file(file)
        return file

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
    class Meta:
        model = Application
        fields = ['status', 'notes_entreprise']

    def validate_status(self, new_status):
        current = self.instance.status if self.instance else None
        if current is None:
            return new_status
        allowed = ALLOWED_TRANSITIONS.get(current, [])
        if new_status not in allowed:
            raise serializers.ValidationError(
                f"Transition '{current}' → '{new_status}' non autorisée. "
                f"Transitions possibles : {', '.join(allowed) or 'aucune'}."
            )
        return new_status
