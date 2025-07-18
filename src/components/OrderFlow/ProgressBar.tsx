import React from 'react';
import { useOrder } from '../../context/OrderContext';
import { Check } from 'lucide-react';

const ProgressBar: React.FC = () => {
  const { state } = useOrder();
  const { currentStep, completedSteps } = state;
  
  const steps = [
    { id: 1, name: 'Choose Services' },
    { id: 2, name: 'Select Items' },
    { id: 3, name: 'Schedule Pickup' },
    { id: 4, name: 'Confirm Order' }
  ];

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step Circle */}
            <div className="flex flex-col items-center">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  completedSteps.includes(step.id)
                    ? 'bg-green-500 text-white'
                    : currentStep === step.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {completedSteps.includes(step.id) ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>
              <span className={`text-xs mt-2 ${
                currentStep === step.id ? 'font-medium text-blue-700' : 'text-gray-500'
              }`}>
                {step.name}
              </span>
            </div>
            
            {/* Connector Line (except after last step) */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 mx-2">
                <div 
                  className={`h-full ${
                    completedSteps.includes(step.id) 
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

export default ProgressBar;