from django.db import models


class History(models.Model):
    content_type = models.CharField(max_length=20)
    status = models.CharField(max_length=50)
    confidence = models.FloatField()
    label = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    # ✅ NEW FIELDS (you already added in DB)
    user_name = models.CharField(max_length=100, default="User_1", null=True)
    text_content = models.TextField(null=True, blank=True)
    file_path = models.CharField(max_length=255, null=True, blank=True)
    content_hash = models.CharField(max_length=255, null=True, blank=True)
    upload_count = models.IntegerField(default=1, null=True)

    class Meta:
        db_table = "moderation_history"
# Create your models here.

