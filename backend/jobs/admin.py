from django.contrib import admin
from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['titre', 'company', 'type_offre', 'domaine', 'localisation', 'status', 'created_at']
    list_filter = ['type_offre', 'domaine', 'status']
    search_fields = ['titre', 'description', 'company__nom']
    raw_id_fields = ['company']
