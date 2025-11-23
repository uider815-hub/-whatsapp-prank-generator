// ============ GLOBAL VARIABLES ============
let messagesData = [];
let currentAvatar = '👩';
let currentContactName = 'Maman 👩';
let isLiveModeActive = false;
let liveModeInterval = null;

// ============ DOM ELEMENTS ============
const modeButtons = document.querySelectorAll('.mode-btn');
const modeContents = document.querySelectorAll('.mode-content');
const avatarOptions = document.querySelectorAll('.avatar-option');
const quickMessages = document.querySelectorAll('.quick-msg');
const messagesContainer = document.getElementById('messages-container');
const previewAvatar = document.getElementById('preview-avatar');
const previewName = document.getElementById('preview-name');
const contactNameInput = document.getElementById('contact-name');
const messageTextInput = document.getElementById('message-text');
const messageSenderSelect = document.getElementById('message-sender');
const addMessageBtn = document.getElementById('add-message');
const generateScreenshotBtn = document.getElementById('generate-screenshot');
const sharePrankBtn = document.getElementById('share-prank');
const resetChatBtn = document.getElementById('reset-chat');

// ============ COUNTER ANIMATION ============
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
    }, 20);
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function() {
    initializeCounters();
    setupEventListeners();
    addWelcomeMessage();
    setupScenarios();
    setupNotificationGenerator();
    setupLiveMode();
});

function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        animateCounter(counter, target);
    });
}

function setupEventListeners() {
    // Mode switching
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    // Avatar selection
    avatarOptions.forEach(option => {
        option.addEventListener('click', () => selectAvatar(option));
    });

    // Quick messages
    quickMessages.forEach(msg => {
        msg.addEventListener('click', () => {
            messageTextInput.value = msg.dataset.msg;
        });
    });

    // Contact name input
    contactNameInput.addEventListener('input', updateContactName);

    // Add message
    addMessageBtn.addEventListener('click', addMessage);
    messageTextInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addMessage();
        }
    });

    // Action buttons
    generateScreenshotBtn.addEventListener('click', generateScreenshot);
    sharePrankBtn.addEventListener('click', sharePrank);
    resetChatBtn.addEventListener('click', resetChat);

    // Conversation type selector
    document.getElementById('conversation-type').addEventListener('change', handleConversationType);

    // Close notification overlay
    document.getElementById('notification-overlay').addEventListener('click', hideNotification);
}

// ============ MODE SWITCHING ============
function switchMode(mode) {
    // Update buttons
    modeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    // Update content
    modeContents.forEach(content => {
        content.classList.toggle('active', content.id === `${mode}-mode`);
    });

    // Special handling for live mode
    if (mode === 'live' && isLiveModeActive) {
        updateLiveStatus('Mode Live Actif', '#e74c3c');
    }
}

// ============ AVATAR MANAGEMENT ============
function selectAvatar(selectedOption) {
    avatarOptions.forEach(option => {
        option.classList.remove('active');
    });
    selectedOption.classList.add('active');
    
    currentAvatar = selectedOption.dataset.avatar;
    previewAvatar.textContent = currentAvatar;
    
    // Add animation effect
    previewAvatar.style.transform = 'scale(1.2)';
    setTimeout(() => {
        previewAvatar.style.transform = 'scale(1)';
    }, 200);
}

function updateContactName() {
    currentContactName = contactNameInput.value || 'Contact';
    previewName.textContent = currentContactName;
}

// ============ MESSAGE MANAGEMENT ============
function addMessage() {
    const messageText = messageTextInput.value.trim();
    const sender = messageSenderSelect.value;
    
    if (!messageText) return;

    const message = {
        text: messageText,
        sender: sender,
        time: new Date().toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        }),
        id: Date.now()
    };

    messagesData.push(message);
    renderMessage(message);
    messageTextInput.value = '';
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add typing animation for realistic effect
    if (sender === 'contact') {
        showTypingIndicator();
        setTimeout(hideTypingIndicator, 1000);
    }
}

function renderMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${message.sender}`;
    messageElement.innerHTML = `
        <div class="message-text">${message.text}</div>
        <div class="message-time">${message.time}</div>
    `;
    
    messagesContainer.appendChild(messageElement);
    
    // Add entrance animation
    setTimeout(() => {
        messageElement.style.opacity = '1';
        messageElement.style.transform = 'translateY(0)';
    }, 10);
}

function showTypingIndicator() {
    const typingElement = document.createElement('div');
    typingElement.className = 'message contact typing-indicator';
    typingElement.id = 'typing-indicator';
    typingElement.innerHTML = `
        <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    
    messagesContainer.appendChild(typingElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function addWelcomeMessage() {
    const welcomeMessage = {
        text: "Salut ! 👋 Je suis ton générateur de farces WhatsApp !",
        sender: "contact",
        time: new Date().toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        }),
        id: 'welcome'
    };
    
    messagesData.push(welcomeMessage);
    renderMessage(welcomeMessage);
}

// ============ CONVERSATION TYPES ============
function handleConversationType() {
    const type = document.getElementById('conversation-type').value;
    const scenarios = {
        urgent: [
            { text: "URGENT !!! 🚨", sender: "contact" },
            { text: "Réponds-moi MAINTENANT !", sender: "contact" },
            { text: "C'est très important !!", sender: "contact" }
        ],
        romantic: [
            { text: "Tu me manques tellement... 💕", sender: "contact" },
            { text: "J'ai quelque chose à te dire ❤️", sender: "contact" },
            { text: "Tu es la personne la plus importante pour moi", sender: "contact" }
        ],
        business: [
            { text: "Bonjour, j'espère que vous allez bien.", sender: "contact" },
            { text: "Pouvons-nous programmer une réunion ?", sender: "contact" },
            { text: "J'ai une proposition intéressante.", sender: "contact" }
        ],
        funny: [
            { text: "Tu ne vas jamais croire ce qui m'est arrivé ! 😂", sender: "contact" },
            { text: "J'ai fait quelque chose de complètement fou", sender: "contact" },
            { text: "Tu vas mourir de rire ! 🤣", sender: "contact" }
        ]
    };

    if (scenarios[type]) {
        resetChat();
        setTimeout(() => {
            scenarios[type].forEach((msg, index) => {
                setTimeout(() => {
                    const message = {
                        ...msg,
                        time: new Date().toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                        }),
                        id: Date.now() + index
                    };
                    messagesData.push(message);
                    renderMessage(message);
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }, index * 800);
            });
        }, 500);
    }
}

// ============ SCREENSHOT GENERATION ============
function generateScreenshot() {
    generateScreenshotBtn.innerHTML = '📸 Génération...';
    generateScreenshotBtn.disabled = true;

    // Simulate screenshot generation with canvas
    setTimeout(() => {
        const phoneFrame = document.querySelector('.phone-frame');
        
        // Create a more realistic effect
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: white;
            opacity: 0.8;
            z-index: 9999;
            pointer-events: none;
        `;
        document.body.appendChild(flash);

        setTimeout(() => {
            document.body.removeChild(flash);
            showSuccessMessage('Screenshot généré avec succès ! 📱✨');
            generateScreenshotBtn.innerHTML = '📸 Générer Screenshot';
            generateScreenshotBtn.disabled = false;
        }, 200);
        
    }, 1500);
}

// ============ SHARING FUNCTIONALITY ============
function sharePrank() {
    const shareData = {
        title: 'WhatsApp Prank Generator',
        text: 'Regarde cette conversation WhatsApp fake hilariante ! 😂',
        url: window.location.href
    };

    if (navigator.share) {
        navigator.share(shareData);
    } else {
        // Fallback for desktop
        copyToClipboard(window.location.href);
        showSuccessMessage('Lien copié dans le presse-papiers ! 🔗');
    }
}

function copyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
}

// ============ RESET FUNCTIONALITY ============
function resetChat() {
    messagesData = [];
    messagesContainer.innerHTML = '';
    addWelcomeMessage();
    showSuccessMessage('Chat réinitialisé ! 🔄');
}

// ============ SCENARIOS MANAGEMENT ============
function setupScenarios() {
    const scenarioCards = document.querySelectorAll('.scenario-card');
    
    scenarioCards.forEach(card => {
        card.addEventListener('click', () => {
            const scenario = card.dataset.scenario;
            loadScenario(scenario);
            switchMode('conversation');
        });
    });
}

function loadScenario(scenarioType) {
    const scenarios = {
        lottery: {
            contact: "Banque Française 🏦",
            avatar: "🏦",
            messages: [
                { text: "🎉 FÉLICITATIONS ! 🎉", sender: "contact" },
                { text: "Vous avez gagné 50 000 000€ au LOTO !", sender: "contact" },
                { text: "Cliquez sur ce lien pour récupérer vos gains", sender: "contact" },
                { text: "OMG SÉRIEUSEMENT ?! 😱", sender: "me" },
                { text: "JE SUIS RICHE !!! 🤑💰", sender: "me" }
            ]
        },
        celebrity: {
            contact: "Mbappé ⚽",
            avatar: "⚽",
            messages: [
                { text: "Salut ! C'est Kylian 😎", sender: "contact" },
                { text: "J'ai vu ta story, tu veux qu'on se voit ?", sender: "contact" },
                { text: "Je peux t'avoir des places VIP pour le match", sender: "contact" },
                { text: "QUOI ?! C'est vraiment toi ?! 🤯", sender: "me" },
                { text: "J'y crois pas !!! 🔥⚽", sender: "me" }
            ]
        },
        emergency: {
            contact: "Maman 👩",
            avatar: "👩",
            messages: [
                { text: "🚨 URGENCE !!! 🚨", sender: "contact" },
                { text: "Ton père a eu un accident !", sender: "contact" },
                { text: "Viens à l'hôpital IMMÉDIATEMENT", sender: "contact" },
                { text: "Hôpital Saint-Louis - Service urgences", sender: "contact" },
                { text: "OH NON !!! J'arrive !!! 😰😰😰", sender: "me" }
            ]
        },
        boss: {
            contact: "Patron 💼",
            avatar: "💼",
            messages: [
                { text: "Bonjour,", sender: "contact" },
                { text: "Il faut qu'on parle URGENTLY.", sender: "contact" },
                { text: "Venez dans mon bureau MAINTENANT.", sender: "contact" },
                { text: "C'est au sujet de votre comportement récent.", sender: "contact" },
                { text: "Euh... qu'est-ce que j'ai fait ?! 😅", sender: "me" }
            ]
        }
    };

    const scenario = scenarios[scenarioType];
    if (!scenario) return;

    // Update contact info
    contactNameInput.value = scenario.contact;
    currentContactName = scenario.contact;
    currentAvatar = scenario.avatar;
    previewName.textContent = scenario.contact;
    previewAvatar.textContent = scenario.avatar;

    // Update avatar selection
    avatarOptions.forEach(option => {
        option.classList.toggle('active', option.dataset.avatar === scenario.avatar);
    });

    // Reset and load messages
    resetChat();
    
    setTimeout(() => {
        scenario.messages.forEach((msg, index) => {
            setTimeout(() => {
                const message = {
                    ...msg,
                    time: new Date().toLocaleTimeString('fr-FR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                    }),
                    id: Date.now() + index
                };
                messagesData.push(message);
                renderMessage(message);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, index * 1200);
        });
    }, 800);

    showSuccessMessage(`Scénario "${scenario.contact}" chargé ! 🎭`);
}

// ============ NOTIFICATION GENERATOR ============
function setupNotificationGenerator() {
    const showNotificationBtn = document.getElementById('show-notification');
    if (showNotificationBtn) {
        showNotificationBtn.addEventListener('click', showFakeNotification);
    }

    // Set current time as default
    const timeInput = document.getElementById('notif-time');
    if (timeInput) {
        const now = new Date();
        timeInput.value = now.toTimeString().slice(0, 5);
    }
}

function showFakeNotification() {
    const sender = document.getElementById('notif-sender').value || 'Contact';
    const content = document.getElementById('notif-content').value || 'Nouveau message';
    const time = document.getElementById('notif-time').value || 'maintenant';
    const type = document.getElementById('notification-type').value;

    const overlay = document.getElementById('notification-overlay');
    const notification = overlay.querySelector('.fake-notification');
    const titleElement = notification.querySelector('.notif-title');
    const textElement = notification.querySelector('.notif-text');
    const timeElement = notification.querySelector('.notif-time');

    // Update notification content
    titleElement.textContent = 'WhatsApp';
    textElement.innerHTML = `<span class="sender">${sender}</span>: ${content}`;
    timeElement.textContent = time;

    // Show notification with animation
    overlay.classList.add('show');

    // Auto hide after 4 seconds
    setTimeout(hideNotification, 4000);

    // Add vibration effect if supported
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
    }
}

function hideNotification() {
    const overlay = document.getElementById('notification-overlay');
    overlay.classList.remove('show');
}

// ============ LIVE MODE ============
function setupLiveMode() {
    const startLiveBtn = document.getElementById('start-live');
    if (startLiveBtn) {
        startLiveBtn.addEventListener('click', toggleLiveMode);
    }
}

function toggleLiveMode() {
    const startLiveBtn = document.getElementById('start-live');
    
    if (!isLiveModeActive) {
        startLiveMode();
        startLiveBtn.textContent = '⏹️ Arrêter Mode Live';
        startLiveBtn.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
        updateLiveStatus('Mode Live Actif ! Messages en cours...', '#e74c3c');
    } else {
        stopLiveMode();
        startLiveBtn.textContent = '🚀 Démarrer Mode Live';
        startLiveBtn.style.background = 'linear-gradient(135deg, #25D366, #128C7E)';
        updateLiveStatus('Prêt à démarrer', '#28a745');
    }
}

function startLiveMode() {
    isLiveModeActive = true;
    
    const liveMessages = [
        "Tu es où ?! 😤",
        "Réponds-moi !!! 🤬",
        "C'est pas possible...",
        "Je vois que tu es en ligne ! 👀",
        "OK j'ai compris... 😢",
        "Tu m'ignores c'est ça ?",
        "RÉPONDS !! 😡😡😡",
        "Bon... j'abandonne 😔"
    ];

    let messageIndex = 0;
    
    // Switch to conversation mode
    switchMode('conversation');
    
    // Reset chat first
    resetChat();
    
    liveModeInterval = setInterval(() => {
        if (messageIndex < liveMessages.length && isLiveModeActive) {
            const message = {
                text: liveMessages[messageIndex],
                sender: "contact",
                time: new Date().toLocaleTimeString('fr-FR', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                }),
                id: Date.now()
            };
            
            messagesData.push(message);
            renderMessage(message);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // Show notification for each message
            showQuickNotification(currentContactName, liveMessages[messageIndex]);
            
            messageIndex++;
        } else if (isLiveModeActive) {
            // Loop back to start
            messageIndex = 0;
        }
    }, 3000); // Send a message every 3 seconds
}

function stopLiveMode() {
    isLiveModeActive = false;
    if (liveModeInterval) {
        clearInterval(liveModeInterval);
        liveModeInterval = null;
    }
}

function updateLiveStatus(text, color) {
    const statusText = document.querySelector('.live-status span:last-child');
    const statusIndicator = document.querySelector('.status-indicator');
    
    if (statusText) {
        statusText.textContent = text;
    }
    if (statusIndicator) {
        statusIndicator.style.background = color;
    }
}

function showQuickNotification(sender, message) {
    // Create a small notification popup
    const quickNotif = document.createElement('div');
    quickNotif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(37, 211, 102, 0.95);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        backdrop-filter: blur(10px);
    `;
    
    quickNotif.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 5px;">📱 ${sender}</div>
        <div style="font-size: 0.9rem;">${message}</div>
    `;
    
    document.body.appendChild(quickNotif);
    
    setTimeout(() => {
        quickNotif.style.animation = 'slideOutRight 0.3s ease-in forwards';
        setTimeout(() => {
            if (quickNotif.parentNode) {
                document.body.removeChild(quickNotif);
            }
        }, 300);
    }, 2000);
}

// ============ UTILITY FUNCTIONS ============
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #25D366, #128C7E);
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(37, 211, 102, 0.3);
        z-index: 1002;
        font-weight: 500;
        animation: popIn 0.5s ease-out;
        backdrop-filter: blur(10px);
    `;
    
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.style.animation = 'popOut 0.3s ease-in forwards';
        setTimeout(() => {
            if (successDiv.parentNode) {
                document.body.removeChild(successDiv);
            }
        }, 300);
    }, 2000);
}

// ============ CSS ANIMATIONS (Injected via JS) ============
const animationStyles = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes popIn {
        from { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
        to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
    
    @keyframes popOut {
        from { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        to { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    .typing-indicator {
        padding: 15px !important;
    }
    
    .typing-dots {
        display: flex;
        gap: 3px;
    }
    
    .typing-dots span {
        width: 8px;
        height: 8px;
        background: #999;
        border-radius: 50%;
        animation: typingDots 1.5s infinite;
    }
    
    .typing-dots span:nth-child(2) {
        animation-delay: 0.2s;
    }
    
    .typing-dots span:nth-child(3) {
        animation-delay: 0.4s;
    }
    
    @keyframes typingDots {
        0%, 60%, 100% { transform: translateY(0); }
        30% { transform: translateY(-10px); }
    }
`;

// Inject animations
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);

// ============ EASTER EGGS & VIRAL FEATURES ============
let clickCount = 0;
document.addEventListener('click', function() {
    clickCount++;
    if (clickCount === 50) {
        showEasterEgg();
        clickCount = 0;
    }
});

function showEasterEgg() {
    const easterEgg = document.createElement('div');
    easterEgg.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
        background-size: 400% 400%;
        animation: gradientShift 1s ease infinite;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        color: white;
        font-size: 3rem;
        text-align: center;
    `;
    
    easterEgg.innerHTML = `
        <div style="animation: bounce 1s infinite;">🎉</div>
        <div style="margin: 20px 0; font-size: 2rem;">FÉLICITATIONS !</div>
        <div style="font-size: 1.2rem;">Tu as découvert l'Easter Egg ! 🥚✨</div>
        <div style="font-size: 1rem; margin-top: 20px; cursor: pointer;" onclick="this.parentElement.remove();">
            Clique ici pour continuer
        </div>
    `;
    
    document.body.appendChild(easterEgg);
    
    setTimeout(() => {
        if (easterEgg.parentNode) {
            easterEgg.remove();
        }
    }, 5000);
}

// ============ PERFORMANCE MONITORING ============
console.log('🚀 WhatsApp Prank Generator loaded successfully!');
console.log('💡 Tip: Try clicking 50 times to unlock a surprise!');

// Add some fun console messages
setTimeout(() => {
    console.log('📱 Ready to create viral pranks!');
}, 2000);
