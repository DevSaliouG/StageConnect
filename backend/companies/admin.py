from django.contrib import admin
from .models import Company


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ['nom', 'secteur', 'ville', 'taille', 'user', 'created_at']
    list_filter = ['secteur']
    search_fields = ['nom', 'user__email']
    raw_id_fields = ['user']
