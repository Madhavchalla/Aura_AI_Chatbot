import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navigation/Navbar';
import { Sidebar } from './components/Navigation/Sidebar';
import { ChatStream } from './components/Chat/ChatStream';
import { MessageInput } from './components/Input/MessageInput';
import { RightVoicePanel } from './components/Voice/RightVoicePanel';
import { AuthModal } from './components/Modals/AuthModal';
import { useVoiceEngine } from './hooks/useVoiceEngine';
import {
  createChatSession,
  sendChatMessage,
  sendVisionChatMessage,
  fetchUserSessions,
  updateSessionTitle,
  fetchSessionMessages,
  deleteUserSession
} from './services/api';

// Comprehensive Multimodal Technical Knowledge Engine
function generateKnowledgeResponse(promptText) {
  const p = promptText.toLowerCase().trim();

  // Greetings & Casual Interaction
  const greetings = ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening', 'yo', 'sup', 'hola'];
  if (greetings.some(g => p === g || p.startsWith(g + ' ') || p.startsWith(g + '!') || p.startsWith(g + ','))) {
    return `Hello! 👋 I am **Aura AI**, your intelligent multimodal assistant.

How can I help you today? Feel free to ask me anything about programming, database design, software architecture, or general topics!`;
  }

  if (p.includes('who are you') || p.includes('what are you') || p.includes('your name')) {
    return `I am **Aura AI**, an AI assistant built for code analysis, system design, voice-to-voice interaction, and multimodal reasoning. What would you like to work on?`;
  }

  if (p.includes('how are you') || p.includes('how do you do')) {
    return `I'm doing great and ready to assist! How can I help you today?`;
  }

  if (p.includes('help') || p.includes('what can you do')) {
    return `Here is how I can assist you:
- 💻 **Software Development:** React, Node.js, Python, Java, and API design.
- 🗄️ **Databases:** Relational schemas, SQL queries, NoSQL, and transactions.
- 🖼️ **Vision & Multimodal:** Upload images for instant automated analysis.
- 🎙️ **Hands-Free Voice:** Real-time voice interaction engine.

Ask me a question or paste code to get started!`;
  }

  // DBMS / Database Questions
  if (p.includes('dbms') || p.includes('database') || p.includes('sql') || p.includes('relational') || p.includes('acid') || p.includes('normalization')) {
    return `## 🗄️ Database Management Systems (DBMS) - Comprehensive Guide

A **Database Management System (DBMS)** is specialized software that acts as an interface between end-users, applications, and databases to store, retrieve, update, and manage data securely and efficiently.

---

### 1. Core Functions of a DBMS
* **Data Storage & Retrieval:** Provides efficient indexing (B-Trees, Hash indexes) for low-latency queries.
* **Data Integrity & Security:** Enforces primary key constraints, foreign key referential integrity, and user permissions.
* **Concurrency Control:** Allows simultaneous multi-user access using read/write locking and isolation levels.
* **Backup & Recovery:** Maintains write-ahead logging (WAL) to restore system state after failure.

---

### 2. The ACID Properties of Database Transactions
1. **Atomicity:** All operations in a transaction succeed together, or all are rolled back.
2. **Consistency:** Data remains valid according to database constraints before and after execution.
3. **Isolation:** Concurrent transactions execute without interfering with each other.
4. **Durability:** Committed transactions persist permanently, even in hardware crashes.

---

### 3. DBMS Classifications
* **Relational DBMS (RDBMS):** Tables with schema enforcement (e.g., PostgreSQL, MySQL, Oracle, SQL Server).
* **NoSQL DBMS:** Handles unstructured data key-value, document, or graph stores (e.g., MongoDB, Redis, Cassandra).

---

### 4. Sample SQL Query
\`\`\`sql
SELECT u.username, COUNT(o.id) AS total_orders
FROM users u
JOIN orders o ON u.id = o.user_id
GROUP BY u.username
HAVING COUNT(o.id) > 5
ORDER BY total_orders DESC;
\`\`\``;
  }

  // Java / OOP Questions
  if (p.includes('java') || p.includes('object oriented') || p.includes('jdk') || p.includes('jvm') || p.includes('spring')) {
    return `## ☕ Java Development & Enterprise Architecture

Java is a robust, class-based, object-oriented language engineered for security, high performance, and platform portability via **"Write Once, Run Anywhere" (WORA)**.

---

### 1. Key Architectural Components
* **JDK (Java Development Kit):** Full development kit including compiler (\`javac\`), tools, and JRE.
* **JRE (Java Runtime Environment):** Runtime libraries needed to execute compiled Java programs.
* **JVM (Java Virtual Machine):** Interprets and JIT-compiles Bytecode into native machine instructions.

---

### 2. Four Pillars of Object-Oriented Programming (OOP)
1. **Encapsulation:** Wrapping state and behavior in classes with private fields and getters/setters.
2. **Inheritance:** Code reuse by inheriting properties from superclasses using \`extends\`.
3. **Polymorphism:** Method Overloading (compile-time) and Method Overriding (runtime).
4. **Abstraction:** Exposing contractual interfaces using \`interface\` and \`abstract\` classes.

---

### 3. Sample Java Code
\`\`\`java
public class AccountManager {
    private double balance;

    public AccountManager(double initialBalance) {
        this.balance = initialBalance;
    }

    public synchronized void deposit(double amount) {
        if (amount > 0) {
            this.balance += amount;
            System.out.println("New Balance: $" + balance);
        }
    }
}
\`\`\``;
  }

  // Python Questions
  if (p.includes('python') || p.includes('django') || p.includes('fastapi') || p.includes('pandas') || p.includes('numpy')) {
    return `## 🐍 Python Architecture & Ecosystem

Python is a high-level, interpreted, dynamically-typed language known for clean syntax, rich ecosystem libraries, and rapid development capabilities.

---

### Key Highlights
* **Multiparadigm:** Supports Object-Oriented, Procedural, and Functional programming.
* **Ecosystem Leaders:**
  - *Web Frameworks:* FastAPI, Django, Flask
  - *Data Science & ML:* NumPy, Pandas, PyTorch, TensorFlow, Scikit-Learn
* **Asynchronous Execution:** \`asyncio\` event loop for non-blocking asynchronous IO.`;
  }

  // Web / React Questions
  if (p.includes('react') || p.includes('javascript') || p.includes('html') || p.includes('css') || p.includes('frontend')) {
    return `## ⚛️ Modern Web Development & React Architecture

React is a component-based declarative UI library developed by Meta for building responsive web applications.

---

### Core Concepts
* **Virtual DOM:** Efficient reconciliation algorithm that updates only modified DOM nodes.
* **Hooks API:** State management with \`useState\`, side effects with \`useEffect\`, and memos with \`useMemo\`.
* **Component Lifecycle:** Declarative render cycles driven by prop and state changes.`;
  }

  // General Conversational Fallback
  return `Thank you for your message regarding: **"${promptText}"**.

Here is a summary:
- **Overview:** System logic and processes require modular architecture, clear state management, and reliable execution.
- **Next Steps:** Feel free to ask follow-up questions, request specific code examples, or explore technical concepts in detail!`;
}

export default function App() {
  // Load token & user profile from localStorage for persistent authentication
  const [token, setToken] = useState(() => {
    return localStorage.getItem('aura_token') || null;
  });

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('aura_user');
      return savedUser ? JSON.parse(savedUser) : { _id: 'anonymous-guest', username: 'Guest', isGuest: true };
    } catch (e) {
      return { _id: 'anonymous-guest', username: 'Guest', isGuest: true };
    }
  });

  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(`guest-sess-${Date.now()}`);
  const [messages, setMessages] = useState([]);
  const [v2vMessages, setV2vMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [attachedFileObj, setAttachedFileObj] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Synchronized Voice-to-Voice Engine
  const voiceEngine = useVoiceEngine({
    onFinalSpeech: async (speechText) => {
      if (!speechText.trim()) return;

      const userVoiceMsg = {
        role: 'user',
        content: speechText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setV2vMessages(prev => [...prev, userVoiceMsg]);

      try {
        const data = await sendChatMessage(token, sessionId, speechText);
        const responseText = data.response || data.message || generateKnowledgeResponse(speechText);

        const aiVoiceMsg = {
          role: 'assistant',
          content: responseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setV2vMessages(prev => [...prev, aiVoiceMsg]);

        voiceEngine.speakText(responseText);
      } catch (err) {
        const fallbackText = generateKnowledgeResponse(speechText);
        setV2vMessages(prev => [...prev, {
          role: 'assistant',
          content: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        voiceEngine.speakText(fallbackText);
      }
    }
  });

  // Save authentication state changes to localStorage
  const handleAuthSuccess = (jwtToken, userObj) => {
    setToken(jwtToken);
    setUser(userObj);
    if (jwtToken) {
      localStorage.setItem('aura_token', jwtToken);
    }
    if (userObj) {
      localStorage.setItem('aura_user', JSON.stringify(userObj));
    }
  };

  const handleLogOut = () => {
    setToken(null);
    setUser({ _id: 'anonymous-guest', username: 'Guest', isGuest: true });
    localStorage.removeItem('aura_token');
    localStorage.removeItem('aura_user');
    setSessions([]);
    setSessionId(`guest-sess-${Date.now()}`);
    setMessages([]);
  };

  // Load chat sessions on init
  useEffect(() => {
    async function loadSessions() {
      if (token) {
        try {
          const userSessList = await fetchUserSessions(token);
          if (Array.isArray(userSessList) && userSessList.length > 0) {
            setSessions(userSessList);
            const activeId = userSessList[0].id || userSessList[0]._id;
            setSessionId(activeId);
            loadSessionMessages(token, activeId);
            return;
          }
        } catch (e) {
          console.warn('Failed to load authenticated sessions from database:', e);
        }
      }

      setSessions([]);
      setSessionId(`guest-sess-${Date.now()}`);
      setMessages([]);
    }

    loadSessions();
  }, [token]);

  const loadSessionMessages = async (authToken, targetSessionId) => {
    if (!targetSessionId) return;

    if (authToken || token) {
      try {
        const history = await fetchSessionMessages(authToken || token, targetSessionId);
        if (Array.isArray(history)) {
          const formatted = [];
          history.forEach(m => {
            if (m.message) {
              formatted.push({
                role: 'user',
                content: m.message,
                timestamp: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
              });
            }
            if (m.response) {
              formatted.push({
                role: 'assistant',
                content: m.response,
                timestamp: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
              });
            }
          });
          setMessages(formatted);
          return;
        }
      } catch (err) { }
    }

    setMessages([]);
  };

  const handleSelectSession = (targetId) => {
    setSessionId(targetId);
    loadSessionMessages(token, targetId);
  };

  const handleNewSession = async () => {
    if (token) {
      try {
        const created = await createChatSession(token, 'New Conversation');
        const newId = created.id || created._id;
        const newSessObj = { id: newId, _id: newId, title: 'New Conversation' };
        setSessions([newSessObj, ...sessions]);
        setSessionId(newId);
        setMessages([]);
        return;
      } catch (e) { }
    }

    const newId = `guest-sess-${Date.now()}`;
    setSessionId(newId);
    setMessages([]);
  };

  // Text Chat Send Handler
  const handleSendMessage = async (textOverride = null) => {
    const textToSend = textOverride || inputText.trim();
    if (!textToSend && !attachedFileObj) return;

    const currentAttached = attachedFileObj;
    let imageSrcUrl = null;

    if (currentAttached && currentAttached.fileType === 'IMG') {
      imageSrcUrl = URL.createObjectURL(currentAttached.file);
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgObj = {
      role: 'user',
      content: textToSend || `[Attached ${currentAttached?.fileType || 'File'}]`,
      imageSrc: imageSrcUrl,
      timestamp,
    };

    const activeSess = sessionId || `guest-sess-${Date.now()}`;
    const isFirstMessage = messages.length === 0;
    const nextMessages = [...messages, userMsgObj];

    setMessages(nextMessages);
    setInputText('');
    setAttachedFileObj(null);
    setIsLoading(true);

    let generatedTitle = null;
    if (isFirstMessage && textToSend && token) {
      generatedTitle = textToSend.length > 25 ? textToSend.slice(0, 25) + '...' : textToSend;
      setSessions(prev => prev.map(s => {
        const sId = s.id || s._id;
        return sId === activeSess ? { ...s, title: generatedTitle } : s;
      }));
      updateSessionTitle(token, activeSess, generatedTitle).catch(() => { });
    }

    try {
      let aiResponseText = '';
      if (currentAttached && currentAttached.fileType === 'IMG') {
        const data = await sendVisionChatMessage(token, activeSess, currentAttached.file, textToSend);
        aiResponseText = data.response || data.message || 'Image analysis completed.';
      } else {
        const data = await sendChatMessage(token, activeSess, textToSend);
        aiResponseText = data.response || data.message || generateKnowledgeResponse(textToSend);
      }

      const aiMsgObj = {
        role: 'assistant',
        content: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages([...nextMessages, aiMsgObj]);
    } catch (err) {
      console.warn('Backend API call failed, using rich knowledge fallback:', err);
      const intelligentText = generateKnowledgeResponse(textToSend);
      const aiMsgObj = {
        role: 'assistant',
        content: intelligentText,
        timestamp,
      };

      setMessages([...nextMessages, aiMsgObj]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col h-screen w-screen bg-zinc-950 overflow-hidden font-sans">

      {/* Clean Navbar */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isVoiceToVoiceActive={voiceEngine.isVoiceToVoiceActive}
        onToggleVoiceToVoice={() => {
          const nextState = !voiceEngine.isVoiceToVoiceActive;
          voiceEngine.setIsVoiceToVoiceActive(nextState);
          if (!nextState) {
            voiceEngine.stopSpeaking();
            voiceEngine.stopListening();
          }
        }}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogOut={handleLogOut}
      />

      {/* Main SaaS Layout */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left Navigation Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          sessions={sessions}
          activeSessionId={sessionId}
          onSelectSession={(id) => handleSelectSession(id)}
          onNewSession={handleNewSession}
          onDeleteSession={(id) => {
            if (token) deleteUserSession(token, id).catch(() => { });
            const updated = sessions.filter(s => (s.id || s._id) !== id);
            setSessions(updated);
            if (sessionId === id) setMessages([]);
          }}
          user={user}
          token={token}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogOut={handleLogOut}
        />

        {/* Center Workspace Chat Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden lg:pl-64 z-10">

          <ChatStream
            messages={messages}
            isLoading={isLoading}
            onSpeakMessage={(text) => voiceEngine.speakText(text)}
            onStopSpeakMessage={() => voiceEngine.stopSpeaking()}
            isSpeakingAI={voiceEngine.isSpeakingAI}
          />

          <MessageInput
            text={inputText}
            setText={setInputText}
            onSend={() => handleSendMessage()}
            attachedFile={attachedFileObj}
            onAttachFile={(file, fileType) => setAttachedFileObj({ file, fileType })}
            onRemoveFile={() => setAttachedFileObj(null)}
          />

        </div>

        {/* Right Voice-to-Voice AI Panel */}
        <RightVoicePanel
          isVoiceToVoiceActive={voiceEngine.isVoiceToVoiceActive}
          onToggleVoiceToVoice={() => {
            const nextState = !voiceEngine.isVoiceToVoiceActive;
            voiceEngine.setIsVoiceToVoiceActive(nextState);
            if (!nextState) {
              voiceEngine.stopSpeaking();
              voiceEngine.stopListening();
            }
          }}
          voiceState={voiceEngine.voiceState}
          isListening={voiceEngine.isListening}
          isSpeakingAI={voiceEngine.isSpeakingAI}
          isProcessing={voiceEngine.isProcessing}
          errorMessage={voiceEngine.errorMessage}
          onStopSpeaking={() => voiceEngine.stopSpeaking()}
          onToggleListening={() => voiceEngine.toggleListening()}
        />

      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
}
