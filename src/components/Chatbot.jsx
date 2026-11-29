import React, { useState, useRef, useEffect } from 'react';
import { FaCommentDots, FaTimes, FaPaperPlane, FaRobot, FaUser, FaSpinner, FaTrash } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';

// The API Key will be loaded from your .env file
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

// Advanced Text Parser for bold (**text**) and Links ([text](url))
const renderMessageText = (text, closeBot) => {
    if (typeof text !== 'string') return text;

    // Split text by markdown links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = [];
    let lastIndex = 0;

    const renderBoldText = (str, baseKey) => {
        return str.split(/(\*\*.*?\*\*)/g).map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={`${baseKey}-${i}`} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
            }
            return <span key={`${baseKey}-${i}`}>{part}</span>;
        });
    };

    let match;
    while ((match = linkRegex.exec(text)) !== null) {
        // Push preceding text (with bold formatting)
        if (match.index > lastIndex) {
            parts.push(<span key={`text-${lastIndex}`}>{renderBoldText(text.slice(lastIndex, match.index), `t-${lastIndex}`)}</span>);
        }

        // Push Link component acting as a button
        const linkText = match[1];
        const linkUrl = match[2];
        parts.push(
            <div key={`link-${lastIndex}`} className="my-2">
                <Link
                    to={linkUrl}
                    onClick={closeBot}
                    className="inline-block px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold shadow-sm text-center w-full"
                >
                    {linkText}
                </Link>
            </div>
        );

        lastIndex = match.index + match[0].length;
    }

    // Push remaining text
    if (lastIndex < text.length) {
        parts.push(<span key={`text-${lastIndex}`}>{renderBoldText(text.slice(lastIndex), `t-${lastIndex}`)}</span>);
    }

    return parts.length > 0 ? parts : text;
};

