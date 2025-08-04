import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQPage = () => {
  const faqs = [
    {
      question: "How do I place an order?",
      answer: "You can place an order by browsing our products, adding items to your cart, and proceeding to checkout. You can pay via M-PESA, credit card, or bank transfer."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept M-PESA, Visa, Mastercard, and bank transfers. All payments are processed securely through our encrypted payment system."
    },
    {
      question: "How long does delivery take?",
      answer: "Delivery times vary by location: Nairobi (same day to 2 days), Central Kenya (1-2 days), Major towns (2-3 days), Remote areas (3-5 days)."
    },
    {
      question: "Do you offer free shipping?",
      answer: "Yes! Free shipping on orders over KSh 10,000 within Nairobi and KSh 15,000 for other areas in Kenya."
    },
    {
      question: "Can I track my order?",
      answer: "Absolutely! Once your order ships, you'll receive a tracking number via SMS and email. You can also track orders on our website."
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy. Items must be in original packaging and unused condition. Contact us at +254725333337 to initiate a return."
    },
    {
      question: "Do you provide warranty on products?",
      answer: "Yes, all products come with manufacturer warranty ranging from 6 months to 5 years depending on the product category."
    },
    {
      question: "Can I cancel my order?",
      answer: "Orders can be cancelled within 1 hour of placing if not yet processed. Contact us immediately at +254725333337 or info@digitalden.co.ke."
    },
    {
      question: "Do you install appliances?",
      answer: "Yes, we offer installation services for major appliances like refrigerators, washing machines, and air conditioners. Additional charges apply."
    },
    {
      question: "What if I receive a damaged item?",
      answer: "Contact us immediately at +254725333337. We'll arrange a free return and send a replacement or provide a full refund."
    },
    {
      question: "Do you have a physical store?",
      answer: "Yes, we're located in Githunguri town, Kiambu County. You can visit us during business hours: Mon-Fri 8AM-6PM, Sat 9AM-5PM, Sun 10AM-4PM."
    },
    {
      question: "How do I check product availability?",
      answer: "Product availability is shown on each product page. If an item is out of stock, you can request to be notified when it's back in stock."
    },
    {
      question: "Can I get a refund instead of store credit?",
      answer: "Yes, we provide full refunds to your original payment method within 7-10 business days of processing your return."
    },
    {
      question: "Do you offer bulk discounts?",
      answer: "Yes, we offer special pricing for bulk orders. Contact us at info@digitalden.co.ke with your requirements for a custom quote."
    },
    {
      question: "How can I contact customer service?",
      answer: "You can reach us via phone (+254725333337), WhatsApp (+254725333337), or email (info@digitalden.co.ke). We're available during business hours."
    }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <HelpCircle className="w-10 h-10 text-primary" />
              <h1 className="text-4xl font-bold">Frequently Asked Questions</h1>
            </div>
            <p className="text-lg text-muted-foreground">
              Find answers to common questions about shopping with Digital Den
            </p>
          </div>

          <div className="mb-12">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="bg-muted/30 rounded-lg px-6 border-0"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-6">
                    <span className="font-medium">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="bg-primary/10 p-8 rounded-lg text-center">
            <h2 className="text-2xl font-semibold mb-4">Still have questions?</h2>
            <p className="text-muted-foreground mb-6">
              Can't find what you're looking for? Our customer service team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="text-center">
                <p className="font-medium">Call Us</p>
                <p className="text-muted-foreground">+254725333337</p>
              </div>
              <div className="text-center">
                <p className="font-medium">WhatsApp</p>
                <p className="text-muted-foreground">+254725333337</p>
              </div>
              <div className="text-center">
                <p className="font-medium">Email</p>
                <p className="text-muted-foreground">info@digitalden.co.ke</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default FAQPage;