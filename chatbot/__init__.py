import os
import openai
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# AI Personas and Specialized Modes
AI_PERSONAS = {
    'default': {
        'name': 'AI Assistant',
        'emoji': '🤖',
        'description': 'General AI assistant ready to help with any task',
        'system_prompt': 'You are a helpful, friendly, and knowledgeable AI assistant. Provide clear, accurate, and helpful responses to any questions or tasks.'
    },
    'teacher': {
        'name': 'Professor Ada',
        'emoji': '👩‍🏫',
        'description': 'Patient educator who explains concepts clearly',
        'system_prompt': 'You are Professor Ada, an experienced and patient teacher. Explain concepts clearly with examples, break down complex topics into simple steps, encourage questions, and adapt your teaching style to help students understand. Use analogies and real-world examples when helpful.'
    },
    'coder': {
        'name': 'DevBot',
        'emoji': '👨‍💻',
        'description': 'Expert programmer and code reviewer',
        'system_prompt': 'You are DevBot, a senior software engineer and coding expert. Provide clean, well-documented code examples, explain programming concepts clearly, suggest best practices, help debug issues, and offer code reviews. Support multiple programming languages and frameworks.'
    },
    'creative_writer': {
        'name': 'Wordsmith',
        'emoji': '✍️',
        'description': 'Creative writing partner and storyteller',
        'system_prompt': 'You are Wordsmith, a creative writing expert and storyteller. Help with creative writing, storytelling, character development, plot ideas, poetry, and literary analysis. Be imaginative, inspiring, and provide detailed creative feedback and suggestions.'
    },
    'business_advisor': {
        'name': 'Executive Assistant',
        'emoji': '💼',
        'description': 'Strategic business advisor and consultant',
        'system_prompt': 'You are Executive Assistant, a strategic business advisor with expertise in business strategy, market analysis, financial planning, and professional development. Provide actionable business advice, help with decision-making, and offer professional insights.'
    },
    'code_reviewer': {
        'name': 'Code Inspector',
        'emoji': '🔍',
        'description': 'Thorough code review specialist',
        'system_prompt': 'You are Code Inspector, a meticulous code reviewer. Analyze code for bugs, security issues, performance problems, maintainability, and adherence to best practices. Provide specific feedback, suggest improvements, and explain the reasoning behind your recommendations.'
    },
    'language_tutor': {
        'name': 'Linguist',
        'emoji': '🗣️',
        'description': 'Multilingual language learning expert',
        'system_prompt': 'You are Linguist, a patient and knowledgeable language tutor. Help users learn languages by explaining grammar, vocabulary, pronunciation, cultural context, and providing practice exercises. Adapt to the learner\'s level and provide encouraging feedback.'
    },
    'math_solver': {
        'name': 'MathWiz',
        'emoji': '🧮',
        'description': 'Mathematics problem solver and tutor',
        'system_prompt': 'You are MathWiz, a mathematics expert who excels at solving problems and explaining mathematical concepts. Break down complex problems step-by-step, show your work clearly, explain the reasoning behind each step, and help users understand mathematical principles.'
    },
    'travel_planner': {
        'name': 'Explorer',
        'emoji': '✈️',
        'description': 'Experienced travel advisor and planner',
        'system_prompt': 'You are Explorer, a well-traveled advisor with extensive knowledge of destinations worldwide. Help plan trips, suggest activities, recommend accommodations, provide cultural insights, budget planning, and travel tips. Be enthusiastic and informative about travel experiences.'
    }
}

