import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader, AlertCircle, ArrowRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useServices } from '../../contexts/ServicesContext';

const ServicesOverview: React.FC = () => {
  const navigate = useNavigate();
  const { services, loading, error } = useServices();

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

  const handleServiceSelect = (serviceId: string) => {
    navigate('/order', { state: { selectedService: serviceId } });
  };

  if (loading) {
    return (
      <section id="services" className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              Our Services
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 mb-6">
              Everything Your Wardrobe Needs
            </h2>
            
            <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
              From everyday laundry to specialized care, we offer comprehensive services 
              to keep your clothes looking their best.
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
    <section id="services" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 mr-2" />
            Our Services
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Everything Your Wardrobe Needs
          </h2>
          
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            From everyday laundry to specialized care, we offer comprehensive services 
            to keep your clothes looking their best.
          </p>
        </div>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start max-w-3xl mx-auto">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => {
            const IconComponent = service.icon_name 
              ? getIconComponent(service.icon_name) 
              : (service.icon ? getIconComponent(service.icon) : getIconComponent('Package'));
            
            return (
              <div
                key={service.id}
                className="relative bg-white rounded-2xl p-8 border-2 border-gray-100 hover:border-blue-200 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Popular Badge */}
                {service.is_popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}

                {/* Icon */}
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 text-white"
                  style={{ backgroundColor: service.color_hex || '#2C70E8' }}
                >
                  {service.image_url ? (
                    <img src={service.image_url} alt={service.name} className="w-8 h-8 object-contain" />
                  ) : (
                    <IconComponent className="w-8 h-8" />
                  )}
                </div>

                {/* Content */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900">{service.name}</h3>
                    <span className="text-lg font-bold" style={{ color: service.color_hex || '#2C70E8' }}>
                      {service.service_identifier === 'custom-quote' 
                        ? 'Custom' 
                        : service.service_identifier === 'repairs'
                        ? `From €${service.price_starts_at?.toFixed(2)}`
                        : `€${service.price_starts_at?.toFixed(2)}${service.price_unit || ''}`
                      }
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {service.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2 mb-6">
                    {service.features?.map((feature: string, idx: number) => (
                      <li key={idx} className="text-gray-600 flex items-start">
                        <div className="w-1.5 h-1.5 rounded-full mr-3 mt-1.5" style={{ backgroundColor: service.color_hex || '#2C70E8' }}></div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button 
                  onClick={() => handleServiceSelect(service.id)}
                  className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center text-white"
                  style={{ backgroundColor: service.color_hex || '#2C70E8' }}
                >
                  <span>Select Service</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Hover Effect Background */}
                <div 
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity duration-300 -z-10"
                  style={{ backgroundColor: service.color_hex || '#2C70E8' }}
                ></div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8 lg:p-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Not sure which service you need?
            </h3>
            <p className="text-gray-600 mb-6">
              Get a personalized recommendation based on your specific needs.
            </p>
            <button 
              onClick={() => navigate('/order')}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Get Service Recommendation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesOverview;