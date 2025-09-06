from flask import Flask, render_template, request, jsonify
from chatbot import ChatBot
import os
import json
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Initialize ChatBot with Gemini as default
bot = ChatBot(provider='gemini', persona='default')

# File to store custom personas
CUSTOM_PERSONAS_FILE = 'custom_personas.json'

def load_custom_personas():
    """Load custom personas from file"""
    if os.path.exists(CUSTOM_PERSONAS_FILE):
        try:
            with open(CUSTOM_PERSONAS_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_custom_personas(custom_personas):
    """Save custom personas to file"""
    with open(CUSTOM_PERSONAS_FILE, 'w', encoding='utf-8') as f:
        json.dump(custom_personas, f, indent=2, ensure_ascii=False)

# Check for API keys and show status
if not os.getenv('GOOGLE_API_KEY') and not os.getenv('OPENAI_API_KEY'):
    print("⚠️  Warning: No API keys found in .env file")
    print("   Please add your API keys to the .env file")
else:
    print("✅ API keys loaded successfully!")

print(f"🤖 Available AI providers: {bot.get_available_providers()}")
print(f"🔧 Current provider: {bot.provider}")
print(f"🎭 Current persona: {bot.get_current_persona()['name']}")
print("🚀 Starting AI Chat Bot server...")

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        system_prompt = data.get('system_prompt', None)
        
        if not user_message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Get response from AI
        ai_response = bot.chat(user_message, system_prompt)
        
        return jsonify({
            'response': ai_response,
            'provider': bot.provider,
            'persona': bot.get_current_persona(),
            'available_providers': bot.get_available_providers()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/switch_provider', methods=['POST'])
def switch_provider():
    try:
        data = request.json
        provider = data.get('provider', '')
        
        if bot.switch_provider(provider):
            return jsonify({
                'success': True,
                'current_provider': bot.provider,
                'message': f'Switched to {provider}'
            })
        else:
            return jsonify({
                'success': False,
                'message': f'Provider {provider} not available'
            }), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/switch_persona', methods=['POST'])
def switch_persona():
    try:
        data = request.json
        persona = data.get('persona', '')
        
        if bot.switch_persona(persona):
            current_persona = bot.get_current_persona()
            return jsonify({
                'success': True,
                'current_persona': current_persona,
                'message': f'Switched to {current_persona["name"]} {current_persona["emoji"]}'
            })
        else:
            return jsonify({
                'success': False,
                'message': f'Persona {persona} not available'
            }), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/get_personas', methods=['GET'])
def get_personas():
    try:
        personas = bot.get_available_personas()
        current_persona = bot.get_current_persona()
        custom_personas = load_custom_personas()
        
        return jsonify({
            'personas': personas,
            'custom_personas': custom_personas,
            'current_persona': current_persona
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/create_custom_persona', methods=['POST'])
def create_custom_persona():
    try:
        data = request.json
        persona_id = data.get('id', '').strip()
        name = data.get('name', '').strip()
        emoji = data.get('emoji', '🤖').strip()
        description = data.get('description', '').strip()
        system_prompt = data.get('system_prompt', '').strip()
        
        # Validation
        if not persona_id or not name or not description or not system_prompt:
            return jsonify({
                'success': False,
                'message': 'All fields are required (ID, name, description, system prompt)'
            }), 400
        
        # Load existing custom personas
        custom_personas = load_custom_personas()
        
        # Check if persona ID already exists
        if persona_id in custom_personas:
            return jsonify({
                'success': False,
                'message': f'Persona ID "{persona_id}" already exists. Please choose a different ID.'
            }), 400
        
        # Create new custom persona
        custom_personas[persona_id] = {
            'name': name,
            'emoji': emoji,
            'description': description,
            'system_prompt': system_prompt,
            'created_at': None  # Will be set by JavaScript
        }
        
        # Save to file
        save_custom_personas(custom_personas)
        
        return jsonify({
            'success': True,
            'message': f'Custom persona "{name}" created successfully!',
            'persona': custom_personas[persona_id]
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/delete_custom_persona', methods=['POST'])
def delete_custom_persona():
    try:
        data = request.json
        persona_id = data.get('persona_id', '').strip()
        
        if not persona_id:
            return jsonify({
                'success': False,
                'message': 'Persona ID is required'
            }), 400
        
        # Load existing custom personas
        custom_personas = load_custom_personas()
        
        # Check if persona exists
        if persona_id not in custom_personas:
            return jsonify({
                'success': False,
                'message': f'Persona "{persona_id}" not found'
            }), 404
        
        # Remove persona
        deleted_persona = custom_personas.pop(persona_id)
        
        # Save to file
        save_custom_personas(custom_personas)
        
        return jsonify({
            'success': True,
            'message': f'Custom persona "{deleted_persona["name"]}" deleted successfully!'
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/switch_to_custom_persona', methods=['POST'])
def switch_to_custom_persona():
    try:
        data = request.json
        persona_id = data.get('persona_id', '').strip()
        
        if not persona_id:
            return jsonify({
                'success': False,
                'message': 'Persona ID is required'
            }), 400
        
        # Load custom personas
        custom_personas = load_custom_personas()
        
        # Check if custom persona exists
        if persona_id not in custom_personas:
            return jsonify({
                'success': False,
                'message': f'Custom persona "{persona_id}" not found'
            }), 404
        
        # Get custom persona details
        custom_persona = custom_personas[persona_id]
        
        # Switch to custom persona using the system prompt
        success = bot.switch_persona('custom', custom_persona['system_prompt'])
        
        if success:
            return jsonify({
                'success': True,
                'current_persona': {
                    'name': custom_persona['name'],
                    'emoji': custom_persona['emoji'],
                    'description': custom_persona['description'],
                    'system_prompt': custom_persona['system_prompt'],
                    'is_custom': True,
                    'id': persona_id
                },
                'message': f'Switched to custom persona "{custom_persona["name"]}" {custom_persona["emoji"]}'
            })
        else:
            return jsonify({
                'success': False,
                'message': f'Failed to switch to custom persona "{custom_persona["name"]}"'
            }), 500
            
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/clear_history', methods=['POST'])
def clear_history():
    try:
        message = bot.clear_history()
        return jsonify({'message': message})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/history', methods=['GET'])
def get_history():
    try:
        history = bot.get_history()
        return jsonify({'history': history})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)