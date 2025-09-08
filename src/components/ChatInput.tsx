import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Camera } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onImageUpload: (file: File) => void;
  isListening: boolean;
  onVoiceButtonClick: () => void;
  currentVoiceInput: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  onImageUpload, 
  isListening, 
  onVoiceButtonClick, 
  currentVoiceInput 
}) => {
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update input text when voice input changes
  useEffect(() => {
    if (currentVoiceInput) {
      setInputText(currentVoiceInput);
    }
  }, [currentVoiceInput]);

  // Handle text message send
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Trigger file input
  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="flex items-center space-x-4">
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          className="hidden"
        />
        
        {/* Image Upload Button - Premium Style */}
        <button
          type="button"
          onClick={triggerImageUpload}
          className="group relative p-4 bg-gradient-to-br from-blue-50 to-sky-100 hover:from-blue-100 hover:to-sky-200 border-2 border-blue-200/50 hover:border-blue-300 rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
          title="Upload crop image for AI analysis"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-300 to-sky-400 rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
          <Camera className="w-6 h-6 text-blue-600 group-hover:text-blue-700 relative z-10" />
        </button>

        {/* Text Input Container - Ultra Premium */}
        <div className="flex-1 relative group">
          {/* Glow Effect */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-300 via-green-400 to-teal-400 rounded-3xl blur opacity-0 group-focus-within:opacity-20 transition-opacity duration-500"></div>
          
          <div className="relative bg-white/95 backdrop-blur-xl border-2 border-gray-200/50 focus-within:border-emerald-400/50 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your farming question... (अपना कृषि प्रश्न लिखें...)"
              className="w-full px-8 py-5 pr-16 bg-transparent text-gray-800 placeholder-gray-500 focus:outline-none text-lg font-medium"
              disabled={isListening}
            />
            
            {/* Voice Status Indicator */}
            {isListening && (
              <div className="absolute left-8 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-red-600 text-sm font-semibold">Listening...</span>
              </div>
            )}
            
            {/* Microphone Button - Premium */}
            <button
              type="button"
              onClick={onVoiceButtonClick}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-3 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                isListening 
                  ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white animate-pulse hover:from-red-600 hover:to-rose-700' 
                  : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700'
              } transform hover:scale-110 active:scale-95`}
              title={isListening ? 'Stop listening' : 'Start voice input'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Send Button - Ultra Premium */}
        <button
          type="submit"
          disabled={!inputText.trim()}
          className={`group relative p-4 rounded-2xl transition-all duration-300 transform shadow-lg hover:shadow-2xl ${
            inputText.trim()
              ? 'bg-gradient-to-r from-emerald-500 via-green-600 to-teal-600 text-white hover:from-emerald-600 hover:via-green-700 hover:to-teal-700 hover:scale-110 active:scale-95 cursor-pointer'
              : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-400 cursor-not-allowed'
          }`}
          title="Send message"
        >
          {inputText.trim() && (
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
          )}
          <Send className="w-6 h-6 relative z-10" />
        </button>
      </form>

      {/* Premium Voice Input Status */}
      {isListening && (
        <div className="mt-4 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-400 via-rose-500 to-pink-500 rounded-2xl blur-xl opacity-20 animate-pulse"></div>
          <div className="relative bg-white/95 backdrop-blur-xl border-2 border-red-200/50 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-center space-x-3">
              <div className="flex space-x-1">
                <div className="w-2 h-6 bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-4 bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-8 bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                <div className="w-2 h-6 bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }}></div>
                <div className="w-2 h-4 bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-bounce" style={{ animationDelay: '600ms' }}></div>
              </div>
              <div className="text-center">
                <p className="text-red-600 font-bold text-lg tracking-wide">
                  🎤 Listening...
                </p>
                <p className="text-red-500 text-sm mt-1">
                  Speak in Hindi or English • Click mic to stop
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Voice Input Preview */}
      {isListening && currentVoiceInput && (
        <div className="mt-2 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-xl blur-lg opacity-20"></div>
          <div className="relative bg-emerald-50/90 backdrop-blur-xl border border-emerald-200 rounded-xl p-3 shadow-lg">
            <p className="text-emerald-800 font-medium">
              <span className="text-emerald-600 text-sm">Preview: </span>
              {currentVoiceInput}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInput;