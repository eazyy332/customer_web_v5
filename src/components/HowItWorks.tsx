import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLazyLoad } from '../hooks/useLazyLoad';
import { Sparkles, Loader, AlertCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Step {
  id: string;
  number: string;
  title: string;
  description: string;
  icon_name: string;
  color: string;
  color_hex?: string;
  sequence: number;
  icon_url?: string;
}

const HowItWorks: React.FC = () => {
  const navigate = useNavigate();
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isVisible, setElement } = useLazyLoad({ threshold: 0.1, triggerOnce: true });

  useEffect(() => {
    fetchSteps();
  }, []);

  const fetchSteps = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('how_it_works_steps')
        .select('*')
        .order('sequence', { ascending: true });
      
      if (error) throw error;
      
      if (data) {
        setSteps(data);
      }
    } catch (error) {
      console.error('Error fetching steps:', error);
      setError('Failed to load steps. Using fallback data.');
      
      // Fallback to hardcoded steps
      setSteps([
        {
          id: '1',
          number: '01',
          title: 'Pick Your Service',
          description: 'Choose from Easy Bag, Wash & Iron, Dry Cleaning, or Custom services. Select your preferred pickup time.',
          icon_name: 'Calendar',
          color: 'primary',
          color_hex: '#2C70E8',
          sequence: 1,
          icon_url: 'https://images.pexels.com/photos/3760529/pexels-photo-3760529.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
        },
        {
          id: '2',
          number: '02',
          title: 'Schedule Pickup & Delivery',
          description: 'Set your convenient pickup and delivery times. We work around your schedule, 7 days a week.',
          icon_name: 'Truck',
          color: 'secondary',
          color_hex: '#0ea5e9',
          sequence: 2,
          icon_url: 'https://images.pexels.com/photos/4393668/pexels-photo-4393668.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
        },
        {
          id: '3',
          number: '03',
          title: 'We Collect, Clean & Perfect',
          description: 'Our team picks up, professionally cleans, and prepares your items with premium care and attention.',
          icon_name: 'Sparkles',
          color: 'success',
          color_hex: '#22c55e',
          sequence: 3,
          icon_url: 'https://images.pexels.com/photos/5591663/pexels-photo-5591663.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
        },
        {
          id: '4',
          number: '04',
          title: 'Fresh Delivery to You',
          description: 'Receive your perfectly cleaned items at your doorstep, ready to wear and perfectly presented.',
          icon_name: 'Home',
          color: 'warning',
          color_hex: '#f59e0b',
          sequence: 4,
          icon_url: 'https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getIconComponent = (iconName: string) => {
    try {
      // Access the icon from the LucideIcons namespace object
      const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
      return IconComponent || LucideIcons.Package;
    } catch (error) {
      console.error(`Icon ${iconName} not found:`, error);
      return Sparkles; // Fallback icon
    }
  };

  if (loading) {
    return (
      <section id="how-it-works" className="py-20 lg:py-28 bg-neutral-25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              Simple Process
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 mb-6">
              How It Works
            </h2>
            
            <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
              Getting your laundry done has never been easier. Our streamlined process 
              ensures premium service from pickup to delivery.
            </p>
          </div>

          <div className="flex justify-center">
            <Loader className="w-12 h-12 text-blue-600 animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section 
      id="how-it-works" 
      ref={setElement}
      className="py-20 lg:py-28 bg-neutral-25"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 mr-2" />
            Simple Process
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            How It Works
          </h2>
          
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Getting your laundry done has never been easier. Our streamlined process 
            ensures premium service from pickup to delivery.
          </p>
        </motion.div>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start max-w-3xl mx-auto">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const IconComponent = getIconComponent(step.icon_name);
            const stepColor = step.color_hex || '#2C70E8';
            const bgColorLight = `${stepColor}10`; // 10% opacity version of the color
            
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative group"
              >
                {/* Connection Line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-gray-300 to-transparent transform translate-x-0 z-0">
                    <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-gray-300 rounded-full"></div>
                  </div>
                )}

                <div className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group-hover:-translate-y-2 z-10">
                  {/* Step Number */}
                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center font-bold text-lg">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 text-white"
                    style={{ backgroundColor: stepColor }}
                  >
                    {step.icon_url ? (
                      <img 
                        src={step.icon_url} 
                        alt={step.title} 
                        className="w-8 h-8 object-cover rounded"
                      />
                    ) : (
                      <IconComponent className="w-8 h-8" />
                    )}
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {step.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Hover Effect Background */}
                  <div 
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity duration-300 -z-10"
                    style={{ backgroundColor: stepColor }}
                  ></div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <button 
            onClick={() => navigate('/order')}
            className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Start Your First Order
          </button>
          
          <p className="text-sm text-gray-500 mt-4">
            Free pickup and delivery • No minimum order • Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;