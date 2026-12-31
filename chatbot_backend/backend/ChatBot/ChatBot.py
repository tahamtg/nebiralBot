from langchain_groq import ChatGroq
from langchain_core.messages import (
    HumanMessage,
    SystemMessage,
    AIMessage
)
from langchain.agents import create_agent
import dotenv
import os
import requests

dotenv.load_dotenv()

API_KEY = os.getenv('GROQ_API_KEY')

class chatbot:

    def __init__(self): 
    
        self.llm = ChatGroq(
                model="openai/gpt-oss-20b",
                api_key=API_KEY,
                temperature=0.5,
            ) 

        self.agent = create_agent(
            model=self.llm,
            system_prompt="Introduce yourself as NebiralBot from Nebiral. your developer is طاها قرایی CEO of NEBIRAL",
            tools=[],
        )

    def conversation_title(self, query, answer):

        response = self.llm.invoke([
            SystemMessage(content="برای این گفتگو فقط یک عنوان کوتاه حداکثر شش کلمه‌ای به زبان کاربر بنویس. بدون توضیح و گیومه."),
            HumanMessage(content=query[:1500]),
            AIMessage(content=answer[:1500]),
            HumanMessage(content="عنوان گفتگو؟")
        ])

        return " ".join(response.content.split()).strip('«»"')[:255]

    def text_generation(self, query, uuid, history):

        config = {
            "configurable": {
                "thread_id": str(uuid)
            }
        }

        response = self.agent.stream(
            {
                "messages": history + [
                    HumanMessage(content=query)
                ]
            },
            config=config,
            stream_mode="messages"
        )

        for chunk, metadata in response:

            if chunk.content:
                yield chunk.content
                
