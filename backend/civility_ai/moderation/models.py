from django.db import models


class History(models.Model):
    content_type = models.CharField(max_length=20)
    status = models.CharField(max_length=50)
    confidence = models.FloatField()
    label = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.content_type
# Create your models here.
