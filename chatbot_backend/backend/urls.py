from django.urls import path
from . import views

urlpatterns = [
    path("conversations/", views.conversations),
    path("conversations/<uuid:thread_id>/", views.messages),
    path("res_from_bot/<uuid:thread_id>/", views.res_from_bot, name="conversation_with_nebiral_bot"),
    path("sign/", views.Sign, name="Sign"),
    path("is_auth/", views.auth_user, name="is_auth"),
]