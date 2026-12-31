from django.db import transaction
from django.http import StreamingHttpResponse
from django.shortcuts import get_object_or_404
from django.contrib.auth import login
from django.middleware.csrf import get_token
from uuid import uuid4
from .models import Conversation, User
from .serializer import ConversationSerializer, MessageSerializer, UserSerializer
from .ChatBot.ChatBot import chatbot
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import JSONParser
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.response import Response


def user_chats(request):
    if request.user.is_authenticated:
        return request.user.conversations.all()

    return Conversation.objects.filter(user_id=request.session.get("guest_id"))


@api_view(["GET", "POST"])
@parser_classes([JSONParser])
def conversations(request):

    if request.method == "GET":
        return Response({
            "conversations": ConversationSerializer(user_chats(request), many=True).data,
            "csrf": get_token(request),
            "username": request.user.username or "Guest User"
        })

    if not isinstance(request.data, dict) or not request.data.get("new"):
        return Response(status=400)

    if request.user.is_authenticated:
        user = request.user
    else:
        user = User.objects.filter(id=request.session.get("guest_id")).first()
        if not user:
            user = User.objects.create_user(username=f"guest_{uuid4().hex}")
            request.session["guest_id"] = user.id

    session = Conversation.objects.create(user=user, title="گفتگوی جدید")
    return Response(ConversationSerializer(session).data, status=201)


@api_view(["GET"])
def messages(request, thread_id):
    session = get_object_or_404(user_chats(request), thread_id=thread_id)
    return Response(MessageSerializer(session.messages.all(), many=True).data)


@api_view(["POST"])
@parser_classes([JSONParser])
def res_from_bot(request, thread_id):

    session = get_object_or_404(user_chats(request), thread_id=thread_id)
    query = request.data.get("query") if isinstance(request.data, dict) else None

    if not isinstance(query, str) or not query.strip():
        return Response({"error": "Query is required"}, status=400)

    history = list(session.messages.values("role", "content"))
    bot = chatbot()

    def stream():
        answer = ""
        for chunk in bot.text_generation(query, session.thread_id, history):
            answer += chunk
            yield chunk

        if not answer.strip():
            raise ValueError("Empty response")

        if not history:
            session.title = " ".join(query.split())[:60]
            try:
                session.title = bot.conversation_title(query, answer) or session.title
            except Exception:
                pass

        with transaction.atomic():
            session.messages.create(role="user", content=query)
            session.messages.create(role="assistant", content=answer)
            session.save(update_fields=["title", "updated_at"])

    return StreamingHttpResponse(
        stream(),
        content_type="text/plain; charset=utf-8"
    )


@api_view(["GET"])
def auth_user(request):
    if not request.user.is_authenticated:
        return Response({"is_auth": False}, status=401)
    return Response({
        "is_auth": True,
        "user": request.user.username
    })

@api_view(["POST"])
def Sign(request):
    user_serialize = UserSerializer(data=request.data)
    if user_serialize.is_valid(raise_exception=True):
        user = user_serialize.save()
        user_chats(request).filter(user_id=request.session.get("guest_id")).update(user=user)
        request.session.pop("guest_id", None)
        login(request, user)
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

        return response