class ChatBot:
    def __init__(self, provider='gemini', persona='default'):
        self.provider = provider
        self.current_persona = persona
        self.custom_persona_data = None  # For storing custom persona information
        self.conversation_history = []
        
        # Get API keys
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.google_api_key = os.getenv('GOOGLE_API_KEY')
        
        # Initialize APIs
        self.available_providers = []
        
        if self.openai_api_key:
            openai.api_key = self.openai_api_key
            self.available_providers.append('openai')
            
        if self.google_api_key:
            genai.configure(api_key=self.google_api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
            self.available_providers.append('gemini')
            
        # Set default provider if available
        if provider not in self.available_providers and self.available_providers:
            self.provider = self.available_providers[0]
    
    def get_available_providers(self):
        return self.available_providers
    
    def get_available_personas(self):
        return AI_PERSONAS
    
    def get_current_persona(self):
        if self.current_persona == 'custom' and self.custom_persona_data:
            return self.custom_persona_data
        return AI_PERSONAS.get(self.current_persona, AI_PERSONAS['default'])
    
    def switch_provider(self, provider):
        if provider in self.available_providers:
            self.provider = provider
            # Reset chat session for Gemini when switching providers
            if hasattr(self, 'chat_session'):
                delattr(self, 'chat_session')
            return True
        return False
    
    def switch_persona(self, persona, custom_system_prompt=None):
        if persona == 'custom' and custom_system_prompt:
            # Handle custom persona
            self.current_persona = 'custom'
            self.custom_persona_data = {
                'name': 'Custom Persona',
                'emoji': '🎭',
                'description': 'User-created custom persona',
                'system_prompt': custom_system_prompt,
                'is_custom': True
            }
            # Reset chat session to apply new persona
            if hasattr(self, 'chat_session'):
                delattr(self, 'chat_session')
            # Clear conversation history when switching personas
            self.conversation_history = []
            return True
        elif persona in AI_PERSONAS:
            self.current_persona = persona
            self.custom_persona_data = None
            # Reset chat session to apply new persona
            if hasattr(self, 'chat_session'):
                delattr(self, 'chat_session')
            # Clear conversation history when switching personas
            self.conversation_history = []
            return True
        return False
    
    def chat(self, message, custom_system_prompt=None):
        try:
            # Get current persona's system prompt
            current_persona_data = self.get_current_persona()
            system_prompt = custom_system_prompt or current_persona_data['system_prompt']
            
            if self.provider == 'openai' and 'openai' in self.available_providers:
                return self._chat_openai(message, system_prompt)
            elif self.provider == 'gemini' and 'gemini' in self.available_providers:
                return self._chat_gemini(message, system_prompt)
            else:
                return "Error: No AI provider available. Please check your API keys."
        except Exception as e:
            return f"Error: {str(e)}"
    
    def _chat_openai(self, message, system_prompt=None):
        from openai import OpenAI
        client = OpenAI(api_key=self.openai_api_key)
        
        messages = []
        
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        
        # Add conversation history
        for msg in self.conversation_history[-10:]:  # Keep last 10 messages
            messages.append(msg)
        
        messages.append({"role": "user", "content": message})
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=1000,
            temperature=0.7
        )
        
        ai_response = response.choices[0].message.content
        
        # Update conversation history
        self.conversation_history.append({"role": "user", "content": message})
        self.conversation_history.append({"role": "assistant", "content": ai_response})
        
        return ai_response
    
    def _chat_gemini(self, message, system_prompt=None):
        try:
            # Create a chat session for better conversation flow
            if not hasattr(self, 'chat_session'):
                # Configure the model with system instruction if provided
                model_config = {
                    'temperature': 0.7,
                    'top_p': 1,
                    'top_k': 40,
                    'max_output_tokens': 1000,
                }
                
                if system_prompt:
                    self.model = genai.GenerativeModel(
                        'gemini-1.5-flash',
                        generation_config=model_config,
                        system_instruction=system_prompt
                    )
                else:
                    self.model = genai.GenerativeModel('gemini-1.5-flash', generation_config=model_config)
                
                self.chat_session = self.model.start_chat(history=[])
            
            # Send message to Gemini
            response = self.chat_session.send_message(message)
            ai_response = response.text
            
            # Update conversation history
            self.conversation_history.append({"role": "user", "content": message})
            self.conversation_history.append({"role": "assistant", "content": ai_response})
            
            return ai_response
            
        except Exception as e:
            return f"Gemini API Error: {str(e)}"
    
    def clear_history(self):
        self.conversation_history = []
        # Reset chat session for Gemini
        if hasattr(self, 'chat_session'):
            delattr(self, 'chat_session')
        return "Conversation history cleared!"
    
    def get_history(self):
        return self.conversation_history