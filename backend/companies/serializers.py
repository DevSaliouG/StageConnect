from rest_framework import serializers
from .models import Company


class CompanySerializer(serializers.ModelSerializer):
    # OWASP A01 - Broken Access Control: expose owner email to all viewers
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    jobs_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            'id', 'user', 'user_email', 'user_username',
            'nom', 'description', 'secteur', 'site_web',
            'adresse', 'ville', 'logo', 'taille', 'date_creation',
            'created_at', 'updated_at', 'jobs_count',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_jobs_count(self, obj):
        return obj.jobs.filter(status='publiee').count()


class CompanyListSerializer(serializers.ModelSerializer):
    jobs_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            'id', 'nom', 'secteur', 'ville', 'logo',
            'taille', 'jobs_count',
        ]

    def get_jobs_count(self, obj):
        return obj.jobs.filter(status='publiee').count()
