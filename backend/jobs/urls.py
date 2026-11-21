from django.urls import path
from .views import (
    JobListView, JobDetailView,
    CompanyJobListView, CompanyJobDetailView,
)

urlpatterns = [
    path('', JobListView.as_view(), name='job-list'),
    path('<int:pk>/', JobDetailView.as_view(), name='job-detail'),
    path('company/', CompanyJobListView.as_view(), name='company-job-list'),
    path('company/<int:pk>/', CompanyJobDetailView.as_view(), name='company-job-detail'),
]
