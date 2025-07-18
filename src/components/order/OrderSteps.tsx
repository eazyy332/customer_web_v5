import React from 'react';
import { motion } from 'framer-motion';
import { Check, Package, Calendar, MapPin, CreditCard } from 'lucide-react';

interface OrderStepsProps {
  currentStep: number;
}

const OrderSteps: React.FC<OrderStepsProps> = ({ currentStep }) => {
  const steps = [
    { id: 1, name: 'Select Items', icon: Package },
    { id: 2, name: 'Delivery Address', icon: MapPin },
    { id: 3, name: 'Schedule Pickup', icon: Calendar },
    { id: 4, name: 'Payment', icon: CreditCard },
  ];

  return (
    <div className="mb-8 w-full flex justify-center">
      <div className="flex items-center w-full max-w-3xl">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step Circle */}
            <div className="flex flex-col items-center min-w-[64px]">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center z-10
                  ${step.id < currentStep
                    ? 'bg-green-500 text-white'
                    : step.id === currentStep
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-500'}
                `}
              >
                {step.id < currentStep ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <step.icon className="w-5 h-5" />
                )}
              </div>
              <span className={`text-xs mt-2 text-center w-20 truncate
                ${currentStep === step.id ? 'font-medium text-blue-700' : 'text-gray-500'}
              `}>
                {step.name}
              </span>
            </div>
            
            {/* Connector Line (except after last step) */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 flex items-center">
                <div 
                  className={`h-1 w-full ${
                    step.id < currentStep 
                      ? 'bg-green-500' 
                      : 'bg-gray-200'
                  }`}
                ></div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default OrderSteps;