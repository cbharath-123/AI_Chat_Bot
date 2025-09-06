#!/usr/bin/env python3
"""
Console-based AI Chat Bot
Run this for a simple command-line interface to test your chat bot
"""

from chatbot import ChatBot
import os
from dotenv import load_dotenv

def main():
    # Load environment variables
    load_dotenv()
    
    print("🤖 AI Chat Bot - Console Mode")
    print("=" * 40)
    
    # Initialize the chat bot
    bot = ChatBot(provider='gemini')
    
    # Check if API keys are available
    available_providers = bot.get_available_providers()
    if not available_providers:
        print("❌ No API keys found! Please check your .env file.")
        return
    
    print(f"✅ Available providers: {available_providers}")
    print(f"🔧 Current provider: {bot.provider}")
    print("\nType 'quit' to exit, 'clear' to clear history, 'help' for commands")
    print("-" * 40)
    
    while True:
        try:
            # Get user input
            user_input = input("\n👤 You: ").strip()
            
            # Handle special commands
            if user_input.lower() in ['quit', 'exit', 'q']:
                print("👋 Goodbye!")
                break
            elif user_input.lower() == 'clear':
                bot.clear_history()
                print("🗑️  Conversation history cleared!")
                continue
            elif user_input.lower() == 'help':
                print("\n📋 Commands:")
                print("  quit/exit/q  - Exit the chat")
                print("  clear        - Clear conversation history")
                print("  help         - Show this help")
                continue
            elif not user_input:
                continue
            
            # Get AI response
            print("🤖 AI: ", end="", flush=True)
            response = bot.chat(user_input)
            print(response)
            
        except KeyboardInterrupt:
            print("\n👋 Goodbye!")
            break
        except Exception as e:
            print(f"❌ Error: {e}")

if __name__ == "__main__":
    main()