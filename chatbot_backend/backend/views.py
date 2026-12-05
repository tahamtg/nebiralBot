from django.http import StreamingHttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import get_object_or_404
from .models import Conversation
from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializer import ConversationSerializer, UserSerializer
from rest_framework import status
from rest_framework.response import Response
from asgiref.sync import async_to_sync
from .ChatBot.ChatBot import chatbot
import json

bot = chatbot()

@csrf_exempt
def res_from_bot(request):

    uuid = Conversation.objects.values_list('thread_id', flat=True)

    print("RES_FROM_BOT VIEW EXECUTED")
    data = json.loads(request.body)

    query = data.get("query")

    if not query:
        return JsonResponse({"error": "Query is required"}, status=400)

    return StreamingHttpResponse(
        bot.text_generation(query, uuid),
        content_type="text/plain; charset=utf-8"
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def auth_user(request):
    return Response({
        "is_auth": True,
        "user": request.user.username
    })

@api_view(["POST"])
def Sign(request):
    user_serialize = UserSerializer(data=request.data)
    if user_serialize.is_valid(raise_exception=True):
        user_serialize.save()
        return Response(
            {
                "Message": "User save!"
            }
        )

class setToCookie(TokenObtainPairView):
     
     def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)

        if response.status_code == 200:
            access = response.data.pop("access")
            refresh = response.data.pop("refresh")

            response.set_cookie(
                "access_token",
                access,
                httponly=True,
                secure=False,
                samesite="Lax",
                max_age=60 * 60,
            )

            response.set_cookie(
                "refresh_token",
                refresh,
                httponly=True,
                secure=False,
                samesite="Lax",
                max_age=60 * 60 * 24 * 7,
            )
        