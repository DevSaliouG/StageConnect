from rest_framework import serializers
from .models import Job


class JobSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.nom', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    company_ville = serializers.CharField(source='company.ville', read_only=True)
    applications_count = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'company', 'company_name', 'company_logo', 'company_ville',
            'titre', 'description', 'type_offre', 'domaine',
            'competences_requises', 'localisation',
            'salaire_min', 'salaire_max', 'date_debut', 'duree',
            'status', 'created_at', 'updated_at', 'applications_count',
        ]
        read_only_fields = ['id', 'company', 'created_at', 'updated_at']

    def get_applications_count(self, obj):
        return obj.applications.count()


class JobListSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.nom', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)

    class Meta:
        model = Job
        fields = [
            'id', 'company', 'company_name', 'company_logo',
            'titre', 'type_offre', 'domaine', 'localisation',
            'salaire_min', 'salaire_max', 'duree',
            'status', 'created_at',
        ]
