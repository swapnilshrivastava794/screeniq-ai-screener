from django.urls import path
from .views import (
    RegisterView,
    ScreenCandidateView,
    ApplicationListView,
    ApplicationDetailView,
    StreamScreeningView,
)

urlpatterns = [
    path('register/',               RegisterView.as_view(),          name='register'),
    path('screen/',                 ScreenCandidateView.as_view(),   name='screen'),
    path('applications/',           ApplicationListView.as_view(),   name='application-list'),
    path('applications/<int:pk>/',  ApplicationDetailView.as_view(), name='application-detail'),
    path('stream/<int:pk>/',        StreamScreeningView.as_view(),   name='stream-screening'),
]
