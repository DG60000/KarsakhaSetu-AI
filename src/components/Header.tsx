import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sun, TrendingUp } from 'lucide-react';

const Header: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 p-4">
      {/* Top Bar with Back Button and Title */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="font-medium">Back</span>
        </button>
        
        <h2 className="text-lg font-semibold text-gray-800">
          KarsakhaSetu AI
        </h2>
        
        <div className="w-16"></div> {/* Spacer for centering */}
      </div>

      {/* Info Cards Container - Horizontally Scrollable */}
      <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
        {/* Weather Card */}
        <div className="flex-shrink-0 bg-gradient-to-r from-orange-400 to-yellow-500 rounded-lg p-4 text-white min-w-[280px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Sun className="w-8 h-8 mr-3" />
              <div>
                <div className="text-2xl font-bold">34°C</div>
                <div className="text-sm opacity-90">Monday, 8 September 2025</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-90">Location</div>
              <div className="font-semibold">Dahmi Kalan, Jaipur</div>
            </div>
          </div>
        </div>

        {/* Mandi Price Card */}
        <div className="flex-shrink-0 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg p-4 text-white min-w-[280px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 mr-3" />
              <div>
                <div className="text-lg font-bold">₹5,200</div>
                <div className="text-sm opacity-90">per Quintal</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">Mustard / सरसों</div>
              <div className="text-sm opacity-90">Jaipur (Surajpol Mandi)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;