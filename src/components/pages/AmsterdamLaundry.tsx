import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Truck, Shield, Star, CheckCircle } from 'lucide-react';
import SEO from '../SEO';
import { useNavigate } from 'react-router-dom';

const AmsterdamLaundry: React.FC = () => {
  const navigate = useNavigate();
  const servicesRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <SEO 
        title="Laundry Service Amsterdam | Free Pickup & Delivery | Eazyy"
        description="Best laundry service in Amsterdam! Professional washing, dry cleaning & repairs with free pickup & delivery. Serving Amsterdam, Almere & surrounding areas. Book today!"
        keywords="laundry amsterdam, laundry pickup amsterdam, laundry delivery amsterdam, wasserette amsterdam, stomerij amsterdam, laundry service amsterdam, dry cleaning amsterdam, wash and fold amsterdam, laundry pickup delivery amsterdam, wasserette ophaal bezorg amsterdam, stomerij ophaal bezorg amsterdam, laundry service near me amsterdam, best laundry amsterdam, eco friendly laundry amsterdam, same day laundry amsterdam, express laundry amsterdam, professional laundry amsterdam, garment repair amsterdam, laundry service netherlands, wasserette netherlands"
        url="https://eazyy.app/amsterdam-laundry"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        {/* Hero Section */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                Best Laundry Service in{' '}
                <span className="text-blue-600">Amsterdam</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
                Professional washing, dry cleaning & repairs with{' '}
                <strong>free pickup & delivery</strong> throughout Amsterdam and surrounding areas
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <button
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
                  onClick={() => navigate('/order')}
                >
                  Book Now - Free Pickup
                </button>
                <button
                  className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors ml-4"
                  onClick={() => {
                    if (servicesRef.current) {
                      servicesRef.current.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                >
                  View Services
                </button>
              </div>
            </motion.div>

            {/* Service Areas */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                We Serve These Areas in Amsterdam
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  'Amsterdam Centrum',
                  'Amsterdam Zuid',
                  'Amsterdam Oost',
                  'Amsterdam West',
                  'Amsterdam Noord',
                  'Amsterdam Zuidoost',
                  'Amstelveen',
                  'Almere'
                ].map((area, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">{area}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Services Section */}
        <section ref={servicesRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Complete Laundry Services in Amsterdam
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                From wash & fold to dry cleaning, we provide professional laundry services with free pickup and delivery
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Wash & Fold Service',
                  description: 'Professional washing, drying, and folding of your clothes with eco-friendly detergents',
                  price: 'From €2.50/kg',
                  icon: '👕'
                },
                {
                  title: 'Dry Cleaning',
                  description: 'Expert dry cleaning for delicate fabrics, suits, and formal wear',
                  price: 'From €8.50/item',
                  icon: '👔'
                },
                {
                  title: 'Garment Repair',
                  description: 'Professional alterations, hemming, and repairs for all types of clothing',
                  price: 'From €15.00',
                  icon: '🪡'
                }
              ].map((service, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="text-4xl mb-4">{service.icon}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <div className="text-blue-600 font-semibold">{service.price}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Why Choose Eazyy for Laundry in Amsterdam?
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: <Truck className="w-8 h-8" />,
                  title: 'Free Pickup & Delivery',
                  description: 'We come to you! Free pickup and delivery throughout Amsterdam'
                },
                {
                  icon: <Clock className="w-8 h-8" />,
                  title: 'Same Day Service',
                  description: 'Express service available for urgent laundry needs'
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  title: 'Eco-Friendly',
                  description: 'Environmentally conscious cleaning with green detergents'
                },
                {
                  icon: <Star className="w-8 h-8" />,
                  title: 'Professional Care',
                  description: 'Expert handling of all fabric types and special care items'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                How Our Amsterdam Laundry Service Works
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-8">
              {[
                {
                  step: '1',
                  title: 'Schedule Pickup',
                  description: 'Book online or call us to schedule free pickup from your location in Amsterdam'
                },
                {
                  step: '2',
                  title: 'We Collect',
                  description: 'Our professional team picks up your laundry at the scheduled time'
                },
                {
                  step: '3',
                  title: 'Professional Cleaning',
                  description: 'Your clothes are professionally cleaned, dried, and folded with care'
                },
                {
                  step: '4',
                  title: 'Free Delivery',
                  description: 'We deliver your clean, fresh laundry back to your doorstep'
                }
              ].map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-blue-600">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Ready for the Best Laundry Service in Amsterdam?
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Join thousands of satisfied customers who trust Eazyy for their laundry needs
              </p>
              <button
                className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/order')}
              >
                Book Free Pickup Now
              </button>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AmsterdamLaundry; 