const INITIAL_MESSAGE = { text: "Hello! I'm BloodBridge AI. I can answer questions about blood donation eligibility, universal blood groups, or help you register as a donor or request blood. How can I help you today?", isBot: true };

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);

    // Persistent LocalStorage state for messages
    const [messages, setMessages] = useState(() => {
        const saved = localStorage.getItem('bloodbridge_chat_history');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [INITIAL_MESSAGE];
            }
        }
        return [INITIAL_MESSAGE];
    });

    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const suggestedQuestions = [
        "How do I become a donor?",
        "What is the universal blood type?",
        "Can I request blood?"
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Save chat history to localStorage whenever messages change
    useEffect(() => {
        localStorage.setItem('bloodbridge_chat_history', JSON.stringify(messages));
        scrollToBottom();
    }, [messages, isOpen, isLoading]);

    const clearChat = () => {
        setMessages([INITIAL_MESSAGE]);
    };

    // Fallback static responses if no API key is provided
    const getStaticResponse = (userInput) => {
        const lowerInput = userInput.toLowerCase();

        if (lowerInput.includes('donate') && lowerInput.includes('age')) {
            return "You must be at least **18 years old** to donate blood in most regions. Additionally, you should be in good health and weigh at least **50 kg (110 lbs)**.";
        } else if (lowerInput.includes('universal')) {
            return "The universal blood donor type is **O negative (O-)**, meaning it can be given to patients of any blood type. The universal recipient is **AB positive (AB+)**, meaning they can receive any blood type.";
        } else if ((lowerInput.includes('register') && lowerInput.includes('donor')) || lowerInput.includes('donate')) {
            return "To become a donor, you can register here: [Register as Donor](/Blooddonarform)";
        } else if (lowerInput.includes('request') || lowerInput.includes('receive') || lowerInput.includes('need blood')) {
            return "If you are in need of blood, you can submit a request through our form: [Request Blood](/Bloodrequest)";
        } else if (lowerInput.includes('login')) {
            return "You can easily log back into your account here: [Login to Account](/login)";
        } else if (lowerInput.includes('leaderboard') || lowerInput.includes('ranking')) {
            return "Our leaderboard shows the top donors who have contributed the most. It's our way of recognizing their life-saving efforts!";
        } else if (lowerInput.includes('contact') || lowerInput.includes('help')) {
            return "You can reach out to us via the contact page: [Contact Us](/Contact)";
        } else {
            return "I'm still learning! You can ask me about universal blood types, the minimum age to donate, or how to register as a donor or request blood.";
        }
    };

    const fetchOpenAIResponse = async (userInput) => {
        try {
            const systemPrompt = `You are BloodBridge AI, a helpful and compassionate assistant for the Blood Bridge blood donation platform in India.
Your goal is to answer questions about blood donation, eligibility, universal blood types, and guide users on how to use the Blood Bridge website.
If the user wants to register, login, or request blood, ALWAYS provide them with a direct Markdown link formatted exactly. 
Use these EXACT markdown formats to generate button links for the user:
- [Register as Donor](/Blooddonarform)
- [Request Blood](/Bloodrequest)
- [Login to Account](/login)
- [General Registration](/register)
You are encouraged to use **bold** text for important keywords or emphasis. 
Keep responses concise, friendly, and medical-advice-free.`;

            const apiMessages = [
                { role: "system", content: systemPrompt },
                ...messages.map(msg => ({
                    role: msg.isBot ? "assistant" : "user",
                    content: typeof msg.text === 'string' ? msg.text : "Please use the navigation links provided."
                })),
                { role: "user", content: userInput }
            ];

            const response = await fetch("/nvidia-ai", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "meta/llama-3.1-8b-instruct",
                    messages: apiMessages,
                    temperature: 0.7,
                    max_tokens: 220
                })
            });

            const data = await response.json();

            if (data.error) {
                console.error("OpenAI API Error:", data.error);
                return "I'm having trouble connecting to my brain right now. Please check my API key or try again later!";
            }

            return data.choices[0].message.content;
        } catch (error) {
            console.error("Fetch Error:", error);
            return "Oops! Something went wrong while thinking. Check your console and network connection.";
        }
    };

    const sendMessage = async (textToSubmit) => {
        const trimmed = textToSubmit.trim();
        if (!trimmed || isLoading) return;

        const userMsg = { text: trimmed, isBot: false };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        if (OPENAI_API_KEY) {
            // Use Nvidia AI Dynamic logic
            const aiResponseText = await fetchOpenAIResponse(trimmed);
            setMessages(prev => [...prev, { text: aiResponseText, isBot: true }]);
        } else {
            // Fallback to static matching logic
            setTimeout(() => {
                const botMsg = { text: getStaticResponse(trimmed), isBot: true };
                setMessages(prev => [...prev, botMsg]);
            }, 800);
        }

        setIsLoading(false);
    };

    const handleSend = (e) => {
        e?.preventDefault();
        sendMessage(input);
    };

    return (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[99]">
            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-2xl w-[calc(100vw-2rem)] sm:w-[26rem] max-w-[400px] max-h-[85vh] flex flex-col overflow-hidden border border-gray-100 mb-4 transition-all duration-300 transform origin-bottom-right animate-in fade-in slide-in-from-bottom-4">
                    {/* Header */}
                    <div className="bg-red-600 text-white p-4 flex justify-between items-center shadow-md shrink-0">
                        <div className="flex items-center gap-2">
                            <FaRobot className="text-xl" />
                            <div>
                                <h3 className="font-bold text-lg tracking-wide leading-tight">BloodBridge AI</h3>
                                <div className="text-xs text-red-200 flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Online
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={clearChat}
                                className="text-red-200 hover:text-white transition-colors"
                                title="Clear Chat History"
                            >
                                <FaTrash size={14} />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-white hover:text-gray-200 transition-colors"
                            >
                                <FaTimes />
                            </button>
                        </div>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 p-4 overflow-y-auto min-h-[350px] h-full bg-slate-50 flex flex-col gap-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-2`}>
                                <div className={`flex max-w-[88%] gap-2 ${msg.isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${msg.isBot ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                        {msg.isBot ? <FaRobot size={14} /> : <FaUser size={14} />}
                                    </div>
                                    <div className={`p-3 rounded-2xl text-[14.5px] leading-relaxed ${msg.isBot ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm' : 'bg-red-600 text-white rounded-tr-sm shadow-md'}`}>
                                        {msg.isBot ? renderMessageText(msg.text, () => setIsOpen(false)) : msg.text}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex justify-start animate-in fade-in">
                                <div className="flex max-w-[85%] gap-2 flex-row">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm bg-red-100 text-red-600">
                                        <FaRobot size={14} />
                                    </div>
                                    <div className="px-5 py-4 rounded-2xl bg-white border border-gray-200 text-red-600 rounded-tl-sm shadow-sm flex items-center justify-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-bounce"></div>
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Replies - Only show if just 1 message (the greeting) */}
                    {messages.length === 1 && (
                        <div className="px-4 py-3 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto whitespace-nowrap scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                            {suggestedQuestions.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => sendMessage(q)}
                                    className="px-3 py-1.5 bg-red-50 text-red-700 text-xs font-semibold rounded-full border border-red-100 hover:bg-red-100 hover:border-red-200 transition-all shrink-0"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="p-3 bg-white border-t border-gray-200">
                        <form onSubmit={handleSend} className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type a message..."
                                disabled={isLoading}
                                className="flex-1 border border-gray-300 rounded-full px-4 py-2.5 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all text-sm shadow-inner bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="bg-red-600 text-white rounded-full w-10 h-10 hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0 shadow-md hover:shadow-lg"
                            >
                                <FaPaperPlane size={14} className="mr-0.5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-red-600 hover:bg-red-700 text-white rounded-full px-5 py-3 shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 hover:-translate-y-1 relative"
                >
                    {/* Notification Dot */}
                    <span className="absolute top-1 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-200 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-300"></span>
                    </span>

                    <FaCommentDots size={24} className="hover:scale-110 transition-transform" />
                    <span className="font-bold tracking-wide hidden sm:block">BloodBridge AI</span>
                </button>
            )}
        </div>
    );
};

export default Chatbot;
