from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ['candidat', 'job', 'status', 'created_at', 'updated_at']
    list_filter = ['status']
    search_fields = ['candidat__username', 'candidat__email', 'job__titre']
    raw_id_fields = ['candidat', 'job']
