// Enhanced AI Chat Bot Frontend JavaScript with Personas and Custom Personas

let conversationHistory = [];
let currentProvider = 'gemini';
let currentPersona = 'default';
let currentTheme = 'light';
let searchHistory = [];
let availablePersonas = {};
let customPersonas = {};
let currentCustomPersona = null;

// DOM Elements
const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const clearButton = document.getElementById('clear-button');
const providerSelect = document.getElementById('provider-select');
const themeToggle = document.getElementById('theme-toggle');
const searchButton = document.getElementById('search-button');
const exportButton = document.getElementById('export-button');
const personaButton = document.getElementById('persona-button');
const searchPanel = document.getElementById('search-panel');
const personaPanel = document.getElementById('persona-panel');
const searchInput = document.getElementById('search-input');
const closeSearch = document.getElementById('close-search');
const closePersona = document.getElementById('close-persona');
const searchResults = document.getElementById('search-results');
const personaGrid = document.getElementById('persona-grid');
const customPersonaGrid = document.getElementById('custom-persona-grid');
const typingIndicator = document.getElementById('typing-indicator');
const characterCounter = document.getElementById('character-counter');
const charCount = document.getElementById('char-count');
const exportModal = document.getElementById('export-modal');
const closeModal = document.getElementById('close-modal');
const inputSuggestions = document.getElementById('input-suggestions');

// Persona elements
const currentPersonaEmoji = document.getElementById('current-persona-emoji');
const currentPersonaName = document.getElementById('current-persona-name');

// Custom Persona Modal elements
const customPersonaModal = document.getElementById('custom-persona-modal');
const createPersonaButton = document.getElementById('create-persona-button');
const closeCustomPersona = document.getElementById('close-custom-persona');
const cancelCustomPersona = document.getElementById('cancel-custom-persona');
const customPersonaForm = document.getElementById('custom-persona-form');

// Quick suggestions for different personas
const personaSuggestions = {
    'default': ['Help me with...', 'What can you do?', 'Explain something'],
    'teacher': ['Explain this concept', 'Help me understand', 'What is the difference between'],
    'coder': ['Review my code', 'Help me debug', 'Best practices for', 'Write a function to'],
    'creative_writer': ['Help me write a story', 'Generate character ideas', 'Improve this text'],
    'business_advisor': ['Business strategy for', 'Market analysis', 'How to improve'],
    'code_reviewer': ['Review this code', 'Security issues in', 'Performance optimization'],
    'language_tutor': ['Translate this', 'Grammar check', 'Practice conversation'],
    'math_solver': ['Solve this problem', 'Explain this equation', 'Step-by-step solution'],
    'travel_planner': ['Plan a trip to', 'Best places to visit', 'Travel budget for']
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎭 Enhanced AI Chat Bot with Personas initialized');
    initializeTheme();
    loadPersonas();
    loadProviders();
    loadSearchHistory();
    addWelcomeMessage();
    updateCharacterCounter(); // Initialize character counter
    
    // Event listeners
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', handleInputKeypress);
    messageInput.addEventListener('input', handleInputChange);
    messageInput.addEventListener('focus', showSuggestions);
    messageInput.addEventListener('blur', hideSuggestionsDelayed);
    clearButton.addEventListener('click', clearHistory);
    themeToggle.addEventListener('click', toggleTheme);
    searchButton.addEventListener('click', toggleSearchPanel);
    exportButton.addEventListener('click', showExportModal);
    personaButton.addEventListener('click', togglePersonaPanel);
    closeSearch.addEventListener('click', hideSearchPanel);
    closePersona.addEventListener('click', hidePersonaPanel);
    searchInput.addEventListener('input', performSearch);
    closeModal.addEventListener('click', hideExportModal);
    
    // Export buttons
    document.getElementById('export-txt').addEventListener('click', () => exportChat('txt'));
    document.getElementById('export-json').addEventListener('click', () => exportChat('json'));
    document.getElementById('export-html').addEventListener('click', () => exportChat('html'));
    
    // Custom Persona Event Listeners
    if (createPersonaButton) {
        createPersonaButton.addEventListener('click', showCreatePersonaModal);
    }
    if (closeCustomPersona) {
        closeCustomPersona.addEventListener('click', hideCreatePersonaModal);
    }
    if (cancelCustomPersona) {
        cancelCustomPersona.addEventListener('click', hideCreatePersonaModal);
    }
    if (customPersonaForm) {
        customPersonaForm.addEventListener('submit', handleCustomPersonaSubmit);
    }
    
    if (providerSelect) {
        providerSelect.addEventListener('change', switchProvider);
    }

    // Close modals when clicking outside
    exportModal.addEventListener('click', function(e) {
        if (e.target === exportModal) hideExportModal();
    });
    
    if (customPersonaModal) {
        customPersonaModal.addEventListener('click', function(e) {
            if (e.target === customPersonaModal) hideCreatePersonaModal();
        });
    }
});

// Persona Management
async function loadPersonas() {
    try {
        const response = await fetch('/get_personas');
        const data = await response.json();
        
        if (data.personas) {
            availablePersonas = data.personas;
            customPersonas = data.custom_personas || {};
            updatePersonaGrid();
            updateCustomPersonaGrid();
            updateCurrentPersonaDisplay(data.current_persona);
        }
    } catch (error) {
        console.error('Error loading personas:', error);
    }
}

function updatePersonaGrid() {
    personaGrid.innerHTML = '';
    
    Object.keys(availablePersonas).forEach(personaKey => {
        const persona = availablePersonas[personaKey];
        const personaCard = document.createElement('div');
        const isActive = (currentPersona === personaKey) || (currentPersona === 'custom' && !currentCustomPersona);
        personaCard.className = `persona-card ${isActive ? 'active' : ''}`;
        personaCard.setAttribute('data-persona', personaKey);
        
        // Get specialties based on persona type
        const specialties = getPersonaSpecialties(personaKey);
        
        personaCard.innerHTML = `
            <div class="persona-emoji">${persona.emoji}</div>
            <div class="persona-name">${persona.name}</div>
            <div class="persona-description">${persona.description}</div>
            <div class="persona-specialties">
                ${specialties.map(spec => `<span class="specialty-tag">${spec}</span>`).join('')}
            </div>
        `;
        
        personaCard.addEventListener('click', () => switchPersona(personaKey));
        personaGrid.appendChild(personaCard);
    });
}

function getPersonaSpecialties(personaKey) {
    const specialtyMap = {
        'default': ['General Help', 'Q&A', 'Assistance'],
        'teacher': ['Education', 'Explanations', 'Tutoring'],
        'coder': ['Programming', 'Debugging', 'Code Review'],
        'creative_writer': ['Writing', 'Stories', 'Creativity'],
        'business_advisor': ['Strategy', 'Analysis', 'Planning'],
        'code_reviewer': ['Code Quality', 'Security', 'Best Practices'],
        'language_tutor': ['Languages', 'Translation', 'Grammar'],
        'math_solver': ['Mathematics', 'Problem Solving', 'Equations'],
        'travel_planner': ['Travel', 'Destinations', 'Planning']
    };
    return specialtyMap[personaKey] || ['General'];
}

function updateCustomPersonaGrid() {
    customPersonaGrid.innerHTML = '';
    
    if (Object.keys(customPersonas).length === 0) {
        customPersonaGrid.innerHTML = `
            <div class="no-custom-personas">
                <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fas fa-magic" style="font-size: 2em; margin-bottom: 15px; opacity: 0.5;"></i>
                    <p>No custom personas yet.</p>
                    <p style="font-size: 0.9em;">Create your first custom AI persona!</p>
                </div>
            </div>
        `;
        return;
    }
    
    Object.keys(customPersonas).forEach(personaId => {
        const persona = customPersonas[personaId];
        const personaCard = document.createElement('div');
        personaCard.className = `custom-persona-card ${(currentCustomPersona && currentCustomPersona.id === personaId) ? 'active' : ''}`;
        personaCard.setAttribute('data-persona-id', personaId);
        
        personaCard.innerHTML = `
            <div class="persona-emoji">${persona.emoji}</div>
            <div class="persona-name">${persona.name}</div>
            <div class="persona-description">${persona.description}</div>
            <div class="custom-persona-actions">
                <button class="persona-action-btn delete" onclick="deleteCustomPersona('${personaId}')" title="Delete Persona">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        personaCard.addEventListener('click', (e) => {
            if (!e.target.closest('.custom-persona-actions')) {
                switchToCustomPersona(personaId);
            }
        });
        
        customPersonaGrid.appendChild(personaCard);
    });
}

function togglePersonaPanel() {
    personaPanel.classList.toggle('hidden');
    if (!personaPanel.classList.contains('hidden')) {
        personaButton.classList.add('persona-active');
    } else {
        personaButton.classList.remove('persona-active');
    }
}

function hidePersonaPanel() {
    personaPanel.classList.add('hidden');
    personaButton.classList.remove('persona-active');
}

async function switchPersona(personaKey) {
    if (personaKey === currentPersona) return;
    
    try {
        // Add switching animation
        document.body.classList.add('persona-switching');
        
        const response = await fetch('/switch_persona', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ persona: personaKey })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentPersona = personaKey;
            updateCurrentPersonaDisplay(data.current_persona);
            updatePersonaGrid();
            hidePersonaPanel();
            
            // Add persona switch message
            addPersonaSwitchMessage(data.current_persona);
            
            // Update suggestions
            updateSuggestions();
            
            // Success animation
            document.body.classList.remove('persona-switching');
            document.body.classList.add('persona-switch-complete');
            setTimeout(() => {
                document.body.classList.remove('persona-switch-complete');
            }, 600);
            
        } else {
            addErrorMessage(data.message || 'Failed to switch persona');
        }
        
    } catch (error) {
        console.error('Error switching persona:', error);
        addErrorMessage('Error switching persona');
    } finally {
        document.body.classList.remove('persona-switching');
    }
}

function updateCurrentPersonaDisplay(persona) {
    if (currentPersonaEmoji && currentPersonaName && persona) {
        currentPersonaEmoji.textContent = persona.emoji;
        currentPersonaName.textContent = persona.name;
        
        // Update page title
        document.title = `${persona.emoji} ${persona.name} - AI Chat Bot`;
    }
}

function addPersonaSwitchMessage(persona) {
    const switchMessage = `🎭 Switched to ${persona.name} ${persona.emoji}! ${persona.description}`;
    addBotMessage(switchMessage, true);
}

// Custom Persona Functions
async function switchToCustomPersona(personaId) {
    try {
        // Add switching animation
        document.body.classList.add('persona-switching');
        
        const response = await fetch('/switch_to_custom_persona', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ persona_id: personaId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentPersona = 'custom';
            currentCustomPersona = data.current_persona;
            currentCustomPersona.id = personaId;
            
            updateCurrentPersonaDisplay(data.current_persona);
            updatePersonaGrid();
            updateCustomPersonaGrid();
            hidePersonaPanel();
            
            // Add persona switch message
            addPersonaSwitchMessage(data.current_persona);
            
        } else {
            addErrorMessage(data.message || 'Failed to switch to custom persona');
        }
        
    } catch (error) {
        console.error('Error switching to custom persona:', error);
        addErrorMessage('Error switching to custom persona');
    } finally {
        document.body.classList.remove('persona-switching');
    }
}

async function deleteCustomPersona(personaId) {
    if (!confirm(`Are you sure you want to delete this custom persona? This action cannot be undone.`)) {
        return;
    }
    
    try {
        const response = await fetch('/delete_custom_persona', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ persona_id: personaId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Remove from local storage
            delete customPersonas[personaId];
            
            // If we're currently using this persona, switch back to default
            if (currentCustomPersona && currentCustomPersona.id === personaId) {
                await switchPersona('default');
            }
            
            updateCustomPersonaGrid();
            addSuccessMessage(data.message);
            
        } else {
            addErrorMessage(data.message || 'Failed to delete custom persona');
        }
        
    } catch (error) {
        console.error('Error deleting custom persona:', error);
        addErrorMessage('Error deleting custom persona');
    }
}

function showCreatePersonaModal() {
    customPersonaModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    // Focus on first input
    document.getElementById('persona-id').focus();
}

function hideCreatePersonaModal() {
    customPersonaModal.classList.add('hidden');
    document.body.style.overflow = '';
    
    // Clear form
    customPersonaForm.reset();
    document.getElementById('persona-emoji').value = '🎭';
}

async function createCustomPersona(personaData) {
    try {
        const response = await fetch('/create_custom_persona', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...personaData,
                created_at: new Date().toISOString()
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Add to local storage
            customPersonas[personaData.id] = data.persona;
            
            updateCustomPersonaGrid();
            hideCreatePersonaModal();
            addSuccessMessage(data.message);
            
        } else {
            addErrorMessage(data.message || 'Failed to create custom persona');
        }
        
    } catch (error) {
        console.error('Error creating custom persona:', error);
        addErrorMessage('Error creating custom persona');
    }
}

function addWelcomeMessage() {
    const welcomeMsg = "Hello! I'm your AI assistant. Click the 🎭 button to choose different AI personalities like Teacher, Coder, Creative Writer, and more!";
    addBotMessage(welcomeMsg);
}

// Enhanced Input Suggestions
function showSuggestions() {
    const suggestions = personaSuggestions[currentPersona] || personaSuggestions['default'];
    inputSuggestions.innerHTML = '';
    
    suggestions.forEach(suggestion => {
        const btn = document.createElement('button');
        btn.className = 'suggestion-btn';
        btn.textContent = suggestion;
        btn.addEventListener('mousedown', (e) => {
            e.preventDefault(); // Prevent blur
            messageInput.value = suggestion;
            adjustTextareaHeight();
            messageInput.focus();
            hideSuggestions();
        });
        inputSuggestions.appendChild(btn);
    });
    
    inputSuggestions.classList.add('show');
}

function hideSuggestions() {
    inputSuggestions.classList.remove('show');
}

function hideSuggestionsDelayed() {
    setTimeout(hideSuggestions, 200);
}

function updateSuggestions() {
    if (inputSuggestions.classList.contains('show')) {
        showSuggestions();
    }
}

function handleInputChange() {
    adjustTextareaHeight();
    updateCharacterCounter();
    // Hide suggestions when user starts typing
    if (messageInput.value.trim()) {
        hideSuggestions();
    }
}

// Character Counter Functions
function updateCharacterCounter() {
    const text = messageInput.value;
    const count = text.length;
    
    charCount.textContent = count;
    
    // Add visual feedback for different character ranges
    characterCounter.classList.remove('warning', 'danger');
    
    if (count > 2000) {
        characterCounter.classList.add('danger');
        characterCounter.title = 'Very long message - consider breaking it down';
    } else if (count > 1500) {
        characterCounter.classList.add('warning');
        characterCounter.title = 'Long message';
    } else if (count > 0) {
        characterCounter.title = `${count} characters typed`;
    } else {
        characterCounter.title = 'Character counter';
    }
}

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('chatbot-theme') || 'light';
    setTheme(savedTheme);
}

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.body.className = `${theme}-theme theme-transition`;
    
    // Update theme toggle icon
    const themeIcon = themeToggle.querySelector('i');
    themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    
    // Save theme preference
    localStorage.setItem('chatbot-theme', theme);
    
    // Remove transition class after animation
    setTimeout(() => {
        document.body.classList.remove('theme-transition');
    }, 300);
}

// Enhanced Message Handling
function handleInputKeypress(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

function adjustTextareaHeight() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
}

// Enhanced Send Message with Better Animations
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Disable send button and hide suggestions
    sendButton.disabled = true;
    hideSuggestions();
    
    // Add user message to chat
    addUserMessage(message);
    messageInput.value = '';
    adjustTextareaHeight();
    updateCharacterCounter(); // Reset character counter
    
    // Add to search history
    addToSearchHistory(message, 'user');
    
    // Show enhanced typing indicator
    showTypingIndicator();
    
    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        hideTypingIndicator();
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            addErrorMessage(data.error);
        } else {
            addBotMessage(data.response);
            addToSearchHistory(data.response, 'bot');
            currentProvider = data.provider || currentProvider;
            
            // Update current persona if returned
            if (data.persona) {
                updateCurrentPersonaDisplay(data.persona);
            }
            
            // Success flash animation
            chatContainer.classList.add('success-flash');
            setTimeout(() => chatContainer.classList.remove('success-flash'), 500);
        }
        
    } catch (error) {
        hideTypingIndicator();
        console.error('Chat error:', error);
        addErrorMessage(`Network error: ${error.message}`);
    } finally {
        sendButton.disabled = false;
    }
}

// Enhanced Message Creation with Personas
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="message-content">
            <strong>You:</strong> ${escapeHtml(message)}
        </div>
        <div class="message-timestamp">${getCurrentTimestamp()}</div>
    `;
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Store in conversation history
    conversationHistory.push({
        type: 'user',
        content: message,
        timestamp: new Date().toISOString()
    });
}

function addBotMessage(message, isSystemMessage = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message bot-message ${isSystemMessage ? 'system-message' : ''}`;
    const messageId = 'msg-' + Date.now();
    
    // Get current persona emoji
    const personaEmoji = availablePersonas[currentPersona]?.emoji || '🤖';
    const personaName = availablePersonas[currentPersona]?.name || 'AI Assistant';
    
    messageDiv.setAttribute('data-message-id', messageId);
    messageDiv.setAttribute('data-persona-emoji', personaEmoji);
    
    messageDiv.innerHTML = `
        ${!isSystemMessage ? `<div class="persona-indicator">${personaName}</div>` : ''}
        <div class="message-content">
            <strong>${personaName}:</strong> ${escapeHtml(message)}
        </div>
        ${!isSystemMessage ? `
        <div class="message-reactions">
            <button class="reaction-btn" onclick="reactToMessage('${messageId}', 'like')" title="Like">
                <i class="fas fa-thumbs-up"></i>
            </button>
            <button class="reaction-btn" onclick="reactToMessage('${messageId}', 'dislike')" title="Dislike">
                <i class="fas fa-thumbs-down"></i>
            </button>
            <button class="reaction-btn" onclick="copyMessage('${messageId}')" title="Copy">
                <i class="fas fa-copy"></i>
            </button>
        </div>` : ''}
        <div class="message-timestamp">${getCurrentTimestamp()}</div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Store in conversation history
    conversationHistory.push({
        type: 'bot',
        content: message,
        persona: currentPersona,
        timestamp: new Date().toISOString(),
        messageId: messageId
    });
}

function addErrorMessage(error) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message error-message';
    messageDiv.innerHTML = `<strong>Error:</strong> ${escapeHtml(error)}`;
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Message Reactions (keeping existing functionality)
function reactToMessage(messageId, reaction) {
    const messageDiv = document.querySelector(`[data-message-id="${messageId}"]`);
    const reactionBtn = messageDiv.querySelector(`.reaction-btn[onclick*="${reaction}"]`);
    
    // Toggle reaction
    reactionBtn.classList.toggle('active');
    
    // Visual feedback
    reactionBtn.style.transform = 'scale(1.2)';
    setTimeout(() => {
        reactionBtn.style.transform = 'scale(1)';
    }, 200);
    
    // Store reaction (could be sent to server)
    console.log(`Reacted with ${reaction} to message ${messageId}`);
}

function copyMessage(messageId) {
    const messageDiv = document.querySelector(`[data-message-id="${messageId}"]`);
    const messageContent = messageDiv.querySelector('.message-content').textContent.split(': ')[1];
    
    navigator.clipboard.writeText(messageContent).then(() => {
        // Visual feedback
        const copyBtn = messageDiv.querySelector('.reaction-btn[onclick*="copy"]');
        const originalIcon = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i>';
        copyBtn.classList.add('active');
        
        setTimeout(() => {
            copyBtn.innerHTML = originalIcon;
            copyBtn.classList.remove('active');
        }, 1500);
    });
}

// Enhanced Typing Indicator
function showTypingIndicator() {
    const personaName = availablePersonas[currentPersona]?.name || 'AI';
    typingIndicator.querySelector('.typing-text').textContent = `${personaName} is typing...`;
    typingIndicator.classList.remove('hidden');
    scrollToBottom();
}

function hideTypingIndicator() {
    typingIndicator.classList.add('hidden');
}

// Search Functionality (keeping existing functionality)
function toggleSearchPanel() {
    searchPanel.classList.toggle('hidden');
    if (!searchPanel.classList.contains('hidden')) {
        searchInput.focus();
        displaySearchHistory();
    }
}

function hideSearchPanel() {
    searchPanel.classList.add('hidden');
    searchInput.value = '';
    searchResults.innerHTML = '';
}

function addToSearchHistory(message, type) {
    searchHistory.push({
        content: message,
        type: type,
        persona: currentPersona,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 50 items
    if (searchHistory.length > 50) {
        searchHistory = searchHistory.slice(-50);
    }
    
    saveSearchHistory();
}

function performSearch() {
    const query = searchInput.value.toLowerCase().trim();
    searchResults.innerHTML = '';
    
    if (!query) {
        displaySearchHistory();
        return;
    }
    
    const results = searchHistory.filter(item => 
        item.content.toLowerCase().includes(query)
    ).slice(-10);
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-result-item">No results found</div>';
        return;
    }
    
    results.reverse().forEach(item => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result-item';
        const personaEmoji = availablePersonas[item.persona]?.emoji || '🤖';
        
        resultDiv.innerHTML = `
            <div style="font-weight: bold; color: ${item.type === 'user' ? '#007AFF' : '#666'}">
                ${item.type === 'user' ? 'You' : personaEmoji + ' AI'}:
            </div>
            <div>${escapeHtml(item.content.substring(0, 100))}${item.content.length > 100 ? '...' : ''}</div>
            <div style="font-size: 0.8em; color: #999; margin-top: 5px;">
                ${formatTimestamp(item.timestamp)}
            </div>
        `;
        searchResults.appendChild(resultDiv);
    });
}

function displaySearchHistory() {
    searchResults.innerHTML = '';
    const recentItems = searchHistory.slice(-10).reverse();
    
    recentItems.forEach(item => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result-item';
        const personaEmoji = availablePersonas[item.persona]?.emoji || '🤖';
        
        resultDiv.innerHTML = `
            <div style="font-weight: bold; color: ${item.type === 'user' ? '#007AFF' : '#666'}">
                ${item.type === 'user' ? 'You' : personaEmoji + ' AI'}:
            </div>
            <div>${escapeHtml(item.content.substring(0, 100))}${item.content.length > 100 ? '...' : ''}</div>
        `;
        searchResults.appendChild(resultDiv);
    });
}

function loadSearchHistory() {
    const saved = localStorage.getItem('chatbot-search-history');
    if (saved) {
        searchHistory = JSON.parse(saved);
    }
}

function saveSearchHistory() {
    localStorage.setItem('chatbot-search-history', JSON.stringify(searchHistory));
}

// Export Functionality (keeping existing functionality with persona info)
function showExportModal() {
    exportModal.classList.remove('hidden');
}

function hideExportModal() {
    exportModal.classList.add('hidden');
}

function exportChat(format) {
    let content = '';
    let filename = `chat-export-${new Date().toISOString().split('T')[0]}`;
    let mimeType = 'text/plain';
    
    switch (format) {
        case 'txt':
            content = conversationHistory.map(msg => {
                const persona = msg.persona ? availablePersonas[msg.persona]?.name || 'AI' : 'AI';
                return `[${formatTimestamp(msg.timestamp)}] ${msg.type === 'user' ? 'You' : persona}: ${msg.content}`;
            }).join('\n\n');
            filename += '.txt';
            mimeType = 'text/plain';
            break;
            
        case 'json':
            content = JSON.stringify(conversationHistory, null, 2);
            filename += '.json';
            mimeType = 'application/json';
            break;
            
        case 'html':
            content = generateHTMLExport();
            filename += '.html';
            mimeType = 'text/html';
            break;
    }
    
    downloadFile(content, filename, mimeType);
    hideExportModal();
    
    // Show success message
    addBotMessage(`✅ Chat exported successfully as ${format.toUpperCase()}!`, true);
}

function generateHTMLExport() {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chat Export - ${new Date().toLocaleDateString()}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .message { margin: 10px 0; padding: 10px; border-radius: 10px; }
        .user { background: #e3f2fd; text-align: right; }
        .bot { background: #f5f5f5; }
        .timestamp { font-size: 0.8em; color: #666; margin-top: 5px; }
        .persona { font-weight: bold; color: #007AFF; }
    </style>
</head>
<body>
    <h1>🎭 AI Chat Bot - Conversation Export</h1>
    <p>Exported on: ${new Date().toLocaleString()}</p>
    <hr>
    ${conversationHistory.map(msg => {
        const persona = msg.persona ? availablePersonas[msg.persona]?.name || 'AI Bot' : 'AI Bot';
        const emoji = msg.persona ? availablePersonas[msg.persona]?.emoji || '🤖' : '🤖';
        return `
        <div class="message ${msg.type}">
            ${msg.type === 'bot' ? `<div class="persona">${emoji} ${persona}:</div>` : '<strong>You:</strong> '}
            ${escapeHtml(msg.content)}
            <div class="timestamp">${formatTimestamp(msg.timestamp)}</div>
        </div>
    `;}).join('')}
</body>
</html>`;
    return html;
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Clear conversation history with confirmation
async function clearHistory() {
    if (!confirm('Are you sure you want to clear the conversation history? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch('/clear_history', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (response.ok) {
            chatContainer.innerHTML = '';
            conversationHistory = [];
            addWelcomeMessage();
        } else {
            console.error('Failed to clear history');
        }
        
    } catch (error) {
        console.error('Error clearing history:', error);
    }
}

// Load available providers
async function loadProviders() {
    try {
        updateProviderSelect(['gemini']);
    } catch (error) {
        console.error('Error loading providers:', error);
    }
}

// Update provider select dropdown
function updateProviderSelect(providers) {
    if (!providerSelect) return;
    
    providerSelect.innerHTML = '';
    providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider;
        option.textContent = provider.charAt(0).toUpperCase() + provider.slice(1);
        if (provider === currentProvider) {
            option.selected = true;
        }
        providerSelect.appendChild(option);
    });
}

// Switch AI provider
async function switchProvider() {
    const newProvider = providerSelect.value;
    
    try {
        const response = await fetch('/switch_provider', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ provider: newProvider })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentProvider = data.current_provider;
            addBotMessage(`✅ Switched to ${currentProvider.charAt(0).toUpperCase() + currentProvider.slice(1)} AI`, true);
        } else {
            addErrorMessage(data.message || 'Failed to switch provider');
            providerSelect.value = currentProvider;
        }
        
    } catch (error) {
        console.error('Error switching provider:', error);
        addErrorMessage('Error switching provider');
        providerSelect.value = currentProvider;
    }
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function getCurrentTimestamp() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatTimestamp(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('chatbot-theme') || 'light';
    setTheme(savedTheme);
}

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.body.className = `${theme}-theme theme-transition`;
    
    // Update theme toggle icon
    const themeIcon = themeToggle.querySelector('i');
    themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    
    // Save theme preference
    localStorage.setItem('chatbot-theme', theme);
    
    // Remove transition class after animation
    setTimeout(() => {
        document.body.classList.remove('theme-transition');
    }, 300);
}

// Enhanced Message Handling
function handleInputKeypress(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

function adjustTextareaHeight() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
}

// Enhanced Send Message with Better Animations
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Disable send button
    sendButton.disabled = true;
    
    // Add user message to chat
    addUserMessage(message);
    messageInput.value = '';
    adjustTextareaHeight();
    
    // Add to search history
    addToSearchHistory(message, 'user');
    
    // Show enhanced typing indicator
    showTypingIndicator();
    
    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        hideTypingIndicator();
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            addErrorMessage(data.error);
        } else {
            addBotMessage(data.response);
            addToSearchHistory(data.response, 'bot');
            currentProvider = data.provider || currentProvider;
            
            // Success flash animation
            chatContainer.classList.add('success-flash');
            setTimeout(() => chatContainer.classList.remove('success-flash'), 500);
        }
        
    } catch (error) {
        hideTypingIndicator();
        console.error('Chat error:', error);
        addErrorMessage(`Network error: ${error.message}`);
    } finally {
        sendButton.disabled = false;
    }
}

// Enhanced Message Creation with Reactions
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="message-content">
            <strong>You:</strong> ${escapeHtml(message)}
        </div>
        <div class="message-timestamp">${getCurrentTimestamp()}</div>
    `;
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Store in conversation history
    conversationHistory.push({
        type: 'user',
        content: message,
        timestamp: new Date().toISOString()
    });
}

function addBotMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    const messageId = 'msg-' + Date.now();
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <strong>Bot:</strong> ${escapeHtml(message)}
        </div>
        <div class="message-reactions">
            <button class="reaction-btn" onclick="reactToMessage('${messageId}', 'like')" title="Like">
                <i class="fas fa-thumbs-up"></i>
            </button>
            <button class="reaction-btn" onclick="reactToMessage('${messageId}', 'dislike')" title="Dislike">
                <i class="fas fa-thumbs-down"></i>
            </button>
            <button class="reaction-btn" onclick="copyMessage('${messageId}')" title="Copy">
                <i class="fas fa-copy"></i>
            </button>
        </div>
        <div class="message-timestamp">${getCurrentTimestamp()}</div>
    `;
    
    messageDiv.setAttribute('data-message-id', messageId);
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Store in conversation history
    conversationHistory.push({
        type: 'bot',
        content: message,
        timestamp: new Date().toISOString(),
        messageId: messageId
    });
}

function addErrorMessage(error) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message error-message';
    messageDiv.innerHTML = `<strong>Error:</strong> ${escapeHtml(error)}`;
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Message Reactions
function reactToMessage(messageId, reaction) {
    const messageDiv = document.querySelector(`[data-message-id="${messageId}"]`);
    const reactionBtn = messageDiv.querySelector(`.reaction-btn[onclick*="${reaction}"]`);
    
    // Toggle reaction
    reactionBtn.classList.toggle('active');
    
    // Visual feedback
    reactionBtn.style.transform = 'scale(1.2)';
    setTimeout(() => {
        reactionBtn.style.transform = 'scale(1)';
    }, 200);
    
    // Store reaction (could be sent to server)
    console.log(`Reacted with ${reaction} to message ${messageId}`);
}

function copyMessage(messageId) {
    const messageDiv = document.querySelector(`[data-message-id="${messageId}"]`);
    const messageContent = messageDiv.querySelector('.message-content').textContent.replace('Bot: ', '');
    
    navigator.clipboard.writeText(messageContent).then(() => {
        // Visual feedback
        const copyBtn = messageDiv.querySelector('.reaction-btn[onclick*="copy"]');
        const originalIcon = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i>';
        copyBtn.classList.add('active');
        
        setTimeout(() => {
            copyBtn.innerHTML = originalIcon;
            copyBtn.classList.remove('active');
        }, 1500);
    });
}

// Enhanced Typing Indicator
function showTypingIndicator() {
    typingIndicator.classList.remove('hidden');
    scrollToBottom();
}

function hideTypingIndicator() {
    typingIndicator.classList.add('hidden');
}

// Search Functionality
function toggleSearchPanel() {
    searchPanel.classList.toggle('hidden');
    if (!searchPanel.classList.contains('hidden')) {
        searchInput.focus();
        displaySearchHistory();
    }
}

function hideSearchPanel() {
    searchPanel.classList.add('hidden');
    searchInput.value = '';
    searchResults.innerHTML = '';
}

function addToSearchHistory(message, type) {
    searchHistory.push({
        content: message,
        type: type,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 50 items
    if (searchHistory.length > 50) {
        searchHistory = searchHistory.slice(-50);
    }
    
    saveSearchHistory();
}

function performSearch() {
    const query = searchInput.value.toLowerCase().trim();
    searchResults.innerHTML = '';
    
    if (!query) {
        displaySearchHistory();
        return;
    }
    
    const results = searchHistory.filter(item => 
        item.content.toLowerCase().includes(query)
    ).slice(-10);
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-result-item">No results found</div>';
        return;
    }
    
    results.reverse().forEach(item => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result-item';
        resultDiv.innerHTML = `
            <div style="font-weight: bold; color: ${item.type === 'user' ? '#007AFF' : '#666'}">
                ${item.type === 'user' ? 'You' : 'Bot'}:
            </div>
            <div>${escapeHtml(item.content.substring(0, 100))}${item.content.length > 100 ? '...' : ''}</div>
            <div style="font-size: 0.8em; color: #999; margin-top: 5px;">
                ${formatTimestamp(item.timestamp)}
            </div>
        `;
        searchResults.appendChild(resultDiv);
    });
}

function displaySearchHistory() {
    searchResults.innerHTML = '';
    const recentItems = searchHistory.slice(-10).reverse();
    
    recentItems.forEach(item => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result-item';
        resultDiv.innerHTML = `
            <div style="font-weight: bold; color: ${item.type === 'user' ? '#007AFF' : '#666'}">
                ${item.type === 'user' ? 'You' : 'Bot'}:
            </div>
            <div>${escapeHtml(item.content.substring(0, 100))}${item.content.length > 100 ? '...' : ''}</div>
        `;
        searchResults.appendChild(resultDiv);
    });
}

function loadSearchHistory() {
    const saved = localStorage.getItem('chatbot-search-history');
    if (saved) {
        searchHistory = JSON.parse(saved);
    }
}

function saveSearchHistory() {
    localStorage.setItem('chatbot-search-history', JSON.stringify(searchHistory));
}

// Export Functionality
function showExportModal() {
    exportModal.classList.remove('hidden');
}

function hideExportModal() {
    exportModal.classList.add('hidden');
}

function exportChat(format) {
    let content = '';
    let filename = `chat-export-${new Date().toISOString().split('T')[0]}`;
    let mimeType = 'text/plain';
    
    switch (format) {
        case 'txt':
            content = conversationHistory.map(msg => 
                `[${formatTimestamp(msg.timestamp)}] ${msg.type === 'user' ? 'You' : 'Bot'}: ${msg.content}`
            ).join('\n\n');
            filename += '.txt';
            mimeType = 'text/plain';
            break;
            
        case 'json':
            content = JSON.stringify(conversationHistory, null, 2);
            filename += '.json';
            mimeType = 'application/json';
            break;
            
        case 'html':
            content = generateHTMLExport();
            filename += '.html';
            mimeType = 'text/html';
            break;
    }
    
    downloadFile(content, filename, mimeType);
    hideExportModal();
    
    // Show success message
    addBotMessage(`✅ Chat exported successfully as ${format.toUpperCase()}!`);
}

function generateHTMLExport() {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chat Export - ${new Date().toLocaleDateString()}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .message { margin: 10px 0; padding: 10px; border-radius: 10px; }
        .user { background: #e3f2fd; text-align: right; }
        .bot { background: #f5f5f5; }
        .timestamp { font-size: 0.8em; color: #666; margin-top: 5px; }
    </style>
</head>
<body>
    <h1>🤖 AI Chat Bot - Conversation Export</h1>
    <p>Exported on: ${new Date().toLocaleString()}</p>
    <hr>
    ${conversationHistory.map(msg => `
        <div class="message ${msg.type}">
            <strong>${msg.type === 'user' ? 'You' : 'AI Bot'}:</strong> ${escapeHtml(msg.content)}
            <div class="timestamp">${formatTimestamp(msg.timestamp)}</div>
        </div>
    `).join('')}
</body>
</html>`;
    return html;
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Clear conversation history with confirmation
async function clearHistory() {
    if (!confirm('Are you sure you want to clear the conversation history? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch('/clear_history', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (response.ok) {
            chatContainer.innerHTML = '';
            conversationHistory = [];
            addBotMessage("Conversation history cleared! How can I help you?");
        } else {
            console.error('Failed to clear history');
        }
        
    } catch (error) {
        console.error('Error clearing history:', error);
    }
}

// Load available providers
async function loadProviders() {
    try {
        updateProviderSelect(['gemini']);
    } catch (error) {
        console.error('Error loading providers:', error);
    }
}

// Update provider select dropdown
function updateProviderSelect(providers) {
    if (!providerSelect) return;
    
    providerSelect.innerHTML = '';
    providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider;
        option.textContent = provider.charAt(0).toUpperCase() + provider.slice(1);
        if (provider === currentProvider) {
            option.selected = true;
        }
        providerSelect.appendChild(option);
    });
}

// Switch AI provider
async function switchProvider() {
    const newProvider = providerSelect.value;
    
    try {
        const response = await fetch('/switch_provider', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ provider: newProvider })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentProvider = data.current_provider;
            addBotMessage(`✅ Switched to ${currentProvider.charAt(0).toUpperCase() + currentProvider.slice(1)} AI`);
        } else {
            addErrorMessage(data.message || 'Failed to switch provider');
            providerSelect.value = currentProvider;
        }
        
    } catch (error) {
        console.error('Error switching provider:', error);
        addErrorMessage('Error switching provider');
        providerSelect.value = currentProvider;
    }
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function getCurrentTimestamp() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatTimestamp(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

// Auto-scroll to bottom when new messages arrive
const observer = new MutationObserver(() => {
    scrollToBottom();
});

observer.observe(chatContainer, {
    childList: true,
    subtree: true
});

// Form Handlers
function handleCustomPersonaSubmit(e) {
    e.preventDefault();
    
    const formData = {
        id: document.getElementById('persona-id').value.trim(),
        name: document.getElementById('persona-name').value.trim(),
        emoji: document.getElementById('persona-emoji').value.trim() || '🎭',
        description: document.getElementById('persona-description').value.trim(),
        system_prompt: document.getElementById('persona-system-prompt').value.trim()
    };
    
    // Validation
    if (!formData.id || !formData.name || !formData.description || !formData.system_prompt) {
        addErrorMessage('All fields are required for creating a custom persona.');
        return;
    }
    
    // Validate persona ID format
    if (!/^[a-zA-Z0-9_]+$/.test(formData.id)) {
        addErrorMessage('Persona ID can only contain letters, numbers, and underscores.');
        return;
    }
    
    // Check if ID already exists
    if (customPersonas[formData.id]) {
        addErrorMessage(`A persona with ID "${formData.id}" already exists. Please choose a different ID.`);
        return;
    }
    
    createCustomPersona(formData);
}

// Success and Error Message Functions
function addSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message success-message';
    messageDiv.innerHTML = `
        <div class="message-content">
            <i class="fas fa-check-circle" style="color: #28a745; margin-right: 8px;"></i>
            ${escapeHtml(message)}
        </div>
        <div class="message-time">${getCurrentTimestamp()}</div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

function addErrorMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message error-message';
    messageDiv.innerHTML = `
        <div class="message-content">
            <i class="fas fa-exclamation-circle" style="color: #dc3545; margin-right: 8px;"></i>
            ${escapeHtml(message)}
        </div>
        <div class="message-time">${getCurrentTimestamp()}</div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}