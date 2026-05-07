from django.db import models
from django.contrib.auth.models import User


class Application(models.Model):
    """
    Ek candidate screening ka record store karta hai.
    ai_score hamesha numeric (float) hoga — string nahi.
    kyunki string store karne se sorting aur color-coding impossible ho jaata.
    """
    job_description = models.TextField()
    resume          = models.TextField()
    candidate_name  = models.CharField(max_length=255, blank=True, default='')
    
    # DecimalField use kiya CharField ki jagah — numeric operations possible hon
    ai_score        = models.DecimalField(max_digits=4, decimal_places=1, default=0.0)
    
    # JSON list of 3 reasons
    ai_reasons      = models.JSONField(default=list)
    
    # Security: har application ka owner store hoga
    created_by      = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.candidate_name or 'Unknown'} — Score: {self.ai_score}"
