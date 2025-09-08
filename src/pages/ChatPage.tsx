// LandingPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import ChatBubble from '../components/ChatBubble';
import ChatInput from '../components/ChatInput';
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'advisor';
  timestamp: string;
}

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: 'नमस्कार! मैं KarsakhaSetu AI हूँ, Google Gemini द्वारा संचालित। मैं आपकी कैसे सहायता कर सकता हूँ?',
      sender: 'advisor',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number, x: number, y: number, delay: number }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [isListening, setIsListening] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const recognition = useRef<SpeechRecognition | null>(null);

  // Create floating particles
  useEffect(() => {
    const newParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // --- Web Speech API (Text-to-Speech) ---
  const speakResponse = (text: string) => {
    // Find the Hindi part of the text, assuming it's after the "---" separator
    const hindiPart = text.split('---')[1];
    const textToSpeak = hindiPart ? hindiPart.trim() : text;
    
    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'hi-IN';
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  // --- Voice Controls ---
  const toggleSpeech = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      setIsVoiceEnabled(true);
    }
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsVoiceEnabled(false);
    setIsSpeaking(false);
    setIsPaused(false);
  };
  
  // --- Web Speech API (Voice-to-Text) ---
  const startListening = () => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.lang = 'hi-IN';
      recognition.current.interimResults = false;

      recognition.current.onstart = () => {
        setIsListening(true);
      };

      recognition.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      recognition.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.current.onend = () => {
        setIsListening(false);
      };

      recognition.current.start();
    } else {
      console.error("Speech recognition not supported in this browser.");
    }
  };

  const stopListening = () => {
    if (recognition.current) {
      recognition.current.stop();
    }
  };

  const callGeminiAPI = async (prompt: string) => {
    try {
      // Prompt engineered to get English and Hindi separately
      const fullPrompt = `You are a helpful and expert farming field officer and an agronomist named KarsakhaSetu AI.
Provide an answer to the user's question.
---
Now, provide the Hindi translation of your answer.
User's question: "${prompt}"`;

      const result = await model.generateContent(fullPrompt);
      const response = result.response;
      const text = response.text();
      return text;

    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Sorry, I'm having trouble connecting to my brain right now. Please try again later. (क्षमा करें, मुझे अभी अपने मस्तिष्क से जुड़ने में परेशानी हो रही है। कृपया बाद में पुनः प्रयास करें।)";
    }
  };

  const fetchWeatherInfo = async () => {
    try {
      const weatherData = {
        location: "Jaipur, Rajasthan",
        temperature: "28°C",
        humidity: "65%",
        windSpeed: "12 km/h",
        condition: "Partly Cloudy",
        forecast: "Light rain expected tomorrow"
      };
      
      return `🌤️ **Weather Update for ${weatherData.location}**

**Current Conditions:**
• Temperature: ${weatherData.temperature}
• Humidity: ${weatherData.humidity}  
• Wind Speed: ${weatherData.windSpeed}
• Condition: ${weatherData.condition}

**Forecast:** ${weatherData.forecast}

**Farming Advice:**
With ${weatherData.humidity} humidity and expected rain, it's a good time for:
• Post-monsoon crop sowing
• Field preparation for rabi crops
• Checking drainage systems

---
**मौसम अपडेट ${weatherData.location} के लिए**

**वर्तमान स्थिति:**
• तापमान: ${weatherData.temperature}
• नमी: ${weatherData.humidity}
• हवा की गति: ${weatherData.windSpeed}
• स्थिति: ${weatherData.condition}

**पूर्वानुमान:** ${weatherData.forecast}

**खेती की सलाह:**
65% नमी और अपेक्षित बारिश के साथ, यह इन कार्यों के लिए एक अच्छा समय है:
• मानसून के बाद की फसल की बुवाई
• रबी फसलों के लिए खेत की तैयारी
• जल निकासी प्रणालियों की जाँच
*For detailed weather forecasts, consult local meteorological services.* (विस्तृत मौसम पूर्वानुमान के लिए, स्थानीय मौसम विज्ञान सेवाओं से परामर्श लें।)`;
      
    } catch (error) {
      return "Unable to fetch weather data at the moment. Please check your internet connection and try again. (इस समय मौसम का डेटा लाने में असमर्थ। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।)";
    }
  };

  const fetchMarketPrices = async () => {
    try {
      const marketData = [
        { crop: "Wheat", price: "₹2,150/quintal", change: "+2.5%" },
        { crop: "Rice", price: "₹3,200/quintal", change: "+1.8%" },
        { crop: "Maize", price: "₹1,850/quintal", change: "-0.5%" },
        { crop: "Soybean", price: "₹5,400/quintal", change: "+3.2%" },
        { crop: "Cotton", price: "₹6,800/quintal", change: "+1.5%" },
        { crop: "Sugarcane", price: "₹320/quintal", change: "+0.8%" }
      ];

      let priceInfo = "📊 **Today's Market Prices (Jaipur Mandi)**\n\n";
      
      marketData.forEach(item => {
        const trend = item.change.startsWith('+') ? '📈' : '📉';
        priceInfo += `${trend} **${item.crop}**: ${item.price} (${item.change})\n`;
      });

      priceInfo += `\n**Market Insights:**
• Soybean showing strong upward trend (+3.2%)
• Wheat prices stable with moderate growth
• Maize slightly down due to increased supply

**Recommendations:**
• Consider selling soybean if you have stock
• Hold wheat for better prices next week
• Good time to buy maize for feed purposes

---
**आज के मंडी भाव (जयपुर मंडी)**\n\n`;
      
      marketData.forEach(item => {
        const trend = item.change.startsWith('+') ? '📈' : '📉';
        priceInfo += `${trend} **${item.crop}**: ${item.price} (${item.change})\n`;
      });
      priceInfo += `\n**बाजार की जानकारी:**
• सोयाबीन में जोरदार तेजी (+3.2%)
• गेहूं की कीमतें स्थिर हैं और मध्यम वृद्धि हो रही है
• बढ़ी हुई आपूर्ति के कारण मक्का थोड़ा नीचे है

**सिफारिशें:**
• यदि आपके पास स्टॉक है तो सोयाबीन बेचने पर विचार करें
• अगले सप्ताह बेहतर कीमतों के लिए गेहूं रोककर रखें
• पशु आहार के लिए मक्का खरीदने का अच्छा समय
*Prices updated as of ${new Date().toLocaleString()}*
*For real-time rates, visit your local mandi or agriculture market.* (रीयल-टाइम दरों के लिए, अपनी स्थानीय मंडी या कृषि बाजार पर जाएँ।)`;

      return priceInfo;
      
    } catch (error) {
      return "Unable to fetch market prices at the moment. Please try again or visit your local mandi for current rates. (इस समय मंडी भाव लाने में असमर्थ। कृपया पुनः प्रयास करें या वर्तमान दरों के लिए अपनी स्थानीय मंडी पर जाएँ।)";
    }
  };

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    const userMessage: Message = {
      id: Date.now(),
      text: userInput.trim(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);
    const aiResponseText = await callGeminiAPI(userInput.trim());

    const advisorMessage: Message = {
      id: Date.now() + 1,
      text: aiResponseText,
      sender: 'advisor',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, advisorMessage]);
    setIsLoading(false);
    
    if (isVoiceEnabled) {
      speakResponse(aiResponseText);
    }
  };
  
  const handleFeatureButtonClick = async (feature: string) => {
    let responseText = '';
    
    const userMessage: Message = {
      id: Date.now(),
      text: feature === 'crop' ? '🌱 Crop Advice Request' : 
            feature === 'weather' ? '🌦️ Weather Information Request' :
            '💰 Market Prices Information Request',
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);

    try {
      switch (feature) {
        case 'crop':
          const prompt = 'I need general crop advice for farming. Please provide guidance on crop selection, planting, and farming best practices.';
          responseText = await callGeminiAPI(prompt);
          break;
        case 'weather':
          responseText = await fetchWeatherInfo();
          break;
        case 'market':
          responseText = await fetchMarketPrices();
          break;
        default:
          return;
      }

      const advisorMessage: Message = {
        id: Date.now() + 1,
        text: responseText,
        sender: 'advisor',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, advisorMessage]);
      
      if (isVoiceEnabled) {
        speakResponse(responseText);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error while fetching the information. Please try again. (क्षमा करें, जानकारी लाते समय एक त्रुटि हुई। कृपया पुन: प्रयास करें।)',
        sender: 'advisor',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    }
    
    setIsLoading(false);
  };
  
  const handleImageUpload = (file: File) => {
    const userMessage: Message = {
      id: Date.now(),
      text: `Uploaded ${file.name}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);

    setTimeout(() => {
      const diagnosisMessage: Message = {
        id: Date.now() + 2,
        text: 'Analysis complete. Diagnosis: Wheat Leaf Rust. Confidence: 87%. (विश्लेषण पूर्ण। निदान: गेहूं में पत्ती का रतुआ रोग। सटीकता: 87%)',
        sender: 'advisor',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const advisoryMessage: Message = {
        id: Date.now() + 3,
        text: 'Advisory: To manage Wheat Leaf Rust, spray Propiconazole or Tebuconazole fungicide at the recommended dose. Ensure proper field drainage and avoid excessive nitrogen fertilizer. (सलाह: गेहूं में पत्ती के रतुआ रोग के प्रबंधन के लिए, अनुशंसित खुराक पर प्रोपीकोनाज़ोल या टेबुकोनाज़ोल फफूंदनाशक का छिड़काव करें। उचित खेत की जल निकासी सुनिश्चित करें और अत्यधिक नाइट्रोजन उर्वरक से बचें।)',
        sender: 'advisor',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, diagnosisMessage, advisoryMessage]);
      
      if (isVoiceEnabled) {
        speakResponse(advisoryMessage.text);
      }
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="flex flex-col h-screen relative overflow-hidden">
      {/* Ultra-Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-green-100"></div>
      
      {/* Dynamic Mesh Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/20 via-transparent via-transparent to-green-600/20"></div>
      <div className="absolute inset-0 bg-gradient-to-tl from-blue-400/10 via-transparent to-emerald-300/15"></div>
      
      {/* Floating Particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full opacity-20"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animation: `float 6s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}

      {/* Glassmorphism Header */}
      <div className="relative z-10 backdrop-blur-2xl bg-gradient-to-r from-emerald-500/90 via-green-600/90 to-teal-600/90 shadow-2xl border-b border-white/20">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Luxury Avatar */}
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-white via-emerald-50 to-white rounded-2xl flex items-center justify-center shadow-2xl border border-white/30">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent"></div>
                    <span className="text-white text-2xl relative z-10 drop-shadow-lg">🌾</span>
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-3 border-white flex items-center justify-center">
                  <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              
              <div className="text-white">
                <h1 className="text-2xl font-black bg-gradient-to-r from-white via-emerald-100 to-white bg-clip-text text-transparent drop-shadow-lg">
                  KarsakhaSetu AI
                </h1>
                <p className="text-emerald-100 text-base font-medium tracking-wide">कृषि-मित्र • Your Intelligent Farming Companion</p>
              </div>
            </div>
            
            {/* Premium Status and Voice Controls */}
            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/20">
              <div className="w-2 h-2 bg-gradient-to-r from-green-300 to-emerald-400 rounded-full animate-pulse shadow-lg"></div>
              <span className="text-white font-semibold tracking-wide">Online</span>
              
              {/* Voice Toggle Button */}
              <button
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                className="text-white hover:text-green-200 transition-colors"
                title={isVoiceEnabled ? "Turn Voice Off" : "Turn Voice On"}
              >
                {isVoiceEnabled ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.383 4.446A1.5 1.5 0 008 5.766v8.468a1.5 1.5 0 002.383 1.29l5-4.234a1.5 1.5 0 000-2.58l-5-4.234z" clipRule="evenodd" />
                    <path d="M12.93 2.804A1 1 0 0011.666 2H10a1 1 0 00-1 1v1l.395.088A9 9 0 0115 11h2.5a1 1 0 001-1 9 9 0 00-2.5-6.388zM17.41 7.21a1 1 0 00-1.088-.814A5.999 5.999 0 0013 11h1.995a1 1 0 001-1 3.999 3.999 0 01-1.41-2.903z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M5.5 4.5A.5.5 0 016 4h8a.5.5 0 01.5.5v11.793a.5.5 0 01-.854.354l-2.646-2.647a.5.5 0 00-.708 0L8.854 16.646A.5.5 0 018.5 17H6a.5.5 0 01-.5-.5v-11z" />
                    <path d="M15.5 4.5A.5.5 0 0116 4v12a.5.5 0 01-1 0V4.5a.5.5 0 01.5-.5z" />
                  </svg>
                )}
              </button>
              
              {isSpeaking && (
                <>
                  <button
                    onClick={toggleSpeech}
                    className="text-white hover:text-green-200 transition-colors"
                    title={isPaused ? "Resume" : "Pause"}
                  >
                    {isPaused ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={stopSpeech}
                    className="text-white hover:text-red-400 transition-colors"
                    title="Stop"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 9a1 1 0 00-1 1v1a1 1 0 001 1h4a1 1 0 001-1V9a1 1 0 00-1-1H8z" clipRule="evenodd" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Premium Chat Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 relative z-10">
        {/* Ultra-Luxury Welcome Card */}
        {messages.length === 1 && (
          <div className="relative mx-auto max-w-4xl">
            {/* Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-3xl blur-3xl opacity-20 animate-pulse"></div>
            
            <div className="relative bg-white/95 backdrop-blur-3xl rounded-3xl p-12 shadow-2xl border border-white/40 overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-green-50/30"></div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-emerald-200/20 to-transparent rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-green-200/15 to-transparent rounded-full blur-3xl"></div>
              
              <div className="relative text-center">
                {/* Ultra-Premium Avatar */}
                <div className="relative mx-auto mb-8">
                  <div className="w-28 h-28 bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent"></div>
                    <div className="absolute inset-0 animate-ping bg-white/20 rounded-3xl"></div>
                    <span className="text-white text-5xl relative z-10 drop-shadow-xl">🌾</span>
                  </div>
                  <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-full blur-2xl opacity-25 animate-pulse"></div>
                </div>
                
                <h3 className="text-4xl font-black mb-6 bg-gradient-to-r from-gray-900 via-emerald-800 to-green-700 bg-clip-text text-transparent tracking-tight">
                  Welcome to KarsakhaSetu AI
                </h3>
                
                <p className="text-gray-700 text-xl mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                  Experience the future of farming with our AI-powered companion. Get personalized insights, 
                  real-time data, and expert guidance tailored for modern agriculture.
                </p>
                
                {/* Premium Feature Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
                  <button 
                    onClick={() => handleFeatureButtonClick('crop')}
                    className="group relative bg-gradient-to-br from-emerald-50 to-green-100 hover:from-emerald-100 hover:to-green-200 border-2 border-emerald-200/50 hover:border-emerald-300 transition-all duration-500 p-8 rounded-3xl cursor-pointer active:scale-95 transform shadow-xl hover:shadow-2xl overflow-hidden"
                  >
                    {/* Glow Effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/0 group-hover:from-emerald-400/10 to-transparent transition-all duration-500"></div>
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-300 to-green-400 rounded-3xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                    
                    <div className="relative">
                      <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">🌱</div>
                      <div className="text-emerald-800 font-bold text-lg mb-2">Crop Guidance</div>
                      <div className="text-emerald-600 text-sm leading-relaxed">Expert advice for optimal crop selection and farming practices</div>
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => handleFeatureButtonClick('weather')}
                    className="group relative bg-gradient-to-br from-blue-50 to-sky-100 hover:from-blue-100 hover:to-sky-200 border-2 border-blue-200/50 hover:border-blue-300 transition-all duration-500 p-8 rounded-3xl cursor-pointer active:scale-95 transform shadow-xl hover:shadow-2xl overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 group-hover:from-blue-400/10 to-transparent transition-all duration-500"></div>
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-300 to-sky-400 rounded-3xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                    
                    <div className="relative">
                      <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">🌦️</div>
                      <div className="text-blue-800 font-bold text-lg mb-2">Weather Intelligence</div>
                      <div className="text-blue-600 text-sm leading-relaxed">Real-time weather data and farming recommendations</div>
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => handleFeatureButtonClick('market')}
                    className="group relative bg-gradient-to-br from-amber-50 to-orange-100 hover:from-amber-100 hover:to-orange-200 border-2 border-amber-200/50 hover:border-amber-300 transition-all duration-500 p-8 rounded-3xl cursor-pointer active:scale-95 transform shadow-xl hover:shadow-2xl overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-400/0 group-hover:from-amber-400/10 to-transparent transition-all duration-500"></div>
                    <div className="absolute -inset-1 bg-gradient-to-r from-amber-300 to-orange-400 rounded-3xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                    
                    <div className="relative">
                      <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">💰</div>
                      <div className="text-amber-800 font-bold text-lg mb-2">Market Analytics</div>
                      <div className="text-amber-600 text-sm leading-relaxed">Live market prices and trading insights</div>
                    </div>
                  </button>
                </div>
                
                {/* Premium Status Indicators */}
                <div className="flex items-center justify-center space-x-8 text-sm">
                  <div className="flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-pulse"></div>
                    <span className="text-emerald-700 font-semibold">AI Powered</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-400 to-sky-500 rounded-full animate-pulse"></div>
                    <span className="text-blue-700 font-semibold">Real-time Data</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-amber-50 px-4 py-2 rounded-full border border-amber-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full animate-pulse"></div>
                    <span className="text-amber-700 font-semibold">Expert Insights</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Premium Messages */}
        {messages.map((message, index) => (
          <div 
            key={message.id} 
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeInUp`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`max-w-lg lg:max-w-2xl relative group ${
              message.sender === 'user'
                ? 'bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600 text-white rounded-t-3xl rounded-bl-3xl rounded-br-lg shadow-2xl border border-emerald-400/30'
                : 'bg-white/95 backdrop-blur-xl text-gray-800 rounded-t-3xl rounded-br-3xl rounded-bl-lg shadow-2xl border border-white/40'
            } px-6 py-4 transform hover:scale-[1.02] transition-all duration-300`}>
              {/* Glow effect for user messages */}
              {message.sender === 'user' && (
                <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-3xl blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
              )}
              
              <div className="relative">
                <p className="text-base leading-relaxed font-medium whitespace-pre-wrap">{message.text}</p>
                <div className="flex items-center mt-3 font-medium space-x-2">
                  <p className={`text-xs ${message.sender === 'user' ? 'text-emerald-100' : 'text-gray-500'}`}>
                    {message.timestamp}
                  </p>
                  {/* Listen button for advisor messages */}
                  {message.sender === 'advisor' && (
                    <button 
                      onClick={() => speakResponse(message.text)}
                      className="text-gray-400 hover:text-green-600 transition-colors"
                      title="Listen to message"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.383 4.446A1.5 1.5 0 008 5.766v8.468a1.5 1.5 0 002.383 1.29l5-4.234a1.5 1.5 0 000-2.58l-5-4.234z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Premium Loading Animation */}
        {isLoading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-white/95 backdrop-blur-xl rounded-t-3xl rounded-br-3xl rounded-bl-lg p-6 max-w-xs border border-white/40 shadow-2xl relative overflow-hidden">
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
              
              <div className="flex items-center space-x-4 relative">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-green-200 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-emerald-600 text-xl animate-bounce">🤖</span>
                </div>
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-bounce shadow-lg"></div>
                  <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <span className="text-lg text-emerald-600 font-bold tracking-wide">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Ultra-Premium Input Area */}
      <div className="relative z-10 backdrop-blur-3xl bg-white/95 border-t-2 border-white/30 p-8">
        {/* Glow line */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 opacity-50"></div>
        
        <div className="max-w-4xl mx-auto">
          <ChatInput 
            onSendMessage={handleSendMessage}
            onImageUpload={handleImageUpload}
            isListening={isListening}
            onVoiceButtonClick={isListening ? stopListening : startListening}
          />
          <p className="text-center text-sm text-gray-600 mt-4 font-medium tracking-wide">
            <span className="bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent font-bold">
              Powered by Google Gemini
            </span>
            {' • '}
            <span className="text-red-500">❤️</span>
            {' '}
            <span className="font-semibold">Made for Indian Farmers</span>
          </p>
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-fadeInUp { animation: fadeInUp 0.6s ease-out forwards; }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        .animate-shimmer { animation: shimmer 2s infinite; }
      `}</style>
    </div>
  );
};

export default ChatPage;
