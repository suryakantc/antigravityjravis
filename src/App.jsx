import React, { useState, useEffect, useRef } from 'react';
import * as webllm from "@mlc-ai/web-llm";
import './index.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputBox, setInputBox] = useState('');
  const [status, setStatus] = useState('Initializing Engine...');
  const [loadProgress, setLoadProgress] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [engine, setEngine] = useState(null);
  const chatEndRef = useRef(null);

  // Initialize the OFFLINE Browser Engine
  useEffect(() => {
    async function initEngine() {
      try {
        const selectedModel = "TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC";
        
        const chat = new webllm.MLCEngine();
        
        chat.setInitProgressCallback((report) => {
          setLoadProgress(Math.round(report.progress * 100));
          setStatus(`Loading Neural Brain: ${Math.round(report.progress * 100)}%`);
        });

        await chat.reload(selectedModel);
        setEngine(chat);
        setStatus('Jarvis Offline: Ready');
      } catch (err) {
        console.error(err);
        setStatus('Hardware Error: WebGPU not found');
      }
    }
    initEngine();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Male')) || voices[0];
    utterance.rate = 0.9;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const sendQuery = async () => {
    if (!inputBox.trim() || !engine) return;
    
    const userMessage = inputBox;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInputBox('');
    setStatus('Jarvis is reasoning...');

    try {
      const messages_payload = [
        { role: "system", content: "You are AntiGravity Jarvis, a professional offline AI assistant. Keep responses short and futuristic. Use 'Sir'." },
        ...messages.map(m => ({ role: m.role === 'jarvis' ? 'assistant' : 'user', content: m.text })),
        { role: "user", content: userMessage }
      ];

      const reply = await engine.chat.completions.create({
        messages: messages_payload,
      });

      const jarvisText = reply.choices[0].message.content;
      setMessages(prev => [...prev, { role: 'jarvis', text: jarvisText }]);
      setStatus('Jarvis Offline: Ready');
      speak(jarvisText);

    } catch (error) {
      console.error(error);
      setStatus('Engine Error');
    }
  };

  return (
    <div className="hud-container">
      {/* SIDEBAR */}
      <aside className="hud-sidebar glass-panel">
        <div className="sidebar-brand">
          <div className="brand-logo">AG</div>
          <h2>JARVIS</h2>
        </div>
        <nav className="sidebar-nav">
          <button className={`nav-btn ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
            <i className="icon">💬</i> Core Chat
          </button>
          <button className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <i className="icon">⚙️</i> Architecture
          </button>
        </nav>
        <div className="sidebar-footer">
          <button className="danger-btn" onClick={() => setMessages([])}>Reset HUD</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="hud-main glass-panel">
        <header className="main-header">
          <div className="header-title">
            <h3>LOCAL BROWSER AGENT</h3>
          </div>
          <div className={`status-badge ${engine ? 'online' : 'offline'}`}>
            <span className="dot"></span> {status}
          </div>
        </header>

        {activeTab === 'chat' && (
          <div className="chat-layout">
            {/* Loading Overlay */}
            {!engine && (
              <div className="loading-overlay">
                <div className="loader-box">
                  <h2>Initializing Neural Weights</h2>
                  <div className="progress-bar-large">
                    <div className="fill" style={{width: `${loadProgress}%`}}></div>
                  </div>
                  <p>Downloading local brain to browser cache: {loadProgress}%</p>
                  <p className="note">Note: First load takes a moment. Future loads are instant and offline.</p>
                </div>
              </div>
            )}

            <div className="avatar-container">
              <div className={`hologram-orb ${isSpeaking ? 'speaking' : 'idle'}`}>
                 <div className="orb-core"></div>
                 <div className="orb-ring"></div>
                 <div className="orb-ring-outer"></div>
              </div>
            </div>

            <div className="chat-window">
              <div className="messages-area">
                {messages.length === 0 && engine && (
                  <div className="empty-state">
                    <p>Sir, my neural network is now local to your browser. No internet is required from this point on. How may I assist?</p>
                  </div>
                )}
                {messages.map((msg, index) => (
                  <div key={index} className={`message-row ${msg.role}`}>
                    <div className="message-bubble">{msg.text}</div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              
              <div className="input-container">
                <input 
                  type="text" 
                  className="command-input" 
                  placeholder={engine ? "Enter command..." : "Waiting for Brain..."} 
                  value={inputBox}
                  onChange={e => setInputBox(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendQuery()}
                  disabled={!engine}
                />
                <button className="execute-btn" onClick={sendQuery} disabled={!engine}>
                  EXECUTE
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="modules-layout">
            <h2>Offline Architecture</h2>
            <p>This agent uses <strong>WebLLM</strong> and <strong>WebGPU</strong> to run a Llama-class model directly on your local graphics card.</p>
            <p>Once the page is loaded, the internet can be disconnected entirely.</p>
          </div>
        )}
      </main>
      
      {/* STATS PANEL */}
      <aside className="hud-stats glass-panel">
        <div className="stats-header">
          <h3>SYSTEM STATS</h3>
        </div>
        <div className="stat-box">
          <span className="label">Engine</span>
          <span className="value">WebLLM</span>
        </div>
        <div className="stat-box">
          <span className="label">Inference Mode</span>
          <span className="value highlight-text">Local WebGPU</span>
        </div>
        <div className="stat-box">
          <span className="label">Connection</span>
          <span className="value" style={{color: '#ff3366'}}>OFFLINE</span>
        </div>
        <div className="system-log">
          <h4>SYSTEM LOG</h4>
          <div className="log-entries">
            <p>[SYS] WebGPU Check: OK</p>
            <p>[SYS] Model: TinyLlama-1.1B</p>
            {engine && <p className="highlight-text">[SYS] Engine Hot</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default App;
