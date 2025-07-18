import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  keywords?: string;
  locale?: 'nl_NL' | 'en_US';
}

const SEO: React.FC<SEOProps> = ({
  title = 'Eazyy - Premium Laundry & Dry Cleaning Services Amsterdam | Free Pickup & Delivery',
  description = 'Best laundry service in Amsterdam! Professional washing, dry cleaning & repairs with free pickup & delivery. Serving Amsterdam, Almere & surrounding areas. ✓ Eco-friendly ✓ Fast ✓ Reliable',
  image = 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=1200&h=630&q=80',
  url = 'https://eazyy.app',
  keywords = 'laundry amsterdam, laundry pickup amsterdam, laundry delivery amsterdam, wasserette amsterdam, stomerij amsterdam, laundry service amsterdam, dry cleaning amsterdam, wash and fold amsterdam, laundry pickup delivery amsterdam, wasserette ophaal bezorg amsterdam, stomerij ophaal bezorg amsterdam, laundry service near me amsterdam, best laundry amsterdam, eco friendly laundry amsterdam, same day laundry amsterdam, express laundry amsterdam, professional laundry amsterdam, garment repair amsterdam, laundry service netherlands, wasserette netherlands',
  locale = 'en_US'
}) => {
  const fullTitle = title.includes('Eazyy') ? title : `${title} | Eazyy`;

  const alternateLanguages = {
    'nl_NL': 'https://eazyy.app',
    'en_US': 'https://eazyy.app/en'
  };

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <html lang={locale.split('_')[0]} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content={locale} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Alternate Languages */}
      {Object.entries(alternateLanguages).map(([lang, href]) => (
        <link 
          key={lang}
          rel="alternate" 
          hrefLang={lang.toLowerCase()} 
          href={href}
        />
      ))}

      {/* Additional Meta Tags */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#2563eb" />
      <meta name="author" content="Eazyy" />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow" />
      <meta name="bingbot" content="index, follow" />
      <link rel="canonical" href={url} />
      
      {/* Additional SEO Meta Tags */}
      <meta name="application-name" content="Eazyy" />
      <meta name="apple-mobile-web-app-title" content="Eazyy" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />
      
      {/* Preconnect for Performance */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://images.unsplash.com" />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "Eazyy Laundry & Dry Cleaning Services Amsterdam",
          "image": image,
          "description": description,
          "@id": url,
          "url": url,
          "telephone": "+31626076881",
          "priceRange": "€€",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Argonweg 34",
            "addressLocality": "Almere",
            "postalCode": "1362AB",
            "addressCountry": "NL"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": 52.3676,
            "longitude": 4.8945
          },
          "areaServed": [
            {
              "@type": "City",
              "name": "Amsterdam"
            },
            {
              "@type": "City", 
              "name": "Almere"
            },
            {
              "@type": "City",
              "name": "Amstelveen"
            },
            {
              "@type": "City",
              "name": "Haarlem"
            },
            {
              "@type": "City",
              "name": "Zaandam"
            }
          ],
          "openingHoursSpecification": [
            {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              "opens": "08:00",
              "closes": "20:00"
            }
          ],
          "sameAs": [
            "https://www.facebook.com/eazyyapp",
            "https://www.instagram.com/eazyyapp",
            "https://twitter.com/eazyyapp"
          ],
          "serviceArea": {
            "@type": "GeoCircle",
            "geoMidpoint": {
              "@type": "GeoCoordinates",
              "latitude": 52.3676,
              "longitude": 4.8945
            },
            "geoRadius": "50000"
          },
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Laundry Services",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Wash & Fold Service",
                  "description": "Professional wash and fold laundry service"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Dry Cleaning",
                  "description": "Professional dry cleaning service"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Pickup & Delivery",
                  "description": "Free pickup and delivery service"
                }
              }
            ]
          }
        })}
      </script>
      
      {/* Organization Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Eazyy",
          "url": url,
          "logo": "https://eazyy.app/logo.png",
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+31626076881",
            "contactType": "customer service",
            "availableLanguage": ["English", "Dutch"]
          },
          "sameAs": [
            "https://www.facebook.com/eazyyapp",
            "https://www.instagram.com/eazyyapp",
            "https://twitter.com/eazyyapp"
          ]
        })}
      </script>
    </Helmet>
  );
};

export default SEO;