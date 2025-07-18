import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Minus, 
  ChevronDown, 
  ChevronUp,
  Scissors,
  Crown,
  Home,
  Briefcase,
  Baby,
  Search,
  Filter,
  ShoppingCart,
  Calculator,
  Package,
  Shirt,
  Droplets,
  SplitSquareVertical,
  Check,
  Loader,
  AlertCircle
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useOrder } from '../../context/OrderContext';
import ProgressBar from '../../components/OrderFlow/ProgressBar';
import { supabase } from '../../lib/supabaseClient';
import { fetchServices } from '../../api/supabaseApi';
import type { Service } from '../../types';

const ServiceSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useOrder();
  const [servicesData, setServicesData] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [errorServices, setErrorServices] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    checkAuthentication();
    dispatch({ type: 'SET_CURRENT_STEP', payload: 1 });
  }, [dispatch]);

  const checkAuthentication = async () => {
    try {
      setAuthChecking(true);
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setIsAuthenticated(true);
        loadServices();
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
      setIsAuthenticated(false);
    } finally {
      setAuthChecking(false);
    }
  };

  const loadServices = async () => {
    try {
      setLoadingServices(true);
      setErrorServices(null);
      
      const data = await fetchServices();
      
      if (data) {
        setServicesData(data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      setErrorServices('Failed to load services. Please try again later.');
      
      // Fallback to hardcoded services if fetch fails
      setServicesData(fallbackServices);
    } finally {
      setLoadingServices(false);
    }
  };

  // Fallback services in case the API call fails
  const fallbackServices: Service[] = [
    {
      id: 'easy-bag',
      name: 'Easy Bag',
      description: 'Mixed laundry in our signature bags. Perfect for everyday washing needs.',
      icon: 'Shirt',
      icon_name: 'Shirt',
      price_starts_at: 3.5,
      price_unit: '/kg',
      features: ['Wash & Dry', 'Basic Folding', '48h Turnaround'],
      color_hex: '#2C70E8',
      is_popular: true,
      status: true,
      service_identifier: 'easy-bag'
    },
    {
      id: 'wash-iron',
      name: 'Wash & Iron',
      description: 'Premium washing with professional ironing. Your clothes returned crisp and ready.',
      icon: 'Sparkles',
      icon_name: 'Sparkles',
      price_starts_at: 2.8,
      price_unit: '/item',
      features: ['Premium Wash', 'Professional Iron', 'Hang or Fold'],
      color_hex: '#0ea5e9',
      is_popular: false,
      status: true,
      service_identifier: 'wash-iron'
    },
    {
      id: 'dry-cleaning',
      name: 'Dry Cleaning',
      description: 'Specialized care for delicate fabrics and formal wear. Expert treatment guaranteed.',
      icon: 'Shield',
      icon_name: 'Shield',
      price_starts_at: 8.5,
      price_unit: '/item',
      features: ['Delicate Care', 'Stain Treatment', 'Protective Wrapping'],
      color_hex: '#22c55e',
      is_popular: false,
      status: true,
      service_identifier: 'dry-cleaning'
    },
    {
      id: 'repairs',
      name: 'Repairs',
      description: 'Professional alterations and repairs. Extend the life of your favorite garments.',
      icon: 'Wrench',
      icon_name: 'Wrench',
      price_starts_at: 12,
      price_unit: '',
      features: ['Hemming', 'Buttons & Zips', 'Minor Repairs'],
      color_hex: '#f59e0b',
      is_popular: false,
      status: true,
      service_identifier: 'repairs'
    },
    {
      id: 'custom-quote',
      name: 'Custom Quote',
      description: 'Special items like carpets, curtains, or bulk orders. Get a personalized quote.',
      icon: 'Calculator',
      icon_name: 'Calculator',
      price_starts_at: 0,
      price_unit: '',
      features: ['Bulk Discounts', 'Special Items', 'Flexible Pricing'],
      color_hex: '#64748b',
      is_popular: false,
      status: true,
      service_identifier: 'custom-quote'
    }
  ];

  const getIconComponent = (iconName: string | undefined) => {
    try {
      // Access the icon from the LucideIcons namespace object
      const IconComponent = iconName ? LucideIcons[iconName as keyof typeof LucideIcons] : undefined;
      return IconComponent || LucideIcons.Package;
    } catch (error) {
      console.error(`Icon ${iconName} not found:`, error);
      return LucideIcons.Package; // Fallback icon
    }
  };

  // Get Tailwind classes for hover effects and other non-color-specific styling
  const getTailwindClasses = (isSelected: boolean, isPopular: boolean) => {
    const baseClasses = "relative bg-white rounded-2xl p-6 border-2 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg";
    
    if (isSelected) {
      return `${baseClasses} border-blue-500 bg-blue-50 ring-2 ring-blue-500 ring-opacity-20`;
    }
    
    if (isPopular) {
      return `${baseClasses} border-gray-200 hover:border-blue-200 ring-1 ring-blue-500 ring-opacity-10`;
    }
    
    return `${baseClasses} border-gray-200 hover:border-blue-200`;
  };

  const handleServiceToggle = (serviceId: string) => {
    if (state.selectedServices.includes(serviceId)) {
      dispatch({ type: 'REMOVE_SERVICE', payload: serviceId });
    } else {
      dispatch({ type: 'ADD_SERVICE', payload: serviceId });
    }
  };

  const handleContinue = () => {
    if (state.selectedServices.length > 0) {
      dispatch({ type: 'COMPLETE_STEP', payload: 1 });
      dispatch({ type: 'SET_CURRENT_STEP', payload: 2 });
      navigate('/order/items');
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  const formatPrice = (service: Service) => {
    if (service.service_identifier === 'custom-quote') return 'Custom';
    if (!service.price_starts_at) return '';
    
    if (service.service_identifier === 'repairs') return `From €${service.price_starts_at.toFixed(2)}`;
    return `€${service.price_starts_at.toFixed(2)}${service.price_unit || ''}`;
  };

  // If authentication check is still in progress
  if (authChecking) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader className="w-12 h-12 text-blue-500 animate-spin mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show login prompt
  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Sign In Required
            </h1>
            <p className="text-gray-600 mb-8">
              Please sign in or create an account to place an order.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/login', { state: { returnTo: '/order' } })}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register', { state: { returnTo: '/order' } })}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Choose Your Services
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select one or more services for your laundry order. You can combine different services to meet all your needs.
          </p>
        </div>

        {/* Progress Bar */}
        <ProgressBar />

        {errorServices && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-red-700">{errorServices}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Services Grid */}
          <div className="lg:col-span-2">
            {loadingServices ? (
              <div className="flex items-center justify-center py-12">
                <Loader className="w-8 h-8 text-blue-500 animate-spin" />
                <span className="ml-3 text-gray-600">Loading services...</span>
              </div>
            ) : errorServices ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <p className="text-red-700 mb-4">{errorServices}</p>
                <button 
                  onClick={loadServices}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {servicesData.map((service) => {
                  const IconComponent = service.icon_name 
                    ? getIconComponent(service.icon_name) 
                    : (service.icon ? getIconComponent(service.icon) : getIconComponent('Package'));
                  
                  const isSelected = state.selectedServices.includes(service.id);
                  const isPopular = service.is_popular || false;
                  
                  return (
                    <div
                      key={service.id}
                      onClick={() => handleServiceToggle(service.id)}
                      className={getTailwindClasses(isSelected, isPopular)}
                    >
                      {/* Popular Badge */}
                      {service.is_popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                          Most Popular
                        </div>
                      )}

                      {/* Selection Indicator */}
                      <div className="absolute top-4 right-4">
                        {isSelected ? (
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                        )}
                      </div>

                      {/* Icon */}
                      <div 
                        className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 text-white"
                        style={{ backgroundColor: service.color_hex || '#2C70E8' }}
                      >
                        {service.image_url ? (
                          <img src={service.image_url} alt={service.name} className="w-7 h-7 object-contain" />
                        ) : (
                          <IconComponent className="w-7 h-7" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {service.name}
                          </h3>
                          <span className="text-lg font-bold" style={{ color: service.color_hex || '#2C70E8' }}>
                            {formatPrice(service)}
                          </span>
                        </div>
                        
                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                          {service.description}
                        </p>

                        {/* Features */}
                        <ul className="space-y-1">
                          {service.features?.map((feature, idx) => (
                            <li key={idx} className="flex items-center text-sm text-gray-600">
                              <div 
                                className="w-1.5 h-1.5 rounded-full mr-2"
                                style={{ backgroundColor: service.color_hex || '#2C70E8' }}
                              ></div>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Service Benefits */}
            <div className="mt-12 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Why Choose Multiple Services?</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <ShoppingCart className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">One Order</h3>
                  <p className="text-sm text-gray-600">Combine all your laundry needs in a single convenient order</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Check className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Same Schedule</h3>
                  <p className="text-sm text-gray-600">One pickup and delivery time for all your services</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <LucideIcons.Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Better Value</h3>
                  <p className="text-sm text-gray-600">Save time and get the best care for all your garments</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 hidden lg:block">
            <div className="bg-white rounded-xl p-6 sticky top-24 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <ShoppingCart className="w-5 h-5 mr-2 text-blue-500" />
                Selected Services
              </h3>
              
              {state.selectedServices.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 mb-4">No services selected</p>
                  <p className="text-sm text-gray-400">Choose one or more services to continue</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    {state.selectedServices.map((serviceId) => {
                      const service = servicesData.find(s => s.id === serviceId);
                      if (!service) return null;
                      
                      const IconComponent = service.icon_name 
                        ? getIconComponent(service.icon_name) 
                        : (service.icon ? getIconComponent(service.icon) : getIconComponent('Package'));
                      
                      return (
                        <div key={serviceId} className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg">
                          <div className="flex items-center space-x-3">
                            {service.image_url ? (
                              <img src={service.image_url} alt={service.name} className="w-5 h-5 object-contain" />
                            ) : (
                              <IconComponent 
                                className="w-5 h-5" 
                                style={{ color: service.color_hex || '#2C70E8' }}
                              />
                            )}
                            <div>
                              <div className="font-medium text-gray-900">{service.name}</div>
                              <div className="text-sm text-gray-600">{formatPrice(service)}</div>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleServiceToggle(serviceId);
                            }}
                            className="text-blue-500 hover:text-red-500 transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-100">
                    <h4 className="font-semibold text-blue-900 mb-2">Next Steps</h4>
                    <div className="space-y-1 text-sm text-blue-800">
                      <p>• Configure items for each service</p>
                      <p>• Schedule pickup and delivery</p>
                      <p>• Complete your order</p>
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-3">
                <button
                  onClick={handleContinue}
                  disabled={state.selectedServices.length === 0}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                    state.selectedServices.length > 0
                      ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <span>Continue to Items</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={handleBack}
                  className="w-full py-3 px-4 rounded-lg font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Floating Continue Button (Mobile Only) */}
      <div className="fixed bottom-0 left-0 w-full z-40 block lg:hidden pointer-events-none">
        <div className="flex justify-center pb-4">
          <button
            type="button"
            className={`pointer-events-auto bg-blue-600 text-white font-semibold rounded-full shadow-lg px-6 py-3 flex items-center gap-2 text-lg transition-opacity duration-200 ${state.selectedServices.length > 0 ? 'opacity-100' : 'opacity-60 cursor-not-allowed'}`}
            onClick={handleContinue}
            disabled={state.selectedServices.length === 0}
          >
            Continue to Items <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceSelectionPage;