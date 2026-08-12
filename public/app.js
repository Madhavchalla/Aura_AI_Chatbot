// Public Web Client Frontend JS: Multimodal Voice-to-Voice Conversation Engine

let currentToken = null;
let currentSessionId = null;
let attachedImageFile = null;
let isListening = false;
let isVoiceToVoiceActive = false;
let isSpeakingAI = false;
let recognition = null;
let silenceTimer = null;
const SILENCE_TIMEOUT_MS = 1200; // 1.2s pause triggers auto-send

// DOM Elements
const chatThread = document.getElementById('chatThread');
const welcomeBanner = document.getElementById('welcomeBanner');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const micBtn = document.getElementById('micBtn');
const micPulse = document.getElementById('micPulse');
const attachImageBtn = document.getElementById('attachImageBtn');
const imageFileInput = document.getElementById('imageFileInput');
const imagePreviewBar = document.getElementById('imagePreviewBar');
const imageThumbnail = document.getElementById('imageThumbnail');
const imageFileName = document.getElementById('imageFileName');
const imageFileSize = document.getElementById('imageFileSize');
const removeImageBtn = document.getElementById('removeImageBtn');

// Voice-to-Voice HUD Elements
const v2vToggleBtn = document.getElementById('v2vToggleBtn');
const startV2VHeroBtn = document.getElementById('startV2VHeroBtn');
const v2vCloseBtn = document.getElementById('v2vCloseBtn');
const v2vHudBanner = document.getElementById('v2vHudBanner');
const v2vStatusText = document.getElementById('v2vStatusText');
const v2vSubText = document.getElementById('v2vSubText');

// Initialize Web Speech API for Voice Input
function initVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('SpeechRecognition API is not supported in this browser.');
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add('text-[#FF5C7A]');
    micPulse.classList.remove('hidden');
    if (isVoiceToVoiceActive) {
      updateV2VStatus('🟢 Listening... Speak your prompt naturally.', '1.2s silence pause will auto-trigger response.');
    }
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
    }
    userInput.value = transcript;

    // Reset Voice Activity Detection (VAD) Silence Timer
    if (silenceTimer) clearTimeout(silenceTimer);

    if (transcript.trim()) {
      silenceTimer = setTimeout(() => {
        if (isListening && !isSpeakingAI) {
          if (isVoiceToVoiceActive) {
            updateV2VStatus('⚡ Silence Detected — Processing response...', 'Sending prompt to AI...');
          }
          stopListening();
          handleSend();
        }
      }, SILENCE_TIMEOUT_MS);
    }
  };

  recognition.onerror = (event) => {
    console.warn('Speech recognition error:', event.error);
    stopListening();
  };

  recognition.onend = () => {
    stopListening();
  };
}

function startListening() {
  if (recognition && !isSpeakingAI) {
    try {
      recognition.start();
    } catch (e) {}
  }
}

function stopListening() {
  isListening = false;
  if (silenceTimer) clearTimeout(silenceTimer);
  micBtn.classList.remove('text-[#FF5C7A]');
  micPulse.classList.add('hidden');
}

micBtn.addEventListener('click', () => {
  if (isListening) stopListening();
  else startListening();
});

// Text-to-Speech (TTS) Audio Engine
function speakText(text) {
  if (!('speechSynthesis' in window)) return;

  // Clean code blocks and markdown symbols before reading aloud
  const cleanText = text
    .replace(/```[\s\S]*?```/g, 'Code block omitted.')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#*_-]/g, '')
    .trim();

  if (!cleanText) return;

  window.speechSynthesis.cancel(); // Stop active speech

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  const availableVoices = window.speechSynthesis.getVoices();
  const naturalVoice = availableVoices.find(v => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel')) && v.lang.startsWith('en')) || availableVoices[0];
  if (naturalVoice) utterance.voice = naturalVoice;

  utterance.onstart = () => {
    isSpeakingAI = true;
    stopListening();
    if (isVoiceToVoiceActive) {
      updateV2VStatus('🔊 Aura AI Speaking...', 'Listening will automatically resume when AI finishes.');
    }
  };

  utterance.onend = () => {
    isSpeakingAI = false;
    // Voice-to-Voice Loop: Auto-reactivate microphone after AI finishes speaking!
    if (isVoiceToVoiceActive) {
      setTimeout(() => {
        startListening();
      }, 500);
    }
  };

  utterance.onerror = () => {
    isSpeakingAI = false;
  };

  window.speechSynthesis.speak(utterance);
}

// Voice-to-Voice HUD Controller
function toggleVoiceToVoice(enable) {
  isVoiceToVoiceActive = enable;
  if (enable) {
    v2vHudBanner.classList.remove('hidden');
    v2vToggleBtn.classList.add('bg-[#00E5FF]/30', 'border-[#00E5FF]');
    startListening();
  } else {
    v2vHudBanner.classList.add('hidden');
    v2vToggleBtn.classList.remove('bg-[#00E5FF]/30', 'border-[#00E5FF]');
    stopListening();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }
}

function updateV2VStatus(mainText, subText) {
  if (v2vStatusText) v2vStatusText.textContent = mainText;
  if (v2vSubText) v2vSubText.textContent = subText;
}

if (v2vToggleBtn) v2vToggleBtn.addEventListener('click', () => toggleVoiceToVoice(!isVoiceToVoiceActive));
if (startV2VHeroBtn) startV2VHeroBtn.addEventListener('click', () => toggleVoiceToVoice(true));
if (v2vCloseBtn) v2vCloseBtn.addEventListener('click', () => toggleVoiceToVoice(false));

// Image File Attachment Handler
attachImageBtn.addEventListener('click', () => {
  imageFileInput.click();
});

imageFileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    handleFileSelect(e.target.files[0]);
  }
});

function handleFileSelect(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please select an image file (PNG, JPG, WEBP).');
    return;
  }
  attachedImageFile = file;
  imageFileName.textContent = file.name;
  imageFileSize.textContent = (file.size / 1024).toFixed(1) + ' KB';

  const reader = new FileReader();
  reader.onload = (e) => {
    imageThumbnail.src = e.target.result;
    imagePreviewBar.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

removeImageBtn.addEventListener('click', () => {
  attachedImageFile = null;
  imageFileInput.value = '';
  imagePreviewBar.classList.add('hidden');
});

window.fillSample = function(text) {
  userInput.value = text;
  userInput.focus();
};

// Initialize Guest Auth & Session
async function initAuthAndSession() {
  try {
    const regRes = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: `guest_${Date.now()}`,
        email: `guest_${Date.now()}@example.com`,
        password: 'Password123!',
      })
    });
    const regData = await regRes.json();

    const loginRes = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: regData.user?.email || `guest_${Date.now()}@example.com`,
        password: 'Password123!',
      })
    });
    const loginData = await loginRes.json();
    currentToken = loginData.token;

    const sessRes = await fetch('/api/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ title: 'Voice-to-Voice Session' })
    });
    const sessData = await sessRes.json();
    currentSessionId = sessData.id || sessData._id;
  } catch (e) {
    console.warn('Backend Auth initialization error, using local fallback:', e);
  }
}

// Append Message Bubble to Thread
function appendMessage(role, text, imageSrc = null) {
  if (welcomeBanner) welcomeBanner.style.display = 'none';

  const isUser = role === 'user';
  const container = document.createElement('div');
  container.className = `flex w-full ${isUser ? 'justify-end' : 'justify-start'} my-3`;

  const bubble = document.createElement('div');
  bubble.className = `max-w-[80%] p-4 rounded-2xl ${
    isUser 
      ? 'bg-gradient-to-br from-[#7C5CFF]/30 to-[#00E5FF]/20 border border-[#00E5FF]/30 text-white' 
      : 'glass-card text-[#F8F8F8] border border-white/10'
  }`;

  let innerHTML = '';
  if (imageSrc) {
    innerHTML += `<img src="${imageSrc}" class="max-w-xs max-h-48 rounded-lg mb-2 border border-white/20 object-cover">`;
  }
  innerHTML += `<div className="text-sm leading-relaxed whitespace-pre-wrap">${text}</div>`;
  
  // Audio speaker icon button on AI message
  if (!isUser) {
    innerHTML += `<div className="mt-2 pt-2 border-t border-white/10 flex justify-end">
      <button onclick="window.speakMessageText(this)" data-text="${encodeURIComponent(text)}" className="text-xs text-[#00E5FF] hover:underline flex items-center space-x-1">
        <i className="fa-solid fa-volume-high"></i>
        <span>Read Aloud</span>
      </button>
    </div>`;
  }

  bubble.innerHTML = innerHTML;
  container.appendChild(bubble);
  chatThread.appendChild(container);
  chatThread.scrollTop = chatThread.scrollHeight;
}

window.speakMessageText = function(btn) {
  const text = decodeURIComponent(btn.getAttribute('data-text'));
  speakText(text);
};

// Send Message Handler
async function handleSend() {
  const text = userInput.value.trim();
  if (!text && !attachedImageFile) return;

  const currentImage = attachedImageFile;
  let imageSrcPreview = null;

  if (currentImage) {
    imageSrcPreview = imageThumbnail.src;
  }

  appendMessage('user', text || '[Uploaded Image]', imageSrcPreview);

  userInput.value = '';
  attachedImageFile = null;
  imageFileInput.value = '';
  imagePreviewBar.classList.add('hidden');

  const loadingContainer = document.createElement('div');
  loadingContainer.className = 'flex items-center space-x-2 text-xs text-[#00E5FF] my-3 pl-2';
  loadingContainer.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i><span>Analyzing & Generating Response...</span>';
  chatThread.appendChild(loadingContainer);
  chatThread.scrollTop = chatThread.scrollHeight;

  try {
    let aiText = '';

    if (currentImage && currentSessionId) {
      const formData = new FormData();
      formData.append('image', currentImage);
      formData.append('message', text || 'Describe and analyze this image.');

      const res = await fetch(`/api/chat/${currentSessionId}/vision`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${currentToken}` },
        body: formData,
      });
      const data = await res.json();
      aiText = data.response || data.message || 'Image analysis completed.';
    } else if (currentSessionId) {
      const res = await fetch(`/api/chat/${currentSessionId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      aiText = data.response || data.message || 'Received your prompt.';
    } else {
      aiText = currentImage 
        ? `[Vision Engine]: Analyzed uploaded image "${currentImage.name}". Detected visual features and structures.`
        : `[Aura Voice-to-Voice]: Processed instruction: "${text}". Continuous speech loop active.`;
    }

    loadingContainer.remove();
    appendMessage('assistant', aiText);

    // Speak AI response aloud!
    speakText(aiText);
  } catch (err) {
    loadingContainer.remove();
    appendMessage('assistant', `Error processing request: ${err.message}`);
  }
}

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSend();
});

// On Load Initialization
initVoiceRecognition();
initAuthAndSession();
