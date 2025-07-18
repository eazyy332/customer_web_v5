import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Package, Shirt, Wind, Scissors, ArrowRight } from 'lucide-react';

const NewOrder: React.FC = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const services = [
    {
      id: 'easybag',
      title: 'Eazyy Bag',
      description: 'Weight-based washing perfect for regular laundry',
      icon: Package,
      color: 'bg-blue-600'
    },
    {
      id: 'wash-iron',
      title: 'Wash & Iron',
      description: 'Professional cleaning and pressing for individual items',
      icon: Shirt,
      color: 'bg-purple-600'
    },
    {
      id: 'dry-cleaning',
      title: 'Dry Cleaning',
      description: 'Specialized cleaning for delicate garments',
      icon: Wind,
      color: 'bg-emerald-600'
    },
    {
      id: 'repairs',
      title: 'Repairs & Alterations',
      description: 'Expert mending and alterations services',
      icon: Scissors,
      color: 'bg-amber-600'
    }
  ];

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
  };

  const handleContinue = () => {
    if (selectedService) {
      navigate('/order', { state: { selectedService } });
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Choose a Service
          </h1>
          <p className="text-lg text-gray-600">
            Select the service that best fits your needs
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {services.map((service) => (
            <motion.div
              key={service.id}
              onClick={() => handleServiceSelect(service.id)}
              className={`${service.id === 'easybag' ? 'bg-blue-50' : service.id === 'wash-iron' ? 'bg-purple-50' : service.id === 'dry-cleaning' ? 'bg-emerald-50' : 'bg-amber-50'} rounded-xl p-4 sm:p-6 shadow-md cursor-pointer transition-transform duration-150 active:scale-95 border-2 ${selectedService === service.id ? 'border-blue-600' : 'border-transparent'}`}
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex flex-col sm:flex-row items-center sm:items-start mb-2 sm:mb-4 gap-2 sm:gap-0">
                <div className={`${service.color} w-12 h-12 rounded-xl flex items-center justify-center text-white mb-2 sm:mb-0`}>
                  <service.icon className="w-6 h-6" />
                </div>
                <div className="sm:ml-4 text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">{service.title}</h3>
                  <p className="text-sm sm:text-base text-gray-600">{service.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      {/* Floating Continue Button (Mobile Only) */}
      <div className="fixed bottom-0 left-0 w-full z-40 block md:hidden pointer-events-none">
        <div className="flex justify-center pb-4">
          <button
            type="button"
            className={`pointer-events-auto bg-blue-600 text-white font-semibold rounded-full shadow-lg px-6 py-3 flex items-center gap-2 text-lg transition-opacity duration-200 ${selectedService ? 'opacity-100' : 'opacity-60 cursor-not-allowed'}`}
            onClick={handleContinue}
            disabled={!selectedService}
          >
            Continue to Items <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewOrder;