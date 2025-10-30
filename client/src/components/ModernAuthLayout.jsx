import React, { useState, useEffect } from 'react';
import { SignInButton, useUser } from '@clerk/clerk-react';
import {
  Hotel, Building, Shield, Users, TrendingUp,
  BarChart3, Lock, Star, Check, Sparkles, Crown, Award
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const ModernAuthLayout = ({ isOpen, onClose }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [hoveredRole, setHoveredRole] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userAccountType, setUserAccountType] = useState(null);
  const [allowedRoles, setAllowedRoles] = useState([]);
  const { validateUserRole, backendUser } = useAppContext();
  const { isSignedIn } = useUser();

  const userTypes = [
    {
      id: 'user',
      title: 'USER',
      subtitle: 'Discover & Book Amazing Stays',
      description: 'Find perfect accommodations for your next adventure',
      icon: Hotel,
      primaryColor: 'from-blue-500 to-cyan-500',
      glowColor: 'shadow-blue-500/50',
      features: [
        { icon: Check, text: 'Instant Booking' },
        { icon: Shield, text: 'Secure Payments' },
        { icon: Star, text: '24/7 Support' },
        { icon: Award, text: 'Best Price Guarantee' }
      ],
      stats: { bookings: '50K+', rating: '4.9★', countries: '150+' },
      industry: 'Hotel',
      badge: 'GUEST'
    },
    {
      id: 'hotelOwner',
      title: 'BUSINESS OWNER',
      subtitle: 'Scale Your Hotel Business',
      description: 'Manage properties, maximize revenue, grow your brand',
      icon: Building,
      primaryColor: 'from-emerald-500 to-green-500',
      glowColor: 'shadow-emerald-500/50',
      features: [
        { icon: TrendingUp, text: 'Revenue Analytics' },
        { icon: Users, text: 'Guest Management' },
        { icon: BarChart3, text: 'Performance Insights' },
        { icon: Crown, text: 'Premium Tools' }
      ],
      stats: { revenue: '$2M+', properties: '1000+', growth: '150%' },
      industry: 'Real Estate',
      badge: 'PARTNER'
    },
    {
      id: 'admin',
      title: 'PLATFORM ADMIN',
      subtitle: 'Enterprise Platform Control',
      description: 'Oversee operations, approve hotels, manage platform (Restricted Access)',
      icon: Shield,
      primaryColor: 'from-violet-500 to-purple-500',
      glowColor: 'shadow-violet-500/50',
      features: [
        { icon: Lock, text: 'Hotel Approvals' },
        { icon: BarChart3, text: 'System Analytics' },
        { icon: Users, text: 'User Management' },
        { icon: Award, text: 'Platform Control' }
      ],
      stats: { access: 'Restrict', approval: 'Required', security: 'High' },
      industry: 'Technology',
      badge: 'ADMIN',
      restricted: true
    }
  ];

  const handleRoleSelect = async (roleId) => {
    if (!isSignedIn) {
      setSelectedRole(roleId);
      localStorage.setItem('selectedRole', roleId);
      return;
    }

    setIsLoading(true);
    try {
      const success = await validateUserRole(roleId);
      if (success) {
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error('Role validation error:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const selectedRole = localStorage.getItem('selectedRole');
    if (isSignedIn && selectedRole) {
      // localStorage.removeItem('selectedRole'); // Removed to prevent premature clearing
      handleRoleSelect(selectedRole);
    }
  }, [isSignedIn]);

  // Determine user's account type and allowed roles
  useEffect(() => {
    if (isSignedIn && backendUser) {
      const accountType = localStorage.getItem('accountType') || backendUser.accountType || 'USER';
      setUserAccountType(accountType);

      // Define static admin emails
      const STATIC_ADMIN_EMAILS = [
        'quickstay559@gmail.com'
      ];

      // Only specific admin email can access admin role
      const isStaticAdmin = STATIC_ADMIN_EMAILS.includes(backendUser.email);

      // Set allowed roles based on account type (static admin emails get only admin access)
      if (isStaticAdmin) {
        setAllowedRoles(['admin']);
      } else {
        setAllowedRoles(['user', 'hotelOwner']);
      }
    } else {
      // Reset when not signed in
      setUserAccountType(null);
      setAllowedRoles([]);
    }
  }, [isSignedIn, backendUser]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto scroll-smooth bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      {/* Floating Orbs */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-40 left-1/2 w-72 h-72 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-7xl py-20">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 bg-violet-600/30 backdrop-blur-xl rounded-full px-6 py-3 mb-6 border border-violet-400/30">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <span className="text-white font-semibold">Premium Hotel Management Platform</span>
              <Crown className="w-5 h-5 text-yellow-400" />
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-purple-400 mb-6">
              Choose Your Access Level
            </h1>

            <p className="text-lg md:text-2xl text-violet-200/80 font-light max-w-3xl mx-auto">
              Select your role to access industry-leading hotal management tools
            </p>

            {/* Account Type Info */}
            {isSignedIn && userAccountType && (
              <div className="mt-6 p-4 bg-violet-900/30 backdrop-blur-xl rounded-2xl border border-violet-400/30 max-w-2xl mx-auto">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-violet-300" />
                  <span className="text-violet-200 font-semibold">Your Account Type: {userAccountType}</span>
                </div>
                <p className="text-violet-300 text-sm text-center">
                  {userAccountType === 'STATIC_ADMIN' ? 'You have admin access only' :
                   'You can access User and Hotel Owner roles'}
                </p>
              </div>
            )}
          </div>

          {/* Role Cards */}
          <div className="grid lg:grid-cols-3 gap-8 mb-20">
            {userTypes.map((type, index) => {
              const Icon = type.icon;
              const isHovered = hoveredRole === type.id;
              const isSelected = selectedRole === type.id;

              return (
                <div
                  key={type.id}
                  className="group relative transition-transform duration-700 ease-out"
                  onMouseEnter={() => setHoveredRole(type.id)}
                  onMouseLeave={() => setHoveredRole(null)}
                  style={{
                    animation: `slideUp 1s ease-out ${index * 0.2}s both`
                  }}
                >
                  {/* Glow Effect */}
                  <div
                    className={`
                      absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 
                      bg-gradient-to-r ${type.primaryColor} blur-xl transition-opacity duration-500
                    `}
                  ></div>

                  <div
                    className={`
                      relative rounded-3xl border border-violet-500/40 bg-violet-800/20 backdrop-blur-lg
                      transition-all duration-500 overflow-hidden
                      ${isHovered ? 'transform -translate-y-4 border-violet-400/60' : ''}
                      ${isSelected ? 'scale-95' : ''}
                    `}
                  >
                    {/* Badge */}
                    <div className="absolute top-4 right-4">
                      <span
                        className={`
                          px-3 py-1 text-xs font-bold rounded-full
                          bg-gradient-to-r ${type.primaryColor} text-white
                          shadow-lg ${type.glowColor}
                        `}
                      >
                        {type.badge}
                      </span>
                    </div>

                    <div className="p-8">
                      {/* Icon */}
                      <div className="relative mb-8">
                        <div
                          className={`
                            w-32 h-32 mx-auto rounded-3xl flex items-center justify-center
                            bg-gradient-to-br ${type.primaryColor} shadow-2xl ${type.glowColor}
                            transition-all duration-500 
                            ${isHovered ? 'scale-110 rotate-6' : ''}
                          `}
                        >
                          <Icon className="w-16 h-16 text-white" strokeWidth={1.5} />
                        </div>
                        {isHovered && (
                          <div
                            className={`
                              absolute inset-0 w-32 h-32 mx-auto rounded-3xl
                              bg-gradient-to-br ${type.primaryColor} opacity-30 animate-ping
                            `}
                          ></div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="text-center mb-8">
                        <div className="text-sm text-violet-200 font-semibold mb-2">{type.industry}</div>
                        <h2 className="text-3xl font-black text-white mb-3">{type.title}</h2>
                        <h3 className="text-lg font-semibold text-violet-100 mb-4">{type.subtitle}</h3>
                        <p className="text-violet-200/70 leading-relaxed">{type.description}</p>
                        
                    
                      </div>

                      {/* Features */}
                      <div className="space-y-3 mb-8">
                        {type.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-3 bg-violet-900/30 rounded-xl">
                            <div className={`p-2 rounded-lg bg-gradient-to-r ${type.primaryColor}`}>
                              <feature.icon className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-violet-100 font-medium">{feature.text}</span>
                          </div>
                        ))}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4 mb-8">
                        {Object.entries(type.stats).map(([key, value], idx) => (
                          <div key={idx} className="text-center p-3 bg-violet-900/30 rounded-xl">
                            <div
                              className={`text-lg font-black text-transparent bg-clip-text bg-gradient-to-r ${type.primaryColor}`}
                            >
                              {value}
                            </div>
                            <div className="text-violet-300 text-xs capitalize">{key}</div>
                          </div>
                        ))}
                      </div>

                      {/* Action Button */}
                      {isSignedIn ? (
                        <button
                          onClick={() => handleRoleSelect(type.id)}
                          disabled={isLoading || !allowedRoles.includes(type.id)}
                          className={`
                            w-full py-4 rounded-2xl font-bold text-white text-lg
                            bg-gradient-to-r ${type.primaryColor} shadow-2xl ${type.glowColor}
                            hover:shadow-3xl transition-all duration-300
                            transform hover:scale-105 active:scale-95
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100
                            relative overflow-hidden group
                            ${!allowedRoles.includes(type.id) ? 'grayscale' : ''}
                          `}
                        >
                          <span className="relative z-10 flex items-center justify-center gap-2">
                            {isLoading ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                PROCESSING...
                              </>
                            ) : !allowedRoles.includes(type.id) ? (
                              <>
                                <Shield className="w-5 h-5" />
                                UNAVAILABLE
                              </>
                            ) : (
                              <>
                                <Lock className="w-5 h-5" />
                                ACCESS AS {type.title}
                              </>
                            )}
                          </span>
                        </button>
                      ) : (
                        <SignInButton mode="modal">
                          <button
                            onClick={() => handleRoleSelect(type.id)}
                            className={`
                              w-full py-4 rounded-2xl font-bold text-white text-lg
                              bg-gradient-to-r ${type.primaryColor} shadow-2xl ${type.glowColor}
                              hover:shadow-3xl transition-all duration-300
                              transform hover:scale-105 active:scale-95
                              relative overflow-hidden group
                            `}
                          >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                              <Lock className="w-5 h-5" />
                              SIGN IN AS {type.title}
                            </span>
                          </button>
                        </SignInButton>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="text-center pb-10">
            <div className="inline-flex items-center gap-2 text-violet-200 text-sm mb-4">
              <Shield className="w-4 h-4" />
              <span>Secured by enterprise-grade encryption</span>
            </div>

            <div className="flex justify-center items-center gap-8 text-violet-300 text-sm">
              <div>Trusted by 10,000+ businesses</div>
              <div>•</div>
              <div>99.9% uptime guaranteed</div>
              <div>•</div>
              <div>24/7 premium support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes slideUp {
              from { opacity: 0; transform: translateY(50px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes float {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              33% { transform: translateY(-10px) rotate(1deg); }
              66% { transform: translateY(5px) rotate(-1deg); }
            }
            .animate-float {
              animation: float 6s ease-in-out infinite;
            }
            html { scroll-behavior: smooth; }
          `
        }}
      />
    </div>
  );
};

export default ModernAuthLayout;
