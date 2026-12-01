import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { generateResponse } from '../../data/chatbotKnowledge';
import { useLanguage } from '../../i18n';

export default function Chatbot() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'bot',
    text: 'Bonjour a vous! 👋 Je suis l’assistant Kamersolve. Comment puis-je vous aider ?'
  }]);
  const [input, setInput] = useState('');
  const end = useRef(null);

  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    setMessages(current => [...current, { role: 'user', text }, { role: 'bot', text: generateResponse(text) }]);
  };

  return (
    <>
      <button
        className="chat-toggle"
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-label={t(open ? 'Fermer l’assistant' : 'Ouvrir l’assistant')}
        aria-expanded={open}
        aria-controls={open ? 'kamersolve-chat' : undefined}
      >
        {open ? <X aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
      </button>
      {open && (
        <section className="chatbot" id="kamersolve-chat" aria-label={t('Assistant')}>
          <div className="chat-head">
            <div><strong>{t('Kamersolve Assistant')}</strong><span>{t('Entraide locale')}</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('Fermer l’assistant')}><X size={18} aria-hidden="true" /></button>
          </div>
          <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions">
            {messages.map((message, index) => (
              <div key={index} className={`chat-message ${message.role}`}>
                {message.role === 'bot' ? t(message.text) : message.text}
              </div>
            ))}
            <div ref={end} />
          </div>
          <div className="chat-input">
            <label className="visually-hidden" htmlFor="chat-question">{t('Posez votre question...')}</label>
            <input id="chat-question" value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => event.key === 'Enter' && send()} placeholder={t('Posez votre question...')} />
            <button type="button" onClick={send} disabled={!input.trim()} aria-label={t('Envoyer le message')}><Send size={17} aria-hidden="true" /></button>
          </div>
        </section>
      )}
    </>
  );
}
