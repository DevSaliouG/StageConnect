from django.urls import path
from .views import (
    CandidatApplicationListView, CandidatApplicationDetailView,
    CompanyApplicationListView, CompanyApplicationDetailView,
    AdminApplicationListView, DownloadCVView,
)

urlpatterns = [
    path('candidat/', CandidatApplicationListView.as_view(), name='candidat-application-list'),
    path('candidat/<int:pk>/', CandidatApplicationDetailView.as_view(), name='candidat-application-detail'),
    path('company/', CompanyApplicationListView.as_view(), name='company-application-list'),
    path('company/<int:pk>/', CompanyApplicationDetailView.as_view(), name='company-application-detail'),
    path('admin/', AdminApplicationListView.as_view(), name='admin-application-list'),
    path('<int:pk>/cv/', DownloadCVView.as_view(), name='download-cv'),
]
