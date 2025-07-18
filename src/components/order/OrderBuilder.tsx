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
  AlertCircle,
  Upload,
  Image
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useOrder } from '../../context/OrderContext';
import ProgressBar from '../../components/OrderFlow/ProgressBar';
import { supabase } from '../../lib/supabaseClient';
import { fetchServices } from '../../api/supabaseApi';
import type { ItemCategory, Item, Service } from '../../types';

const ItemSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useOrder();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set());
  const [activeServiceTab, setActiveServiceTab] = useState<string>('');
  const [showWashOptions, setShowWashOptions] = useState<{[key: string]: boolean}>({});

  // State for fetched data
  const [servicesData, setServicesData] = useState<Service[]>([]);
  const [itemCategoriesData, setItemCategoriesData] = useState<ItemCategory[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [errorItems, setErrorItems] = useState<string | null>(null);

  // Custom quote form state
  const [customQuoteImage, setCustomQuoteImage] = useState<File | null>(null);
  const [customQuoteDescription, setCustomQuoteDescription] = useState('');
  const [customQuoteImagePreview, setCustomQuoteImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    dispatch({ type: 'SET_CURRENT_STEP', payload: 2 });
    
    // Fetch data from Supabase
    fetchData();
  }, [dispatch]);

  useEffect(() => {
    // Set the active service tab when services data is loaded
    if (servicesData.length > 0 && !activeServiceTab) {
      if (state.selectedServices.length > 0) {
        // If user has selected services, use the first one
        setActiveServiceTab(state.selectedServices[0]);
      } else if (servicesData.length > 0) {
        // Otherwise use the first available service
        setActiveServiceTab(servicesData[0].id);
        // Also add this service to selected services
        dispatch({ type: 'ADD_SERVICE', payload: servicesData[0].id });
      }
    }
  }, [servicesData, activeServiceTab, state.selectedServices, dispatch]);

  const fetchData = async () => {
    try {
      setLoadingItems(true);
      setErrorItems(null);
      
      // Fetch services
      const servicesData = await fetchServices();
      
      if (servicesData) {
        setServicesData(servicesData);
        
        // If we have services but no active tab, set the first one
        if (servicesData.length > 0 && !activeServiceTab) {
          if (state.selectedServices.length > 0) {
            setActiveServiceTab(state.selectedServices[0]);
          } else {
            setActiveServiceTab(servicesData[0].id);
            dispatch({ type: 'ADD_SERVICE', payload: servicesData[0].id });
          }
        }
      }
      
      // Fetch categories with items
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*, icon_name')
        .order('sequence', { ascending: true });
      
      if (categoriesError) throw categoriesError;
      
      // Fetch items
      const { data: itemsData, error: itemsError } = await supabase
        .from('items')
        .select('*')
        .eq('status', true);
      
      if (itemsError) throw itemsError;
      
      // Process the data
      const categories = categoriesData || [];
      const items = itemsData || [];
      
      console.log('Raw items fetched from Supabase:', items); // DEBUG: Log raw items data
      
      // Group items by category
      const categoriesWithItems: ItemCategory[] = categories.map(category => {
        const categoryItems = items
          .filter(item => item.category_id === category.id)
          .map(item => {
            // Log each item to debug description issues
            console.log(`Processing item: ${item.name}, Description: ${item.description}, Category: ${category.name}, Service ID: ${item.service_id}`);
            
            // Create servicePrices array for each item
            const servicePrices = [];
            
            // Determine the effective price (use unit_price if is_custom_price is true, otherwise use price)
            const effectivePrice = item.is_custom_price ? item.unit_price : item.price;
            
            // If the item has a specific service_id and price, use that
            if (item.service_id && effectivePrice) {
              console.log(`Adding service price for ${item.name}: Service ID ${item.service_id}, Price ${effectivePrice}`);
              servicePrices.push({
                serviceId: item.service_id,
                price: effectivePrice
              });
            } 
            // If the item has a price but no service_id, use the category's service_id
            else if (effectivePrice && category.service_id) {
              console.log(`Adding category service price for ${item.name}: Category Service ID ${category.service_id}, Price ${effectivePrice}`);
              servicePrices.push({
                serviceId: category.service_id,
                price: effectivePrice
              });
            }
            // If no service_id is found but we have a price, add a generic service price for each available service
            else if (effectivePrice) {
              console.log(`No service ID found for ${item.name}, but has price ${effectivePrice}. Adding generic service prices.`);
              // Add a service price for each selected service
              servicesData.forEach(service => {
                servicePrices.push({
                  serviceId: service.id,
                  price: effectivePrice
                });
                console.log(`Added generic service price for ${item.name}: Service ID ${service.id}, Price ${effectivePrice}`);
              });
            } else {
              console.log(`No service price found for ${item.name}. Service ID: ${item.service_id}, Price: ${effectivePrice}`);
            }
            
            return {
              id: item.id,
              name: item.name,
              description: item.description,
              icon: item.icon,
              icon_name: item.icon_name,
              servicePrices,
              category_id: item.category_id,
              unit_price: item.unit_price,
              is_custom_price: item.is_custom_price
            };
          });
        
        return {
          id: category.id,
          name: category.name,
          icon: category.icon || 'Package',
          icon_name: category.icon_name || 'Package',
          description: category.description,
          service_id: category.service_id,
          items: categoryItems
        };
      });
      
      console.log('Processed categories with items:', categoriesWithItems); // DEBUG: Log processed data
      
      // Set state with processed data
      setItemCategoriesData(categoriesWithItems);
      
      // Open the first category by default if we have categories
      if (categoriesWithItems.length > 0 && openCategories.size === 0) {
        setOpenCategories(new Set([categoriesWithItems[0].id]));
      }
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setErrorItems('Failed to load items. Please try again later.');
      
      // Fallback to hardcoded data
      setServicesData(fallbackServices);
      setItemCategoriesData(fallbackItemCategories);
    } finally {
      setLoadingItems(false);
    }
  };

  const bagSizes = [
    { id: 'small', name: 'Small Bag', capacity: 'Up to 3kg', price: 10.50, description: 'Perfect for 1-2 people' },
    { id: 'medium', name: 'Medium Bag', capacity: 'Up to 5kg', price: 17.50, description: 'Great for small families', popular: true },
    { id: 'large', name: 'Large Bag', capacity: 'Up to 8kg', price: 28.00, description: 'Ideal for large families' }
  ];

  const washTypes = [
    { 
      id: 'mixed', 
      name: 'Mixed Wash', 
      icon: Droplets, 
      description: 'All items washed together at 30°C. Most economical option.',
      recommended: true
    },
    { 
      id: 'separate', 
      name: 'Separate Wash', 
      icon: SplitSquareVertical, 
      description: 'Items separated by color and fabric type. Best for delicate items.',
      price: 3.50 // Additional cost
    }
  ];

  // Fallback services in case the API call fails
  const fallbackServices: Service[] = [
    {
      id: 'easy-bag',
      name: 'Easy Bag',
      icon: 'Shirt',
      icon_name: 'Shirt',
      service_identifier: 'easy-bag',
      status: true
    },
    {
      id: 'wash-iron',
      name: 'Wash & Iron',
      icon: 'Sparkles',
      icon_name: 'Sparkles',
      service_identifier: 'wash-iron',
      status: true
    },
    {
      id: 'dry-cleaning',
      name: 'Dry Cleaning',
      icon: 'Shield',
      icon_name: 'Shield',
      service_identifier: 'dry-cleaning',
      status: true
    },
    {
      id: 'repairs',
      name: 'Repairs',
      icon: 'Wrench',
      icon_name: 'Wrench',
      service_identifier: 'repairs',
      status: true
    },
    {
      id: 'custom-quote',
      name: 'Custom Quote',
      icon: 'Calculator',
      icon_name: 'Calculator',
      service_identifier: 'custom-quote',
      status: true
    }
  ];

  // Fallback item categories in case the API call fails
  const fallbackItemCategories: ItemCategory[] = [
    {
      id: 'shirts-tops',
      name: 'Shirts & Tops',
      icon: 'Shirt',
      icon_name: 'Shirt',
      items: [
        { 
          id: 'dress-shirt', 
          name: 'Dress Shirt', 
          description: 'Formal button-up shirt',
          servicePrices: [
            { serviceId: 'wash-iron', price: 2.80 },
            { serviceId: 'dry-cleaning', price: 8.50 }
          ],
          category_id: 'shirts-tops'
        },
        { 
          id: 't-shirt', 
          name: 'T-Shirt', 
          description: 'Casual cotton t-shirt',
          servicePrices: [
            { serviceId: 'wash-iron', price: 2.20 }
          ],
          category_id: 'shirts-tops'
        },
        { 
          id: 'blouse', 
          name: 'Blouse', 
          description: 'Women\'s formal top',
          servicePrices: [
            { serviceId: 'wash-iron', price: 3.20 },
            { serviceId: 'dry-cleaning', price: 9.00 }
          ],
          category_id: 'shirts-tops'
        },
        { 
          id: 'polo-shirt', 
          name: 'Polo Shirt', 
          description: 'Collared casual shirt',
          servicePrices: [
            { serviceId: 'wash-iron', price: 2.50 }
          ],
          category_id: 'shirts-tops'
        }
      ]
    },
    {
      id: 'pants-bottoms',
      name: 'Pants & Bottoms',
      icon: 'Scissors',
      icon_name: 'Scissors',
      items: [
        { 
          id: 'trousers', 
          name: 'Trousers', 
          description: 'Formal pants',
          servicePrices: [
            { serviceId: 'wash-iron', price: 3.50 },
            { serviceId: 'dry-cleaning', price: 10.00 }
          ],
          category_id: 'pants-bottoms'
        },
        { 
          id: 'jeans', 
          name: 'Jeans', 
          description: 'Denim pants',
          servicePrices: [
            { serviceId: 'wash-iron', price: 3.20 }
          ],
          category_id: 'pants-bottoms'
        },
        { 
          id: 'shorts', 
          name: 'Shorts', 
          description: 'Casual short pants',
          servicePrices: [
            { serviceId: 'wash-iron', price: 2.80 }
          ],
          category_id: 'pants-bottoms'
        },
        { 
          id: 'skirt', 
          name: 'Skirt', 
          description: 'Women\'s skirt',
          servicePrices: [
            { serviceId: 'wash-iron', price: 3.00 },
            { serviceId: 'dry-cleaning', price: 8.50 }
          ],
          category_id: 'pants-bottoms'
        }
      ]
    },
    {
      id: 'formal-wear',
      name: 'Formal Wear',
      icon: 'Crown',
      icon_name: 'Crown',
      items: [
        { 
          id: 'suit-jacket', 
          name: 'Suit Jacket', 
          description: 'Formal jacket or blazer',
          servicePrices: [
            { serviceId: 'dry-cleaning', price: 12.50 },
            { serviceId: 'repairs', price: 15.00 }
          ],
          category_id: 'formal-wear'
        },
        { 
          id: 'dress', 
          name: 'Dress', 
          description: 'Women\'s dress',
          servicePrices: [
            { serviceId: 'wash-iron', price: 6.50 },
            { serviceId: 'dry-cleaning', price: 11.00 }
          ],
          category_id: 'formal-wear'
        },
        { 
          id: 'blazer', 
          name: 'Blazer', 
          description: 'Semi-formal jacket',
          servicePrices: [
            { serviceId: 'dry-cleaning', price: 10.20 },
            { serviceId: 'repairs', price: 12.00 }
          ],
          category_id: 'formal-wear'
        },
        { 
          id: 'formal-dress', 
          name: 'Formal Dress', 
          description: 'Evening or cocktail dress',
          servicePrices: [
            { serviceId: 'dry-cleaning', price: 15.00 }
          ],
          category_id: 'formal-wear'
        }
      ]
    },
    {
      id: 'household',
      name: 'Household Items',
      icon: 'Home',
      icon_name: 'Home',
      items: [
        { 
          id: 'bedsheets', 
          name: 'Bed Sheets', 
          description: 'Flat and fitted sheets',
          servicePrices: [
            { serviceId: 'wash-iron', price: 4.50 }
          ],
          category_id: 'household'
        },
        { 
          id: 'towels', 
          name: 'Towels', 
          description: 'Bath and hand towels',
          servicePrices: [
            { serviceId: 'wash-iron', price: 3.00 }
          ],
          category_id: 'household'
        },
        { 
          id: 'curtains', 
          name: 'Curtains', 
          description: 'Window curtains and drapes',
          servicePrices: [
            { serviceId: 'dry-cleaning', price: 18.00 },
            { serviceId: 'custom-quote', price: 0 }
          ],
          category_id: 'household'
        }
      ]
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

  const toggleCategory = (categoryId: string) => {
    setOpenCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const toggleWashOptions = (bagId: string) => {
    setShowWashOptions(prev => ({
      ...prev,
      [bagId]: !prev[bagId]
    }));
  };

  const updateItemQuantity = (itemId: string, change: number) => {
    if (!activeServiceTab) return;
    
    // If the service is not in selectedServices, add it first
    if (!state.selectedServices.includes(activeServiceTab)) {
      dispatch({ type: 'ADD_SERVICE', payload: activeServiceTab });
    }
    
    const currentOrder = state.serviceOrders.find(order => order.serviceId === activeServiceTab);
    if (!currentOrder) return;
    
    const newItems = [...currentOrder.items];
    const existingIndex = newItems.findIndex(item => item.itemId === itemId);
    
    // Find the item in our categories
    let foundItem: Item | undefined;
    let foundCategory: ItemCategory | undefined;
    
    for (const category of itemCategoriesData) {
      const item = category.items.find(item => item.id === itemId);
      if (item) {
        foundItem = item;
        foundCategory = category;
        break;
      }
    }
    
    if (existingIndex >= 0) {
      const newQuantity = newItems[existingIndex].quantity + change;
      if (newQuantity <= 0) {
        newItems.splice(existingIndex, 1);
      } else {
        newItems[existingIndex].quantity = newQuantity;
      }
    } else if (change > 0 && foundItem && foundCategory) {
      const servicePrice = foundItem.servicePrices.find(sp => sp.serviceId === activeServiceTab);
      
      if (servicePrice) {
        newItems.push({
          itemId,
          quantity: change,
          productId: foundItem.id,
          productName: foundItem.name,
          unitPrice: servicePrice.price,
          categoryId: foundCategory.id,
          categoryName: foundCategory.name,
          serviceName: getServiceName(activeServiceTab)
        });
      }
    }
    
    dispatch({ 
      type: 'SET_SERVICE_ITEMS', 
      payload: { serviceId: activeServiceTab, items: newItems } 
    });
    
    // Calculate and update subtotal
    calculateServiceSubtotal(activeServiceTab, newItems);
  };

  const calculateServiceSubtotal = (serviceId: string, items: Array<{ itemId: string; quantity: number; productId: string; productName: string; unitPrice: number; categoryId?: string; categoryName?: string; serviceName?: string; }>) => {
    if (serviceId === 'easy-bag') {
      const serviceOrder = state.serviceOrders.find(order => order.serviceId === serviceId);
      const selectedBag = bagSizes.find(bag => bag.id === serviceOrder?.bagSize);
      let subtotal = selectedBag?.price || 0;
      
      // Add extra cost for separate wash if selected
      if (serviceOrder?.washType === 'separate') {
        const separateWashType = washTypes.find(type => type.id === 'separate');
        subtotal += separateWashType?.price || 0;
      }
      
      dispatch({ 
        type: 'UPDATE_SERVICE_SUBTOTAL', 
        payload: { serviceId, subtotal } 
      });
      return;
    }
    
    if (serviceId === 'custom-quote') {
      dispatch({ 
        type: 'UPDATE_SERVICE_SUBTOTAL', 
        payload: { serviceId, subtotal: 0 } 
      });
      return;
    }
    
    let subtotal = 0;
    items.forEach(item => {
      subtotal += item.unitPrice * item.quantity;
    });
    
    dispatch({ 
      type: 'UPDATE_SERVICE_SUBTOTAL', 
      payload: { serviceId, subtotal } 
    });
  };

  const getItemQuantity = (itemId: string) => {
    if (!activeServiceTab) return 0;
    const currentOrder = state.serviceOrders.find(order => order.serviceId === activeServiceTab);
    const item = currentOrder?.items.find(item => item.itemId === itemId);
    return item?.quantity || 0;
  };

  const handleBagSizeSelect = (serviceId: string, bagId: string) => {
    // If the service is not in selectedServices, add it first
    if (!state.selectedServices.includes(serviceId)) {
      dispatch({ type: 'ADD_SERVICE', payload: serviceId });
    }
    
    dispatch({ 
      type: 'SET_SERVICE_BAG_SIZE', 
      payload: { serviceId, bagSize: bagId } 
    });
    
    // Show wash options when a bag is selected
    setShowWashOptions(prev => ({
      ...prev,
      [bagId]: true
    }));
    
    const selectedBag = bagSizes.find(bag => bag.id === bagId);
    if (selectedBag) {
      const serviceOrder = state.serviceOrders.find(order => order.serviceId === serviceId);
      let subtotal = selectedBag.price;
      
      // Add extra cost for separate wash if selected
      if (serviceOrder?.washType === 'separate') {
        const separateWashType = washTypes.find(type => type.id === 'separate');
        subtotal += separateWashType?.price || 0;
      }
      
      dispatch({ 
        type: 'UPDATE_SERVICE_SUBTOTAL', 
        payload: { serviceId, subtotal } 
      });
    }
  };

  const handleWashTypeSelect = (serviceId: string, washType: 'mixed' | 'separate') => {
    // If the service is not in selectedServices, add it first
    if (!state.selectedServices.includes(serviceId)) {
      dispatch({ type: 'ADD_SERVICE', payload: serviceId });
    }
    
    dispatch({ 
      type: 'SET_SERVICE_WASH_TYPE', 
      payload: { serviceId, washType } 
    });
    
    const serviceOrder = state.serviceOrders.find(order => order.serviceId === serviceId);
    const selectedBag = bagSizes.find(bag => bag.id === serviceOrder?.bagSize);
    let subtotal = selectedBag?.price || 0;
    
    // Add extra cost for separate wash if selected
    if (washType === 'separate') {
      const separateWashType = washTypes.find(type => type.id === 'separate');
      subtotal += separateWashType?.price || 0;
    }
    
    dispatch({ 
      type: 'UPDATE_SERVICE_SUBTOTAL', 
      payload: { serviceId, subtotal } 
    });
  };

  const handleContinue = () => {
    dispatch({ type: 'COMPLETE_STEP', payload: 2 });
    dispatch({ type: 'SET_CURRENT_STEP', payload: 3 });
    navigate('/order/schedule');
  };

  const handleBack = () => {
    dispatch({ type: 'SET_CURRENT_STEP', payload: 1 });
    navigate('/order');
  };

  const handleServiceTabClick = (serviceId: string) => {
    // If the service is not already selected, add it
    if (!state.selectedServices.includes(serviceId)) {
      dispatch({ type: 'ADD_SERVICE', payload: serviceId });
    }
    
    // Set the active tab
    setActiveServiceTab(serviceId);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setUploadError('File size exceeds 10MB limit');
        return;
      }
      
      // Check file type
      if (!file.type.startsWith('image/')) {
        setUploadError('Only image files are allowed');
        return;
      }
      
      setCustomQuoteImage(file);
      setUploadError(null);
      
      // Create a preview URL
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomQuoteImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCustomQuoteSubmit = () => {
    if (!customQuoteImage || !customQuoteDescription.trim()) {
      setUploadError('Please provide both an image and description');
      return;
    }
    
    // Store the custom quote details in the order context
    dispatch({
      type: 'SET_CUSTOM_QUOTE_DETAILS',
      payload: {
        photoUrl: customQuoteImagePreview,
        description: customQuoteDescription
      }
    });
    
    // Set a subtotal of 0 for the custom quote service
    dispatch({
      type: 'UPDATE_SERVICE_SUBTOTAL',
      payload: { serviceId: 'custom-quote', subtotal: 0 }
    });
  };

  // Modified to only check if any services are selected, not requiring items
  const canContinue = state.selectedServices.length > 0;

  // Filter items based on search and category for the active service
  const filteredCategories = itemCategoriesData
    .filter(category => {
      if (selectedCategory !== 'all' && category.id !== selectedCategory) return false;
      
      // Check if any items in this category are available for the active service
      const hasItemsForService = category.items.some(item => {
        const hasServicePrice = item.servicePrices.some(sp => sp.serviceId === activeServiceTab);
        const matchesSearch = searchTerm === '' || item.name.toLowerCase().includes(searchTerm.toLowerCase());
        
        console.log(`Category: ${category.name}, Item: ${item.name}, Has service price for ${activeServiceTab}: ${hasServicePrice}, Matches search: ${matchesSearch}`);
        
        return hasServicePrice && matchesSearch;
      });
      
      return hasItemsForService;
    })
    .map(category => ({
      ...category,
      items: category.items.filter(item => {
        const hasServicePrice = item.servicePrices.some(sp => {
          const matchesService = sp.serviceId === activeServiceTab;
          console.log(`Item: ${item.name}, Description: ${item.description}, Service Price Matches Active Service (${activeServiceTab}): ${matchesService}`);
          return matchesService;
        });
        
        const matchesSearch = searchTerm === '' || item.name.toLowerCase().includes(searchTerm.toLowerCase());
        
        return hasServicePrice && matchesSearch;
      })
    })).filter(category => category.items.length > 0);

  // Get service name by ID
  const getServiceName = (serviceId: string) => {
    const service = servicesData.find(s => s.id === serviceId);
    return service?.name || serviceId;
  };

  return (
    <div className="min-h-screen bg-neutral-25 pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            Configure Your Items
          </h1>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Add items for each selected service. Configure bag sizes for Easy Bag or select individual items for other services.
          </p>
        </div>

        {/* Progress Bar */}
        <ProgressBar />

        {errorItems && (
          <div className="mb-8 bg-error-50 border border-error-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-error-500 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-error-700">{errorItems}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Service Configuration */}
            <div className="bg-white rounded-2xl p-8 border border-neutral-200 shadow-sm">
              {/* Service Tabs - Show ALL services, not just selected ones */}
              <div className="flex flex-wrap gap-2 mb-6 border-b border-neutral-200 pb-2">
                {servicesData.map((service) => {
                  const IconComponent = service.icon_name 
                    ? getIconComponent(service.icon_name) 
                    : (service.icon ? getIconComponent(service.icon) : getIconComponent('Package'));
                  
                  const isSelected = state.selectedServices.includes(service.id);
                  
                  return (
                    <button
                      key={service.id}
                      onClick={() => handleServiceTabClick(service.id)}
                      className={`px-4 py-2 rounded-t-lg font-medium transition-colors ${
                        activeServiceTab === service.id
                          ? 'bg-primary-500 text-white shadow-md'
                          : isSelected
                            ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      <IconComponent className="w-4 h-4 inline mr-2" />
                      {service.name}
                    </button>
                  );
                })}
              </div>

              {/* Loading State */}
              {loadingItems ? (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-8 h-8 text-primary-500 animate-spin" />
                  <span className="ml-3 text-neutral-600">Loading items...</span>
                </div>
              ) : errorItems ? (
                <div className="bg-error-50 border border-error-200 rounded-lg p-6 text-center">
                  <p className="text-error-700 mb-4">{errorItems}</p>
                  <button 
                    onClick={fetchData}
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                /* Active Service Content */
                activeServiceTab && (() => {
                  const activeService = servicesData.find(s => s.id === activeServiceTab);
                  const activeOrder = state.serviceOrders.find(order => order.serviceId === activeServiceTab);
                  
                  if (!activeService) return null;

                  if (activeServiceTab === 'easy-bag') {
                    return (
                      <div>
                        <h3 className="text-lg font-bold text-neutral-900 mb-4">Choose Bag Size</h3>
                        <div className="space-y-4">
                          {bagSizes.map((bag) => {
                            const isSelected = activeOrder?.bagSize === bag.id;
                            const isWashOptionsVisible = showWashOptions[bag.id] || isSelected;
                            
                            return (
                              <div key={bag.id} className="border-2 rounded-xl transition-all duration-200 overflow-hidden">
                                {/* Bag Size Header */}
                                <div 
                                  onClick={() => handleBagSizeSelect(activeServiceTab, bag.id)}
                                  className={`relative p-6 cursor-pointer ${
                                    isSelected
                                      ? 'border-primary-500 bg-primary-50'
                                      : 'border-neutral-200 hover:border-primary-200'
                                  }`}
                                >
                                  {bag.popular && (
                                    <div className="absolute -top-2 left-6 bg-primary-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                                      Most Popular
                                    </div>
                                  )}
                                  
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <h4 className="text-lg font-bold text-neutral-900 mb-1">
                                        {bag.name}
                                      </h4>
                                      <p className="text-neutral-600 text-sm mb-1">{bag.capacity}</p>
                                      <p className="text-neutral-500 text-sm">{bag.description}</p>
                                    </div>
                                    <div className="text-right">
                                      <div className="text-2xl font-bold text-primary-500">
                                        €{bag.price.toFixed(2)}
                                      </div>
                                      <div className="text-sm text-neutral-500">per bag</div>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Wash Type Selection - Only show if this bag is selected */}
                                {isSelected && (
                                  <div className="bg-primary-50 p-6 border-t border-primary-200">
                                    <h4 className="text-md font-semibold text-neutral-900 mb-4 flex items-center">
                                      <Droplets className="w-4 h-4 mr-2 text-primary-500" />
                                      Choose Wash Type
                                    </h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {washTypes.map((type) => {
                                        const isTypeSelected = activeOrder?.washType === type.id;
                                        return (
                                          <div
                                            key={type.id}
                                            onClick={() => handleWashTypeSelect(activeServiceTab, type.id as 'mixed' | 'separate')}
                                            className={`relative bg-white rounded-xl p-4 border-2 cursor-pointer transition-all duration-200 ${
                                              isTypeSelected
                                                ? 'border-primary-500 bg-white ring-2 ring-primary-500 ring-opacity-20'
                                                : 'border-neutral-200 hover:border-primary-200'
                                            }`}
                                          >
                                            {type.recommended && (
                                              <div className="absolute -top-2 left-6 bg-success-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                                                Recommended
                                              </div>
                                            )}
                                            
                                            <div className="flex items-start space-x-4">
                                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                                isTypeSelected ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-600'
                                              }`}>
                                                <type.icon className="w-5 h-5" />
                                              </div>
                                              <div>
                                                <h4 className="text-md font-bold text-neutral-900 mb-1">
                                                  {type.name}
                                                </h4>
                                                <p className="text-neutral-600 text-xs mb-2">{type.description}</p>
                                                {type.price && (
                                                  <div className="text-sm font-medium text-primary-500">
                                                    +€{type.price.toFixed(2)} additional
                                                  </div>
                                                )}
                                              </div>
                                              
                                              {isTypeSelected && (
                                                <div className="absolute top-3 right-3">
                                                  <div className="w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                                                    <Check className="w-3 h-3 text-white" />
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  if (activeServiceTab === 'custom-quote') {
                    return (
                      <div className="py-8">
                        <div className="text-center mb-8">
                          <Calculator className="w-16 h-16 text-primary-500 mx-auto mb-6" />
                          <h3 className="text-xl font-semibold text-neutral-900 mb-4">
                            Custom Quote Request
                          </h3>
                          <p className="text-neutral-600 mb-6 max-w-md mx-auto">
                            For items like carpets, curtains, wedding dresses, or items with special care needs, 
                            we provide personalized quotes based on your specific requirements.
                          </p>
                        </div>
                        
                        <div className="max-w-2xl mx-auto">
                          {/* Custom Quote Form */}
                          <div className="space-y-6">
                            {/* Image Upload */}
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">
                                Upload Item Photo *
                              </label>
                              <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
                                {customQuoteImagePreview ? (
                                  <div className="relative">
                                    <img 
                                      src={customQuoteImagePreview} 
                                      alt="Item preview" 
                                      className="max-h-64 mx-auto rounded-lg"
                                    />
                                    <button
                                      onClick={() => {
                                        setCustomQuoteImage(null);
                                        setCustomQuoteImagePreview(null);
                                      }}
                                      className="absolute top-2 right-2 bg-error-500 text-white p-1 rounded-full hover:bg-error-600 transition-colors"
                                    >
                                      <XCircle className="w-5 h-5" />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <Image className="w-12 h-12 text-neutral-400 mx-auto mb-2" />
                                    <p className="text-neutral-600 mb-2">
                                      Upload a photo of your item to help us provide an accurate quote
                                    </p>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={handleImageChange}
                                      className="hidden"
                                      id="custom-quote-image"
                                    />
                                    <label
                                      htmlFor="custom-quote-image"
                                      className="bg-primary-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-600 transition-colors cursor-pointer inline-flex items-center"
                                    >
                                      <Upload className="w-4 h-4 mr-2" />
                                      Upload Photo
                                    </label>
                                  </>
                                )}
                              </div>
                              {uploadError && (
                                <p className="text-error-600 text-sm mt-1">{uploadError}</p>
                              )}
                              <p className="text-xs text-neutral-500 mt-2">
                                Max file size: 10MB. Supported formats: JPG, PNG, GIF
                              </p>
                            </div>
                            
                            {/* Item Description */}
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">
                                Item Description *
                              </label>
                              <textarea
                                value={customQuoteDescription}
                                onChange={(e) => setCustomQuoteDescription(e.target.value)}
                                placeholder="Please describe your item in detail, including any special care instructions, stains, or damage. The more information you provide, the more accurate our quote will be."
                                rows={5}
                                className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                required
                              />
                            </div>
                            
                            {/* Submit Button */}
                            <div className="text-center">
                              <button
                                onClick={handleCustomQuoteSubmit}
                                disabled={!customQuoteImage || !customQuoteDescription.trim()}
                                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                  customQuoteImage && customQuoteDescription.trim()
                                    ? 'bg-primary-500 text-white hover:bg-primary-600'
                                    : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                Submit for Quote
                              </button>
                            </div>
                          </div>
                          
                          <div className="bg-primary-50 border border-primary-100 rounded-lg p-6 mt-8">
                            <h4 className="font-semibold text-primary-900 mb-3">What happens next?</h4>
                            <div className="space-y-2 text-sm text-primary-800">
                              <p>• Our team will contact you within 2 hours</p>
                              <p>• We'll discuss your specific requirements</p>
                              <p>• You'll receive a detailed quote via email</p>
                              <p>• Schedule pickup once you approve the quote</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Item selection for other services
                  return (
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-neutral-900">
                          {getServiceName(activeServiceTab)} Items
                        </h3>
                      </div>

                      {/* Search and Filter */}
                      <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                          <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search items..."
                            className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div className="relative">
                          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                          <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="pl-10 pr-8 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
                          >
                            <option value="all">All Categories</option>
                            {itemCategoriesData.map(category => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        {filteredCategories.length === 0 ? (
                          <div className="text-center py-8 bg-neutral-50 rounded-lg">
                            <p className="text-neutral-500">No items found matching your search.</p>
                          </div>
                        ) : (
                          filteredCategories.map((category) => {
                            const IconComponent = category.icon_name 
                              ? getIconComponent(category.icon_name) 
                              : (category.icon ? getIconComponent(category.icon) : getIconComponent('Package'));
                            
                            const isOpen = openCategories.has(category.id);
                            
                            return (
                              <div key={category.id} className="bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden">
                                <button
                                  onClick={() => toggleCategory(category.id)}
                                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-100 transition-colors"
                                >
                                  <div className="flex items-center space-x-3">
                                    <IconComponent className="w-5 h-5 text-primary-500" />
                                    <span className="font-medium text-neutral-900">{category.name}</span>
                                    <span className="text-sm text-neutral-500">
                                      ({category.items.length} items)
                                    </span>
                                  </div>
                                  {isOpen ? (
                                    <ChevronUp className="w-5 h-5 text-neutral-500" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5 text-neutral-500" />
                                  )}
                                </button>
                                
                                {isOpen && (
                                  <div className="px-6 pb-4 bg-white">
                                    <div className="space-y-3">
                                      {category.items.map((item) => {
                                        const servicePrice = item.servicePrices.find(sp => sp.serviceId === activeServiceTab);
                                        const quantity = getItemQuantity(item.id);
                                        
                                        console.log('Rendering item:', item); // DEBUG: Log item being rendered
                                        
                                        return (
                                          <div key={item.id} className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-b-0">
                                            <div>
                                              <h4 className="font-medium text-neutral-900">{item.name}</h4>
                                              {item.description && (
                                                <p className="text-xs text-neutral-500">{item.description}</p>
                                              )}
                                              <p className="text-sm text-neutral-600">
                                                €{servicePrice?.price.toFixed(2)} per item
                                              </p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                              <button
                                                onClick={() => updateItemQuantity(item.id, -1)}
                                                className="w-8 h-8 bg-neutral-100 rounded-full flex items-center justify-center hover:bg-neutral-200 transition-colors"
                                                disabled={quantity === 0}
                                              >
                                                <Minus className="w-4 h-4 text-neutral-700" />
                                              </button>
                                              <span className="w-8 text-center font-medium">
                                                {quantity}
                                              </span>
                                              <button
                                                onClick={() => updateItemQuantity(item.id, 1)}
                                                className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center hover:bg-primary-600 transition-colors shadow-sm"
                                              >
                                                <Plus className="w-4 h-4" />
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 sticky top-24 border border-neutral-200 shadow-sm">
              <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center">
                <ShoppingCart className="w-5 h-5 mr-2 text-primary-500" />
                Order Summary
              </h3>
              
              <div className="space-y-4 mb-6">
                {state.serviceOrders.map((order) => {
                  const service = servicesData.find(s => s.id === order.serviceId);
                  if (!service) return null;
                  
                  // Skip services with no items (except easy-bag and custom-quote)
                  if (order.serviceId !== 'easy-bag' && order.serviceId !== 'custom-quote' && order.items.length === 0) {
                    return null;
                  }
                  
                  const IconComponent = service.icon_name 
                    ? getIconComponent(service.icon_name) 
                    : (service.icon ? getIconComponent(service.icon) : getIconComponent('Package'));
                  
                  return (
                    <div key={order.serviceId} className="border border-neutral-200 rounded-lg p-4 hover:border-primary-200 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <IconComponent className="w-4 h-4 text-primary-500" />
                          <span className="font-medium text-neutral-900">{service.name}</span>
                        </div>
                      </div>
                      
                      {order.serviceId === 'easy-bag' && order.bagSize && (
                        <div className="text-sm text-neutral-600 mb-2">
                          {bagSizes.find(bag => bag.id === order.bagSize)?.name}
                          {order.washType && (
                            <span className="ml-2 text-primary-600">
                              • {order.washType === 'mixed' ? 'Mixed Wash' : 'Separate Wash'}
                            </span>
                          )}
                        </div>
                      )}
                      
                      {order.serviceId === 'custom-quote' && state.customQuotePhotoUrl && (
                        <div className="text-sm text-neutral-600 mb-2">
                          Custom quote request submitted
                        </div>
                      )}
                      
                      {order.items.length > 0 && (
                        <div className="text-sm text-neutral-600 mb-2">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-neutral-600">Subtotal:</span>
                        <span className="font-medium text-primary-500">
                          {order.serviceId === 'custom-quote' ? 'Custom Quote' : `€${order.subtotal.toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="border-t border-neutral-200 pt-4 mb-6">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-primary-500">
                    {state.serviceOrders.some(order => order.serviceId === 'custom-quote') 
                      ? 'Custom Quote' 
                      : `€${state.totalPrice.toFixed(2)}`
                    }
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleContinue}
                  disabled={!canContinue}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                    canContinue
                      ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-md hover:shadow-lg'
                      : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  <span>Continue to Schedule</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={handleBack}
                  className="w-full py-3 px-4 rounded-lg font-medium bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-2 inline-block" />
                  <span>Back to Services</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemSelectionPage;