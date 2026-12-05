from django.db import models
from .manager import UserManager
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AbstractUser
import uuid


class User(AbstractUser):

    username = models.CharField(max_length=255, unique=True)

    USERNAME_FIELD = "username"

    objects = UserManager()

    def __str__(self):
        return self.username


class Conversation(models.Model):

    id = models.BigAutoField(primary_key=True)

    thread_id = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        db_index=True
    )

    title = models.CharField(
        max_length=255,
        default="New Conversation"
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="conversations"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Messages(models.Model):

    ROLES = [
        ("user", "User"),
        ("assistant", "Assistant"),
        ("system", "System"),
    ]

    id = models.BigAutoField(primary_key=True)

    content = models.TextField()

    session = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name="messages"
    )

    role = models.CharField(
        max_length=20,
        choices=ROLES
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["session", "created_at"]),
        ]

    def __str__(self):
        return f"{self.role} - {self.session.title}"