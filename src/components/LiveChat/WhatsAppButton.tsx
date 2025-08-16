import React from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
  className?: string;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ 
  phoneNumber = "254725333337", // Digital Den store WhatsApp number
  message = "Hello! I need assistance with Digital Den products and services.",
  className = ""
}) => {
  const handleWhatsAppClick = () => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Button
      onClick={handleWhatsAppClick}
      className={`bg-green-500 hover:bg-green-600 text-white shadow-lg transition-all duration-300 ${className}`}
      size="lg"
    >
      <MessageCircle className="w-5 h-5 mr-2" />
      Chat on WhatsApp
    </Button>
  );
};

export default WhatsAppButton;