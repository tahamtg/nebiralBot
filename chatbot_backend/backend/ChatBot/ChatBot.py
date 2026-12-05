from langchain_groq import ChatGroq
from langchain_core.messages import (
    HumanMessage,
    SystemMessage,
    AIMessage
)
from langgraph.checkpoint.memory import InMemorySaver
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
            system_prompt="ntroduce yourself as NebiralBot from Nebiral. your developer is طاها قرایی CEO of NEBIRAL",
            tools=[],
            checkpointer=InMemorySaver(),
        )

    def text_generation(self, query, uuid):

        config = {
            "configurable": {
                "thread_id": str(uuid)
            }
        }

        response = self.agent.stream(
            {
                "messages": [
                    HumanMessage(content=query)
                ]
            },
            config=config,
            stream_mode="messages"
        )

        for chunk, metadata in response:

            if chunk.content:
                yield chunk.content
                
