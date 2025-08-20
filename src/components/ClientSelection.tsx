import React, { useState, useEffect } from 'react';
import { Building2, Lock, AlertTriangle, CheckCircle, Shield, Users, ChevronRight } from 'lucide-react';

const ClientSelection: React.FC = () => {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<number | null>(null);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Generate 15 random client names
  const clientNames = [
  'Ramesh - dot2Globe Solutions',         // Chennai
  'Priya - Energyly',                     // Chennai
  'MirrorFly',                            // Chennai
  'Anand - Way2Smile Solutions',          // Chennai
  'BAVISTA',                              // Chennai
  'Kobzo',                                // Chennai
  'Suresh - Vyapar App',                   // Bengaluru
  'Faveo Helpdesk',                        // Bengaluru
  'Namaste Credit',                        // Bengaluru
  'Kiran - Onsurity Technologies',         // Bengaluru
  'Swipe (Invoicing & Payments)',          // Hyderabad
  'Zuddl',                                 // Hyderabad
  'Bhanzu',                                // Hyderabad
  '2HATS LOGIC SOLUTIONS',                 // Kochi (Ernakulam)
  'Soundha revuteai'           // Thrissur
  ];

  const handleClientClick = (clientIndex: number) => {
    setSelectedClient(clientIndex);
    setShowPasswordModal(true);
    setPassword('');
  };

  const handlePasswordSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);

    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (selectedClient === 14) { // 15th client (0-indexed)
      if (password === 'soundha404') {
        setShowPasswordModal(false);
        alert('✅ Access granted! Redirecting to agreement portal...');
        // In a real app, you would navigate here: navigate('/agreement');
      } else {
        alert('❌ Incorrect password. Access denied.');
      }
    } else {
      // Any password for other clients results in access denied
      alert('❌ Access denied. You are not authorized to proceed.');
    }
    
    setIsLoading(false);
    setPassword('');
  };

  const closeModal = () => {
    setShowPasswordModal(false);
    setSelectedClient(null);
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Professional star field background */}
      <div className="absolute inset-0">
        <div className="stars-small"></div>
        <div className="stars-medium"></div>
        <div className="stars-large"></div>
        
        {/* Subtle red nebula effect */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="nebula-glow-1"></div>
          <div className="nebula-glow-2"></div>
        </div>
        
        {/* Professional grid overlay */}
        <div className="absolute inset-0 opacity-5">
          <div className="professional-grid"></div>
        </div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Professional Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center shadow-2xl">
                <Shield className="h-12 w-12 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-red-800 rounded-lg opacity-30 blur-sm"></div>
            </div>
          </div>
          
          <h1 className="text-6xl font-bold mb-4">
            <span className="bg-gradient-to-r from-red-400 via-red-500 to-red-600 bg-clip-text text-transparent">
              RHODNET
            </span>
          </h1>
          <div className="text-xl text-red-400 font-light tracking-[0.3em] mb-6">
            AI NEXUS
          </div>
          
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed mb-8">
            Secure client portal providing authorized access to enterprise solutions and services. 
            Select your organization below to begin authentication.
          </p>
          
          {/* Professional status indicator */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 rounded-full border border-gray-700">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-300">System Online</span>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 rounded-full border border-gray-700">
              <Lock className="h-4 w-4 text-red-400" />
              <span className="text-sm text-gray-300">Secure Connection</span>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 rounded-full border border-gray-700">
              <Users className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-gray-300">15 Clients Active</span>
            </div>
          </div>
          
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-red-500 to-transparent mx-auto"></div>
        </div>

        {/* Professional Client Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {clientNames.map((clientName, index) => (
            <button
              key={index}
              onClick={() => handleClientClick(index)}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-700 hover:border-red-500/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-500/10"
            >
              {/* Corner accent */}
              <div className="absolute top-3 left-3 w-3 h-3 border-l-2 border-t-2 border-red-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute bottom-3 right-3 w-3 h-3 border-r-2 border-b-2 border-red-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="flex flex-col items-center space-y-4">
                {/* Professional avatar */}
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl flex items-center justify-center border border-gray-600 group-hover:border-red-500/50 transition-all duration-300">
                    <span className="text-white font-bold text-lg">
                      {clientName.split(' ').map(word => word[0]).join('')}
                    </span>
                  </div>
                  
                  {/* Subtle glow effect on hover */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-red-600/0 to-red-600/0 group-hover:from-red-600/20 group-hover:to-red-800/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                </div>
                
                <div className="text-center">
                  <h3 className="font-semibold text-gray-200 text-sm leading-tight mb-2 group-hover:text-white transition-colors duration-300">
                    {clientName}
                  </h3>
                  
                  <div className="flex items-center justify-center text-xs text-gray-400 group-hover:text-red-300 transition-colors duration-300">
                    <span>Access Portal</span>
                    <ChevronRight className="h-3 w-3 ml-1 transform group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </div>
              </div>
              
              {/* Special indicator for the 15th client */}
              {index === 14 && (
                <div className="absolute -top-2 -right-2">
                  <div className="relative">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                    <div className="absolute inset-0 bg-green-400 rounded-full opacity-20 animate-pulse"></div>
                  </div>
                </div>
              )}
              
              {/* Subtle hover overlay */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-red-500/0 to-red-600/0 group-hover:from-red-500/5 group-hover:to-red-600/5 transition-all duration-300"></div>
            </button>
          ))}
        </div>

        {/* Professional Footer */}
        <div className="text-center mt-20">
          <div className="flex items-center justify-center mb-6">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-red-500"></div>
            <Shield className="h-5 w-5 text-red-400 mx-4" />
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-red-500"></div>
          </div>
          <p className="text-sm text-gray-400 mb-2">
            Enterprise-grade security powered by Rhodnet AI Nexus
          </p>
          <p className="text-xs text-gray-500">
            Advanced encryption • Multi-factor authentication • 24/7 monitoring
          </p>
        </div>
      </div>

      {/* Professional Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-8 border border-gray-700">
            
            {/* Corner accents */}
            <div className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-red-400"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-red-400"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-l-2 border-b-2 border-red-400"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-r-2 border-b-2 border-red-400"></div>
            
            <div className="text-center mb-8">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-red-600 to-red-800 rounded-xl flex items-center justify-center mb-6 shadow-xl">
                <Lock className="h-8 w-8 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">
                Authentication Required
              </h2>
              <p className="text-gray-300 mb-1">
                Secure access for
              </p>
              <p className="font-semibold text-red-400">
                {selectedClient !== null ? clientNames[selectedClient] : ''}
              </p>
              
              {/* Security indicators */}
              <div className="flex justify-center space-x-2 mt-4">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
            </div>
            
            <div>
              <div className="mb-6">
                <label className="block text-red-400 text-sm font-semibold mb-3">
                  Authorization Code
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit(e)}
                  placeholder="Enter access code..."
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 text-white placeholder-gray-400"
                  disabled={isLoading}
                  autoFocus
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-gray-300 hover:bg-gray-600 hover:border-gray-500 transition-all duration-300 font-semibold"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handlePasswordSubmit}
                  disabled={!password.trim() || isLoading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-500 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center font-semibold shadow-xl"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>Authenticating...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>Access</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        /* Professional star field */
        .stars-small {
          width: 1px;
          height: 1px;
          background: transparent;
          box-shadow: 
            1541px 577px #ffffff, 1094px 1128px #ffffff, 784px 411px #ffffff, 1842px 285px #ffffff, 
            1084px 892px #ffffff, 69px 1360px #ffffff, 1336px 1293px #ffffff, 472px 357px #ffffff,
            1722px 1714px #ffffff, 1629px 1318px #ffffff, 1742px 1705px #ffffff, 1940px 1183px #ffffff,
            1834px 1120px #ffffff, 943px 687px #ffffff, 341px 977px #ffffff, 1829px 1418px #ffffff,
            784px 1411px #ffffff, 1442px 885px #ffffff, 572px 457px #ffffff, 1922px 1814px #ffffff,
            341px 277px #ffffff, 1194px 328px #ffffff, 884px 511px #ffffff, 1942px 385px #ffffff,
            1184px 992px #ffffff, 169px 1460px #ffffff, 1436px 1393px #ffffff, 572px 457px #ffffff;
          animation: starsMove 200s linear infinite;
        }
        
        .stars-medium {
          width: 2px;
          height: 2px;
          background: transparent;
          box-shadow: 
            1341px 677px #dc2626, 1194px 1228px #dc2626, 884px 511px #dc2626, 1942px 385px #dc2626,
            1184px 992px #dc2626, 169px 1460px #dc2626, 1436px 1393px #dc2626, 572px 457px #dc2626,
            1822px 1814px #dc2626, 1729px 1418px #dc2626, 1842px 1805px #dc2626, 2040px 1283px #dc2626;
          animation: starsMove 150s linear infinite;
        }
        
        .stars-large {
          width: 3px;
          height: 3px;
          background: transparent;
          box-shadow: 
            441px 777px #ef4444, 394px 428px #ef4444, 184px 311px #ef4444, 542px 585px #ef4444,
            284px 692px #ef4444, 69px 860px #ef4444, 536px 693px #ef4444, 172px 257px #ef4444;
          animation: starsMove 100s linear infinite;
        }
        
        .nebula-glow-1 {
          position: absolute;
          width: 400px;
          height: 300px;
          background: radial-gradient(ellipse, rgba(220, 38, 38, 0.1) 0%, transparent 70%);
          top: 20%;
          left: 10%;
          animation: nebulaDrift 60s ease-in-out infinite;
          filter: blur(60px);
        }
        
        .nebula-glow-2 {
          position: absolute;
          width: 500px;
          height: 200px;
          background: radial-gradient(ellipse, rgba(239, 68, 68, 0.08) 0%, transparent 60%);
          bottom: 30%;
          right: 20%;
          animation: nebulaDrift 80s ease-in-out infinite reverse;
          filter: blur(80px);
        }
        
        .professional-grid {
          background-image: 
            linear-gradient(rgba(220, 38, 38, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220, 38, 38, 0.1) 1px, transparent 1px);
          background-size: 60px 60px;
          width: 100%;
          height: 100%;
        }
        
        /* Animations */
        @keyframes starsMove {
          from { transform: translateY(0px) translateX(0px) rotate(0deg) }
          to { transform: translateY(-2000px) translateX(-200px) rotate(360deg) }
        }
        
        @keyframes nebulaDrift {
          0%, 100% { transform: translateX(0px) translateY(0px) scale(1) }
          25% { transform: translateX(100px) translateY(-50px) scale(1.1) }
          50% { transform: translateX(200px) translateY(0px) scale(0.9) }
          75% { transform: translateX(100px) translateY(50px) scale(1.05) }
        }
        
        /* Scrollbar styling */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #111;
        }
        
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #dc2626, #991b1b);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #ef4444, #dc2626);
        }
      `}</style>
    </div>
  );
};

export default ClientSelection;