import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Award, Shield, Truck, Clock, MapPin } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const AboutPage = () => {
  const stats = [
    { icon: Users, label: 'Happy Customers', value: '50,000+' },
    { icon: Award, label: 'Years of Excellence', value: '10+' },
    { icon: Truck, label: 'Products Delivered', value: '100,000+' },
    { icon: MapPin, label: 'Counties Served', value: '47' }
  ];

  const values = [
    {
      icon: Shield,
      title: 'Quality Assurance',
      description: 'We source only authentic, high-quality products from trusted manufacturers and distributors.'
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Same-day delivery in Nairobi and next-day delivery to major towns across Kenya.'
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Our customer support team is available round the clock to assist you with any queries.'
    }
  ];

  const team = [
    {
      name: 'Sarah Wanjiku',
      role: 'CEO & Founder',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b182?w=400',
      description: 'Leading Digital Den with vision for democratizing technology access in Kenya.'
    },
    {
      name: 'James Kiprotich',
      role: 'CTO',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      description: 'Building robust technology infrastructure to serve millions of Kenyans.'
    },
    {
      name: 'Grace Njeri',
      role: 'Head of Operations',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      description: 'Ensuring seamless operations and customer satisfaction across all touchpoints.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1">
        {/* Hero Section */}
        <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
          <div className="container mx-auto px-4 text-center">
            <Badge className="mb-4">About Digital Den</Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Bringing Technology to <span className="text-primary">Every Kenyan</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Since 2014, Digital Den has been Kenya's trusted technology partner, 
              providing authentic electronics, appliances, and gadgets with 
              unmatched customer service and nationwide delivery.
            </p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="text-center">
                    <CardContent className="p-6">
                      <Icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-8">Our Story</h2>
              <div className="space-y-6 text-lg text-muted-foreground">
                <p>
                  Digital Den was born from a simple observation: Kenyans deserved better access to 
                  quality technology products at fair prices. Founded in Nairobi's bustling CBD, 
                  we started as a small electronics shop with a big dream.
                </p>
                <p>
                  Today, we've grown into Kenya's leading online technology retailer, serving 
                  customers in all 47 counties. Our journey from a single shop to a nationwide 
                  e-commerce platform reflects our commitment to innovation and customer satisfaction.
                </p>
                <p>
                  We believe technology should enhance lives, not complicate them. That's why we 
                  carefully curate our product selection, ensure competitive pricing, and provide 
                  exceptional support to help every Kenyan find the right technology solutions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <Card key={index} className="text-center">
                    <CardContent className="p-8">
                      <Icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                      <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                      <p className="text-muted-foreground">{value.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Meet Our Team</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {team.map((member, index) => (
                <Card key={index} className="text-center">
                  <CardContent className="p-8">
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden">
                      <img
                        src={member.image}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                    <p className="text-primary font-medium mb-3">{member.role}</p>
                    <p className="text-sm text-muted-foreground">{member.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-8">Our Mission</h2>
            <Card className="max-w-4xl mx-auto">
              <CardContent className="p-12">
                <p className="text-xl text-muted-foreground leading-relaxed">
                  "To democratize access to technology across Kenya by providing authentic, 
                  affordable electronics with exceptional service, empowering individuals and 
                  businesses to thrive in the digital age."
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Join Our Journey?</h2>
            <p className="text-xl mb-8 opacity-90">
              Whether you're a customer, partner, or potential team member, we'd love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="/contact" 
                className="inline-flex items-center justify-center px-6 py-3 bg-background text-foreground rounded-md font-medium hover:opacity-90 transition-opacity"
              >
                Contact Us
              </a>
              <a 
                href="/products" 
                className="inline-flex items-center justify-center px-6 py-3 border border-primary-foreground/20 rounded-md font-medium hover:bg-primary-foreground/10 transition-colors"
              >
                Shop Now
              </a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;