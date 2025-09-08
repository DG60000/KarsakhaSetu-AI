import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const handleStartChat = () => {
    navigate('/chat');
  };

  const handleViewSchemes = () => {
    // This function is tied to the new button's onClick event
    navigate('/schemes');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dark Green Semi-Circle at Top */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-green-900 rounded-full"></div>
      
      {/* Background Pattern - Note: This image URL might not be permanent */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("https://plus.unsplash.com/premium_vector-1720875325123-e78d19e4ce3d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fG1pbmltYWwlMjBjcm9wJTIwZmllbGQlMjBkcmF3aW5nfGVufDB8fDB8fHww")'
        }} />
      </div>

      <div className="relative z-10 text-center max-w-md mx-auto">
        <div className="mb-0 flex justify-center mt-4">
          <div className="rounded-full p-6 flex items-center justify-center" style={{ width: '150px', height: '112px' }}>
            <img 
              src="https://i.postimg.cc/7LRkFZ7Y/karsakhasetu-logo-png.png" 
              alt="KarsakhaSetu AI Logo" 
              style={{ width: '100px', height: '112px' }}
            />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
          KarsakhaSetu AI
        </h1>
        
        <div className="text-2xl font-semibold text-white mb-2">
          कृषि-मित्र
        </div>

        <p className="text-xl text-white mb-2">
          Your AI Farming Advisor
        </p>
        <p className="text-lg text-white mb-10">
          आपका AI कृषि सलाहकार
        </p>

        <button
          onClick={handleStartChat}
          className="group bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-full shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center mx-auto mt-10 mb-6"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 mr-3 group-hover:animate-pulse">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span className="text-lg">Start Chat</span>
        </button>

        <button
          onClick={handleViewSchemes}
          className="group bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-full shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center mx-auto"
        >
          <span className="text-lg">View Agriculture Schemes</span>
        </button>
        
        <div className="mt-12 text-sm text-gray-500 space-y-2">
        </div>
      </div>
    </div>
  );
};

export default LandingPage;