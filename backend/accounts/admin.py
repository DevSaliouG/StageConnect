from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, LoginLog


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'first_name', 'last_name', 'role', 'is_suspended', 'is_active']
    list_filter = ['role', 'is_suspended', 'is_active']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('StageConnect', {
            'fields': (
                'role', 'telephone', 'adresse', 'date_naissance', 'photo',
                'is_suspended', 'titre', 'bio', 'competences', 'formation',
                'experience', 'cv', 'linkedin', 'github', 'security_answer',
            )
        }),
    )


@admin.register(LoginLog)
class LoginLogAdmin(admin.ModelAdmin):
    list_display = ['username', 'ip', 'timestamp', 'success']
    list_filter = ['success']
    search_fields = ['username', 'ip']
    readonly_fields = ['username', 'ip', 'timestamp', 'success']
