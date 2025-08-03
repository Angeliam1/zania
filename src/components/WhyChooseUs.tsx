
import React from 'react';
import { Shield, Truck, CreditCard, Headphones, Award, MapPin } from 'lucide-react';

const WhyChooseUs = () => {
  const features = [
    {
      icon: <Shield className="w-8 h-8 text-blue-600" />,
      title: 'Quality Guaranteed',
      description: 'All products come with manufacturer warranty and our quality assurance'
    },
    {
      icon: <Truck className="w-8 h-8 text-blue-600" />,
      title: 'Fast Delivery',
      description: 'Free delivery within Kiambu County, nationwide shipping available'
    },
    {
      icon: <CreditCard className="w-8 h-8 text-blue-600" />,
      title: 'Flexible Payments',
      description: 'Pay with M-Pesa, card payments, or cash on delivery'
    },
    {
      icon: <Headphones className="w-8 h-8 text-blue-600" />,
      title: '24/7 Support',
      description: 'Call or WhatsApp us anytime at +254725333337'
    },
    {
      icon: <Award className="w-8 h-8 text-blue-600" />,
      title: 'Trusted Brand',
      description: 'Serving customers across Kenya with authentic products'
    },
    {
      icon: <MapPin className="w-8 h-8 text-blue-600" />,
      title: 'Local Presence',
      description: 'Visit our showroom in Githunguri town, Kiambu County'
    }
  ];

  return (
    <section className="py-20 bg-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Digital Den?</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your trusted partner for quality electronics, appliances, and beddings in Kenya
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 text-center hover:shadow-lg transition-shadow duration-300">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
