import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Minus, ArrowLeft, ArrowRight, ShoppingBag, Info, Tag, Check, Star, Package, Shirt, Wind, Scissors, Brush, ChevronDown, ChevronUp } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useServices } from '../../contexts/ServicesContext';
import { useCart } from '../../components/cart/CartContext';
import ItemCustomQuoteModal from '../../components/order/items/ItemCustomQuoteModal';
import OrderSteps from '../../components/order/OrderSteps';
import LazyImage from '../../components/LazyImage';
import { Dialog } from '@headlessui/react';

interface SelectedItem {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  is_custom_quote?: boolean;
  custom_input_value?: number;
  calculated_price?: number;
  unit_label?: string;
  serviceId: string;
  categoryId: string;
  confirmed?: boolean;
  service_name?: string;
  category_name?: string;
  description?: string;
  photo_url?: string;
}

interface CategoryData {
  id: string;
  name: string;
  items: any[];
  icon?: string;
}

const ItemSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { services, categories, items, getServiceCategories, getCategoryItems, getServiceIdByIdentifier, getCategoryIdByName } = useServices();
  const { addItem, isValidUUID } = useCart();
  
  const [activeService, setActiveService] = useState<string>('easy-bag'); // Default to Easy Bag
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: SelectedItem }>({});
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [serviceCategories, setServiceCategories] = useState<CategoryData[]>([]);
  const [showItemCustomQuoteModal, setShowItemCustomQuoteModal] = useState(false);
  const [itemForCustomQuote, setItemForCustomQuote] = useState<any | null>(null);
  const [showMobileSummary, setShowMobileSummary] = useState(false);

  // Initialize with default service if none is active
  useEffect(() => {
    if (services.length > 0 && !services.find(s => s.service_identifier === activeService)) {
      setActiveService(services[0].service_identifier);
    }
    
    if (services.length > 0 && categories.length > 0 && items.length > 0) {
      setLoading(false);
    }
  }, [services, activeService, categories, items]);

  // Set initial expanded categories when active service changes
  useEffect(() => {
    if (activeService === 'easy-bag') {
      // Find the Mixed Wash category ID and expand it
      const mixedWashCategoryId = getCategoryIdByName('Mixed Wash');
      if (mixedWashCategoryId) {
        setExpandedCategories([mixedWashCategoryId]);
      }
    } else {
      setExpandedCategories([]);
    }
  }, [activeService, getCategoryIdByName]);

  // Update service categories when active service changes
  useEffect(() => {
    // For all services, get categories from the API
    const availableCats = getServiceCategories(activeService);
    const formattedCategories = availableCats.map(category => {
      return {
        id: category.id,
        name: category.name,
        icon: category.icon,
        items: getCategoryItems(category.id)
      };
    });
    
    setServiceCategories(formattedCategories);
    
    // Reset active category when changing service
    setActiveCategory(null);
  }, [activeService, getServiceCategories, getCategoryItems]);

  // Get current service info
  const currentService = services.find(s => s.service_identifier === activeService);
  
  // Helper function to convert icon name to PascalCase
  const toPascalCase = (str: string): string => {
    if (!str) return '';
    return str
      .split(/[-_\s]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  };

  // Helper function to check if a string is a URL
  const isUrl = (str: string): boolean => {
    return str && (str.startsWith('http://') || str.startsWith('https://'));
  };

  // Calculate overall totals
  const totalAmount = Object.values(selectedItems).reduce(
    (sum, item) => {
      if (item.calculated_price) {
        return sum + item.calculated_price;
      }
      return sum + ((item.price || 0) * item.quantity);
    },
    0
  );

  const handleQuantityChange = (item: any, change: number) => {
    if (item.is_custom_price) {
      // Show custom quote modal instead of navigating
      setItemForCustomQuote(item);
      setShowItemCustomQuoteModal(true);
      return;
    }

    setSelectedItems(prev => {
      const itemKey = item.id;
      const current = prev[itemKey]?.quantity || 0;
      const newQuantity = Math.max(0, current + change);
      
      if (newQuantity === 0) {
        const { [itemKey]: _, ...rest } = prev;
        return rest;
      }

      // Get the actual service UUID
      const serviceUuid = getServiceIdByIdentifier(activeService);
      
      return {
        ...prev,
        [itemKey]: {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: newQuantity,
          is_custom_quote: item.is_custom_price,
          serviceId: serviceUuid || activeService,
          categoryId: item.category_id,
          service_name: currentService?.name,
          category_name: categories.find(cat => cat.id === item.category_id)?.name
        }
      };
    });
  };

  const handleItemCustomQuoteConfirm = (item: any, notes: string, photoPreview?: string) => {
    // Get the actual service UUID
    const serviceUuid = getServiceIdByIdentifier(activeService);
    
    setSelectedItems(prev => {
      return {
        ...prev,
        [item.id]: {
          id: item.id,
          name: item.name,
          price: null, // Custom quotes don't have a fixed price
          quantity: 1,
          is_custom_quote: true,
          serviceId: serviceUuid || activeService,
          categoryId: item.category_id,
          service_name: currentService?.name,
          category_name: categories.find(cat => cat.id === item.category_id)?.name,
          description: notes,
          photo_url: photoPreview
        }
      };
    });
    
    setShowItemCustomQuoteModal(false);
    setItemForCustomQuote(null);
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  const handleContinue = () => {
    if (Object.keys(selectedItems).length === 0) {
      return; // Don't proceed if no items selected
    }
    
    // Navigate to address selection with the selected items
    navigate('/order/address', {
      state: {
        service: activeService,
        items: selectedItems,
        type: 'standard'
      }
    });
  };

  // Get selected items for display in order summary
  const getSelectedItemsDisplay = () => {
    const items = Object.values(selectedItems);
    if (items.length === 0) {
      return null;
    }

    return (
      <div className="mt-4 space-y-2">
        {items.map(item => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-gray-600">
              {item.quantity}x {item.name}
              {item.is_custom_quote && " (Custom Quote)"}
            </span>
            <span className="font-medium">
              {item.is_custom_quote ? 
                "Quote Pending" : 
                `€${((item.price || 0) * item.quantity).toFixed(2)}`
              }
            </span>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Order Steps */}
        <OrderSteps currentStep={1} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
          <div className="lg:col-span-2">
            {/* Service Tabs */}
            <div className="flex overflow-x-auto gap-2 pb-4 -mx-2 px-2">
              {services.map((service) => {
                const isActive = service.service_identifier === activeService;
                // Get icon component from LucideIcons, converting to PascalCase
                const iconName = toPascalCase(service.icon_name || service.icon || 'Package');
                const ServiceIcon = LucideIcons[iconName] || LucideIcons.Package;
                const color = service.color_hex || '#2563eb'; // fallback to blue
                return (
                  <button
                    key={service.service_identifier}
                    onClick={() => setActiveService(service.service_identifier)}
                    className={`flex items-center px-4 py-2 rounded-lg whitespace-nowrap text-sm sm:text-base min-w-[120px] sm:min-w-[0] transition-colors duration-200 ${
                      isActive 
                        ? ''
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    style={isActive ? { backgroundColor: color, color: '#fff' } : {}}
                  >
                    <ServiceIcon className="w-5 h-5 mr-2" style={isActive ? { color: '#fff' } : { color }} />
                    {service.name}
                  </button>
                );
              })}
            </div>

            <h1 className="text-lg sm:text-xl font-bold text-gray-900 my-4 sm:my-6">
              {currentService?.name} Items
            </h1>

            {/* Search and Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search items..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                />
              </div>
              
              <div className="relative">
                <div className="flex items-center">
                  <div className="w-full">
                    <select
                      value={activeCategory || ''}
                      onChange={(e) => setActiveCategory(e.target.value || null)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 appearance-none text-sm sm:text-base"
                    >
                      <option value="">All Categories</option>
                      {serviceCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Categories and Items */}
            {serviceCategories.map((category) => {
              // Filter items based on search term if provided
              const filteredItems = category.items.filter(item => 
                !searchTerm || 
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
              );
              
              // Skip rendering if no items match the search
              if (filteredItems.length === 0 && searchTerm) {
                return null;
              }
              
              // Skip rendering if not matching active category filter
              if (activeCategory && category.id !== activeCategory) {
                return null;
              }
              
              const isExpanded = expandedCategories.includes(category.id);
              
              return (
                <div key={category.id} className="mb-6 bg-white rounded-lg border border-gray-200">
                  <button 
                    className="w-full flex items-center justify-between p-4"
                    onClick={() => toggleCategory(category.id)}
                  >
                    <div className="flex items-center">
                      {/* Use the category icon from the database if available */}
                      {category.icon ? (
                        <span className={`w-6 h-6 text-blue-600 mr-2`}>
                          {isUrl(category.icon) ? (
                            <LazyImage 
                              src={category.icon} 
                              alt={category.name} 
                              className="w-6 h-6 object-contain" 
                              width="24"
                              height="24"
                            />
                          ) : (
                            React.createElement(
                              // Try to get the icon from Lucide icons
                              LucideIcons[toPascalCase(category.icon) as keyof typeof LucideIcons] || Package,
                              { className: "w-6 h-6 text-blue-600" }
                            )
                          )}
                        </span>
                      ) : (
                        <Package className="w-6 h-6 text-blue-600 mr-2" />
                      )}
                      <h2 className="text-lg font-semibold text-gray-900">
                        {category.name} <span className="text-sm text-gray-500">({filteredItems.length} items)</span>
                      </h2>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-gray-200">
                          {filteredItems.map((item, index) => (
                            <div 
                              key={item.id} 
                              className={`flex justify-between items-center p-4 ${
                                index < filteredItems.length - 1 ? 'border-b border-gray-200' : ''
                              }`}
                            >
                              <div>
                                <h3 className="font-medium text-gray-900">{item.name}</h3>
                                <p className="text-sm text-gray-600">{item.description}</p>
                                <div className="mt-1 text-gray-700 font-medium">
                                  {item.is_custom_price ? (
                                    'Custom Price'
                                  ) : item.price !== null ? (
                                    `€${item.price.toFixed(2)} per item`
                                  ) : (
                                    'Price on request'
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleQuantityChange(item, -1)}
                                  disabled={!selectedItems[item.id]}
                                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    selectedItems[item.id]
                                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  }`}
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                
                                <span className="w-8 text-center font-medium">
                                  {selectedItems[item.id]?.quantity || 0}
                                </span>
                                
                                <button
                                  onClick={() => handleQuantityChange(item, 1)}
                                  className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Order Summary (Desktop Only) */}
          <div className="lg:col-span-1 mt-6 lg:mt-0 hidden lg:block">
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
              <div className="flex items-center mb-4 sm:mb-6">
                <ShoppingBag className="w-6 h-6 text-blue-600 mr-2" />
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Order Summary</h2>
              </div>
              {getSelectedItemsDisplay()}
              <div className="border-t border-gray-200 pt-4 mb-4 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-base sm:text-lg font-medium text-gray-900">Total:</span>
                  <span className="text-lg sm:text-xl font-bold text-blue-600">€{totalAmount.toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={handleContinue}
                disabled={totalAmount === 0}
                className={`w-full flex items-center justify-center px-4 sm:px-6 py-3 rounded-lg font-medium text-sm sm:text-base ${
                  totalAmount > 0
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Continue to Schedule
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button
                onClick={() => navigate('/order')}
                className="w-full flex items-center justify-center px-4 sm:px-6 py-3 mt-3 sm:mt-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm sm:text-base"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Services
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Order Summary Button (Mobile Only) */}
      <div className="fixed bottom-0 left-0 w-full z-40 block lg:hidden pointer-events-none">
        <div className="flex justify-center pb-4">
          <button
            type="button"
            className="pointer-events-auto bg-blue-600 text-white font-semibold rounded-full shadow-lg px-6 py-3 flex items-center gap-2 text-lg"
            onClick={() => setShowMobileSummary(true)}
            disabled={totalAmount === 0}
          >
            <ShoppingBag className="w-5 h-5" />
            Order Total: €{totalAmount.toFixed(2)}
          </button>
        </div>
      </div>

      {/* Mobile Order Summary Modal */}
      <Dialog open={showMobileSummary} onClose={() => setShowMobileSummary(false)} className="relative z-50 lg:hidden">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" onClick={() => setShowMobileSummary(false)} />
        <div className="fixed inset-0 flex items-end justify-center p-4">
          <Dialog.Panel className="w-full max-w-md bg-white rounded-t-2xl shadow-xl p-6">
            <div className="flex items-center mb-4">
              <ShoppingBag className="w-6 h-6 text-blue-600 mr-2" />
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            </div>
            {getSelectedItemsDisplay()}
            <div className="border-t border-gray-200 pt-4 mb-4 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-base font-medium text-gray-900">Total:</span>
                <span className="text-lg font-bold text-blue-600">€{totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={() => { setShowMobileSummary(false); handleContinue(); }}
              disabled={totalAmount === 0}
              className={`w-full flex items-center justify-center px-4 py-3 rounded-lg font-medium text-base mb-2 ${
                totalAmount > 0
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Continue to Schedule
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
            <button
              onClick={() => { setShowMobileSummary(false); navigate('/order'); }}
              className="w-full flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-base"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Services
            </button>
          </Dialog.Panel>
        </div>
      </Dialog>

      {/* Custom Quote Modal */}
      <AnimatePresence>
        {showItemCustomQuoteModal && itemForCustomQuote && (
          <ItemCustomQuoteModal
            item={itemForCustomQuote}
            onClose={() => {
              setShowItemCustomQuoteModal(false);
              setItemForCustomQuote(null);
            }}
            onConfirm={handleItemCustomQuoteConfirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ItemSelectionPage;