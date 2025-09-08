import React from 'react';
import { Volume2 } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'advisor';
  timestamp: string;
}

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  // Text-to-Speech functionality
  const handleTextToSpeech = () => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(message.text);
      utterance.lang = 'hi-IN'; // Set Hindi language
      utterance.rate = 0.8; // Slightly slower for better comprehension
      utterance.pitch = 1;
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-Speech is not supported in your browser.');
    }
  };

  return (
    <div className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg shadow-sm ${
        message.sender === 'user' 
          ? 'bg-green-500 text-white' 
          : 'bg-white border border-gray-200 text-gray-800'
      }`}>
        
        {/* Message Text */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.text}
        </p>
        
        {/* Bottom Row: Timestamp and TTS Button */}
        <div className={`flex items-center justify-between mt-2 ${
          message.sender === 'user' ? 'text-green-100' : 'text-gray-500'
        }`}>
          <span className="text-xs">
            {message.timestamp}
          </span>
          
          {/* Text-to-Speech Button (only for advisor messages) */}
          {message.sender === 'advisor' && (
            <button
              onClick={handleTextToSpeech}
              className="ml-2 p-1 hover:bg-gray-100 rounded transition-colors group"
              title="Listen to message"
            >
              <Volume2 className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;