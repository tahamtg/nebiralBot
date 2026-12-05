from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):

    def create_user(self, username, password=None, **extra_fields):
        
        if not username:
            raise ValueError("username is required")
        user = self.model(username=username)
        user.set_password(password)
        user.save(using=self._db)

        return user