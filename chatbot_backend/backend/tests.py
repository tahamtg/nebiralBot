from django.test import TestCase, Client
from unittest.mock import patch


class ConversationTest(TestCase):

    @patch("backend.views.chatbot")
    def test_conversations(self, chatbot):
        bot = chatbot.return_value
        bot.text_generation.return_value = ["جو", "اب"]
        bot.conversation_title.return_value = "عنوان تست"
        url = "/chat/conversations/"

        def create():
            return self.client.post(url, {"new": True}, content_type="application/json").json()["thread_id"]

        first = create()
        second = create()
        self.assertNotEqual(first, second)

        def send():
            response = self.client.post(f"/chat/res_from_bot/{first}/", {"query": "سلام"}, content_type="application/json")
            self.assertEqual(b"".join(response.streaming_content).decode(), "جواب")

        send()
        recent = self.client.get(url).json()["conversations"]
        self.assertEqual(recent[0]["title"], "عنوان تست")
        self.assertEqual(recent[0]["thread_id"], first)
        self.assertEqual(self.client.get(f"{url}{second}/").json(), [])
        self.assertEqual(Client().get(f"{url}{first}/").status_code, 404)
        history = self.client.get(f"{url}{first}/").json()
        self.assertEqual(len(history), 2)
        send()
        self.assertEqual(bot.text_generation.call_args.args[2], history)
        bot.conversation_title.assert_called_once()
        self.client.post("/chat/sign/", {"username": "testuser", "password": "testpassword"}, content_type="application/json")
        self.assertEqual(len(self.client.get(url).json()["conversations"]), 2)
