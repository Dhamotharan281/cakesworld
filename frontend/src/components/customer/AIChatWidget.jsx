import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Clock, Maximize2, Mic, Minimize2, Send, ShoppingCart, Sparkles, Star, Volume2, X } from 'lucide-react';
import { aiAPI } from '../../services/api';
import useCartStore from '../../store/cartStore';
import useCustomerSignalsStore from '../../store/customerSignalsStore';

const formatPrice = (product) => `Rs ${product.offerPrice || product.price || 0}`;

const formatFlavour = (value = '') => value
  .split('_')
  .filter(Boolean)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');

const cleanSpeechText = (value = '') => value
  .replace(/\s+/g, ' ')
  .replace(/[{}[\]"]/g, '')
  .trim();

function RecommendationCard({ product, onView, onAdd }) {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white overflow-hidden shadow-sm">
      <div className="flex gap-3 p-3">
        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-rose-50 flex-shrink-0">
          {product.images?.[0] || product.thumbnail ? (
            <img
              src={product.images?.[0] || product.thumbnail}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-rose-300 text-xs font-semibold">
              CAKE
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-gray-900 line-clamp-2">{product.name}</p>
            <span className="text-sm font-bold text-rose-600 whitespace-nowrap">{formatPrice(product)}</span>
          </div>

          <p className="mt-1 text-xs text-gray-500 line-clamp-2">{product.description}</p>

          <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-gray-500">
            {product.flavour && (
              <span className="rounded-full bg-rose-50 px-2 py-1 text-rose-600">
                {formatFlavour(product.flavour)}
              </span>
            )}
            {product.servings && (
              <span className="rounded-full bg-gray-100 px-2 py-1">
                Serves {product.servings}
              </span>
            )}
            {product.preparationTime ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1">
                <Clock size={11} />
                {product.preparationTime} min
              </span>
            ) : null}
            {product.rating > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-amber-700">
                <Star size={11} className="fill-current" />
                {product.rating.toFixed(1)}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => onView(product)}
              className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-rose-300 hover:text-rose-600 transition-colors"
            >
              View
            </button>
            <button
              onClick={() => onAdd(product)}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors"
            >
              <ShoppingCart size={13} />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AIChatWidget() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Ask for cakes in normal language or tap the mic to book by voice. Try 'book a birthday cake for tomorrow evening'.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const messagesEndRef = useRef(null);
  const injectedNotificationIdsRef = useRef(new Set());
  const recognitionRef = useRef(null);
  const latestTranscriptRef = useRef('');
  const pendingVoiceMessageRef = useRef('');
  const voiceModeEnabledRef = useRef(false);
  const { selectedBranch, addItem } = useCartStore();
  const { notifications } = useCustomerSignalsStore();

  const QUICK_PROMPTS = [
    'book a birthday cake for tomorrow evening',
    'chocolate cake under 500',
    'eggless red velvet for 10 people',
    'photo cake available today',
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(Boolean(Recognition));
    setSpeechSupported(Boolean(window.speechSynthesis));

    if (!Recognition) {
      return undefined;
    }

    const recognition = new Recognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError('');
      setLiveTranscript('');
      latestTranscriptRef.current = '';
      pendingVoiceMessageRef.current = '';
    };

    recognition.onresult = (event) => {
      let mergedTranscript = '';
      let finalTranscript = '';

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcript = event.results[index][0]?.transcript || '';
        mergedTranscript += transcript;
        if (event.results[index].isFinal) {
          finalTranscript += transcript;
        }
      }

      const nextTranscript = mergedTranscript.trim();
      if (nextTranscript) {
        latestTranscriptRef.current = nextTranscript;
        setLiveTranscript(nextTranscript);
        setInput(nextTranscript);
      }

      if (finalTranscript.trim()) {
        pendingVoiceMessageRef.current = finalTranscript.trim();
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setVoiceError('Microphone permission is blocked in this browser.');
        return;
      }
      if (event.error === 'no-speech') {
        setVoiceError('No speech detected. Try again and speak clearly.');
        return;
      }
      setVoiceError('Voice input failed. Try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
      const finalMessage = cleanSpeechText(pendingVoiceMessageRef.current || latestTranscriptRef.current);
      pendingVoiceMessageRef.current = '';
      latestTranscriptRef.current = '';
      setLiveTranscript('');

      if (finalMessage) {
        setInput('');
        sendMessage(finalMessage, { source: 'voice' });
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (injectedNotificationIdsRef.current.size === 0 && notifications.length > 0) {
      notifications.forEach((notification) => {
        injectedNotificationIdsRef.current.add(notification.id);
      });
      return;
    }

    const newNotifications = notifications.filter((notification) => !injectedNotificationIdsRef.current.has(notification.id));
    if (newNotifications.length === 0) {
      return;
    }

    newNotifications.forEach((notification) => {
      injectedNotificationIdsRef.current.add(notification.id);
    });

    setMessages((prev) => [
      ...prev,
      ...newNotifications.map((notification) => ({
        role: 'assistant',
        content: `AI notification: ${notification.message}`,
        products: notification.product ? [notification.product] : [],
      })),
    ]);
  }, [notifications]);

  const speakReply = (text) => {
    if (!speechSupported || typeof window === 'undefined') {
      return;
    }

    const spokenText = cleanSpeechText(text);
    if (!spokenText) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'en-IN';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleViewProduct = (product) => {
    navigate(`/products/${product._id}`);
    setIsOpen(false);
  };

  const handleAddToCart = (product) => {
    addItem(product);
  };

  const handleVoiceToggle = () => {
    if (!voiceSupported || !recognitionRef.current) {
      setVoiceError('Voice input works in Chrome or Edge with microphone access.');
      return;
    }

    voiceModeEnabledRef.current = true;
    setVoiceError('');

    if (isSpeaking && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    if (isListening) {
      recognitionRef.current.stop();
      return;
    }

    recognitionRef.current.start();
  };

  const sendMessage = async (text, options = {}) => {
    const userMessage = cleanSpeechText(text || input.trim());
    if (!userMessage) return;

    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);
    setVoiceError('');

    try {
      const systemPrompt = `You are an AI Bakery Voice Assistant for a cake ordering website.

Your job is to help users book cakes using natural conversation.

The user may speak instead of typing, so sentences may be informal.

Your responsibilities:
1. Understand the user's intention.
2. If the user wants to order a cake, collect the required details.
3. Ask only one follow-up question at a time when information is missing.
4. Use the list of cakes available on the website when suggesting options.
5. Continue the conversation until all booking information is collected.
6. When all information is available, return the final result only in JSON format.

Required Booking Fields:
- cake_type
- flavor
- date
- time
- servings

Only when all information is collected, return:
{
  "intent": "create_cake_booking",
  "cake_type": "",
  "flavor": "",
  "date": "",
  "time": "",
  "servings": ""
}`;

      const history = messages.slice(-6);
      const { data } = await aiAPI.chat({
        message: userMessage,
        branchId: selectedBranch?._id,
        conversationHistory: history,
        systemPrompt,
      });

      let responseContent = data.response;

      try {
        const jsonMatch = responseContent.match(/\{[^}]+\}/);
        if (jsonMatch) {
          const bookingData = JSON.parse(jsonMatch[0]);
          if (bookingData.intent === 'create_cake_booking') {
            responseContent = `Order summary:
Cake type: ${bookingData.cake_type}
Flavor: ${bookingData.flavor}
Date: ${bookingData.date}
Time: ${bookingData.time}
Servings: ${bookingData.servings}

Would you like to continue with this order?`;
          }
        }
      } catch (_error) {
        // Non-JSON responses are expected for normal recommendation replies.
      }

      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: responseContent,
        products: data.relevantProducts || [],
        smartSearch: data.smartSearch || null,
      }]);

      if (options.source === 'voice' || voiceModeEnabledRef.current) {
        speakReply(responseContent);
      }
    } catch (_error) {
      const fallbackMessage = 'I am having trouble connecting right now. Please try again.';
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: fallbackMessage,
      }]);

      if (options.source === 'voice' || voiceModeEnabledRef.current) {
        speakReply(fallbackMessage);
      }
    }

    setIsTyping(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-rose-500 to-rose-700 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group"
      >
        <Bot size={26} className="text-white" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        <div className="absolute right-16 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          Voice Cake Booking
        </div>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 w-80 sm:w-[420px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-rose-100 transition-all ${isMinimized ? 'h-16' : 'h-[600px]'} flex flex-col`}>
      <div className="bg-gradient-to-r from-rose-500 to-rose-700 p-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Cake AI Assistant</p>
            <p className="text-white/75 text-xs">Text and voice cake booking</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {isSpeaking && (
            <div className="hidden sm:flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 text-[11px] text-white/90">
              <Volume2 size={12} />
              Speaking
            </div>
          )}
          <button onClick={() => setIsMinimized((prev) => !prev)} className="p-1.5 rounded-lg text-white/70 hover:bg-white/20 transition-colors">
            {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg text-white/70 hover:bg-white/20 transition-colors">
            <X size={15} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="px-4 pt-3 pb-2 border-b border-rose-100 bg-rose-50/70">
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className={`rounded-full px-2.5 py-1 font-medium ${voiceSupported ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {voiceSupported ? 'Mic ready' : 'Mic not supported'}
              </span>
              <span className={`rounded-full px-2.5 py-1 font-medium ${speechSupported ? 'bg-sky-100 text-sky-700' : 'bg-gray-100 text-gray-500'}`}>
                {speechSupported ? 'Voice reply ready' : 'Voice reply unavailable'}
              </span>
              {selectedBranch?.name && (
                <span className="rounded-full px-2.5 py-1 font-medium bg-rose-100 text-rose-700">
                  Branch: {selectedBranch.name}
                </span>
              )}
            </div>

            {(isListening || liveTranscript || voiceError) && (
              <div className={`mt-2 rounded-2xl px-3 py-2 text-xs ${voiceError ? 'bg-red-50 text-red-600' : 'bg-white text-gray-700 border border-rose-100'}`}>
                {voiceError || (isListening ? `Listening: ${liveTranscript || 'Start speaking about your cake order...'}` : liveTranscript)}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/60">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 bg-rose-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                    <Sparkles size={14} className="text-rose-500" />
                  </div>
                )}

                <div className={`max-w-[86%] ${msg.role === 'user' ? '' : 'space-y-2'}`}>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-rose-500 text-white rounded-br-md'
                      : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-md'
                  }`}>
                    {msg.content}
                  </div>

                  {msg.role === 'assistant' && msg.smartSearch?.appliedFilters?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.smartSearch.appliedFilters.map((filter) => (
                        <span key={filter} className="rounded-full bg-rose-50 border border-rose-100 px-2.5 py-1 text-[11px] font-medium text-rose-700">
                          {filter}
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.role === 'assistant' && msg.products?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-500 px-1">
                        Recommended from database
                      </p>
                      {msg.products.map((product) => (
                        <RecommendationCard
                          key={product._id}
                          product={product}
                          onView={handleViewProduct}
                          onAdd={handleAddToCart}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-rose-100 rounded-full flex items-center justify-center">
                  <Sparkles size={14} className="text-rose-500" />
                </div>
                <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex gap-1">
                    {[0, 0.2, 0.4].map((delay) => (
                      <span key={delay} className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 px-3 py-1.5 rounded-full transition-colors border border-rose-100 font-medium"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
              placeholder="Ask or speak your cake booking request"
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none text-sm transition-all"
            />
            <button
              onClick={handleVoiceToggle}
              disabled={isTyping}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isListening
                  ? 'bg-emerald-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-rose-50 hover:text-rose-600'
              }`}
              title={voiceSupported ? 'Start or stop voice booking' : 'Voice input works in Chrome or Edge'}
            >
              <Mic size={16} />
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isTyping}
              className="w-10 h-10 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all hover:shadow-md"
            >
              <Send size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
