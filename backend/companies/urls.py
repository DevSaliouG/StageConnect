from django.urls import path
from .views import (
    CompanyListView, CompanyDetailView,
    CompanyProfileView, AdminCompanyListView,
)

urlpatterns = [
    path('', CompanyListView.as_view(), name='company-list'),
    path('profile/', CompanyProfileView.as_view(), name='company-profile'),
    path('admin/', AdminCompanyListView.as_view(), name='admin-company-list'),
    path('<int:pk>/', CompanyDetailView.as_view(), name='company-detail'),
]
