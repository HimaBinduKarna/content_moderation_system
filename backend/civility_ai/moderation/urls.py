from django.urls import path
from .views import analyze_text
from .views import analyze_text, analyze_image, analyze_video, get_history, clear_history


urlpatterns = [
    path('analyze-text/', analyze_text),
    path('analyze-image/', analyze_image),
    path('analyze-video/', analyze_video),
    path('history/', get_history),
    path('clear-history/', clear_history),
    
]