import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Access your API key (just like in ChatPage.tsx)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize the Gemini AI model outside the component to prevent re-creation
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

const SchemesPage: React.FC = () => {
  const [selectedState, setSelectedState] = useState('');
  const [schemesText, setSchemesText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSchemes = async () => {
      if (!selectedState) {
        setSchemesText(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const prompt = `Provide a list of Central and State government agriculture schemes for ${selectedState} in India. Format the response as a well-structured, easy-to-read text block with clear headings.`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        setSchemesText(responseText);
        
      } catch (err: any) {
        console.error("Error fetching schemes from Gemini:", err);
        setError("Could not get schemes. This is likely due to a network or security issue preventing a direct connection to the API.");
        setSchemesText(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchemes();
  }, [selectedState]);

  const handleStateChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedState(event.target.value);
  };

  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="relative z-10 text-center max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-green-800 mb-6">
          Agriculture Schemes
        </h2>
        <p className="text-lg text-gray-700 mb-6">
          Select your state to view relevant central and state government schemes.
        </p>
        
        <div className="mb-6">
          <label htmlFor="state-select" className="block text-gray-700 text-left mb-2">
            Select your State:
          </label>
          <select
            id="state-select"
            value={selectedState}
            onChange={handleStateChange}
            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">-- Please Select a State --</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        {isLoading && (
          <div className="mt-8 text-green-600 font-semibold">
            Fetching schemes using Gemini...
          </div>
        )}

        {error && (
          <div className="mt-8 text-red-600 font-semibold">
            Error: {error}
          </div>
        )}

        {schemesText && !isLoading && !error && (
          <div className="text-left mt-8">
            <h3 className="text-2xl font-semibold text-green-700 mb-4">
              Schemes for {selectedState}
            </h3>
            <p className="text-gray-600 whitespace-pre-wrap">
              {schemesText}
            </p>
          </div>
        )}

        <button
          onClick={() => navigate('/')}
          className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-6 rounded-full transition-colors duration-300"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default SchemesPage;