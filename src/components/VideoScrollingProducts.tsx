import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, VolumeX, ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { allDigitalDenProducts } from '@/data/digitalDenProducts';
import PricingDisplay from './Products/PricingDisplay';

interface VideoProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  videoUrl: string;
  posterImage: string;
  description: string;
  category: string;
  brand: string;
  rating: number;
  reviews: number;
  inStock: boolean;
}

const VideoScrollingProducts = () => {
  const { addItem } = useCart();
  const [currentVideo, setCurrentVideo] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Sample video products (in real app, these would be actual product videos)
  const videoProducts: VideoProduct[] = [
    {
      id: 'v001',
      name: 'Samsung Galaxy S24 Ultra - Camera Demo',
      price: 145000,
      originalPrice: 160000,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      posterImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
      description: 'Experience the revolutionary camera system',
      category: 'Electronics',
      brand: 'Samsung',
      rating: 4.8,
      reviews: 156,
      inStock: true,
    },
    {
      id: 'v002',
      name: 'LG Washing Machine - Smart Features',
      price: 45000,
      originalPrice: 52000,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      posterImage: 'https://images.unsplash.com/photo-1558618666-4c19c3cd2465?w=800',
      description: 'Smart laundry solution for modern homes',
      category: 'Home Appliances',
      brand: 'LG',
      rating: 4.6,
      reviews: 89,
      inStock: true,
    },
    {
      id: 'v003',
      name: 'Fresh Produce Daily - Farm to Table',
      price: 80,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      posterImage: 'https://images.unsplash.com/photo-1546470427-e2b89e6b2b78?w=800',
      description: 'Fresh vegetables delivered daily',
      category: 'Fresh Produce',
      brand: 'Farm Fresh',
      rating: 4.5,
      reviews: 234,
      inStock: true,
    },
    {
      id: 'v004',
      name: 'Brookside Dairy Products',
      price: 65,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      posterImage: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800',
      description: 'Premium dairy products for your family',
      category: 'Dairy & Eggs',
      brand: 'Brookside',
      rating: 4.8,
      reviews: 445,
      inStock: true,
    },
  ];

  const handleAddToCart = (product: VideoProduct) => {
    const cartProduct = {
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.posterImage,
      category: product.category,
      brand: product.brand,
      rating: product.rating,
      reviews: product.reviews,
      inStock: product.inStock,
      description: product.description,
      features: [],
      stockLevel: 10,
      images: [product.posterImage],
    };
    
    addItem(cartProduct);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const nextVideo = () => {
    setCurrentVideo((prev) => (prev + 1) % videoProducts.length);
    setIsPlaying(false);
  };

  const prevVideo = () => {
    setCurrentVideo((prev) => (prev - 1 + videoProducts.length) % videoProducts.length);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      setIsPlaying(false);
    }
  }, [currentVideo]);

  const currentProduct = videoProducts[currentVideo];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-red-500 text-white px-6 py-2 text-lg">
            🎥 VIDEO SHOWCASE
          </Badge>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            See Products in Action
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Watch our product demonstrations and see why customers love shopping with us
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Video Player */}
            <div className="relative">
              <Card className="overflow-hidden">
                <div className="relative aspect-video bg-black">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    poster={currentProduct.posterImage}
                    muted={isMuted}
                    loop
                  >
                    <source src={currentProduct.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  
                  {/* Video Controls Overlay */}
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center group">
                    <div className="flex items-center space-x-4">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="w-12 h-12 bg-white/90 hover:bg-white"
                        onClick={prevVideo}
                      >
                        ⏮
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="w-16 h-16 bg-white/90 hover:bg-white"
                        onClick={togglePlay}
                      >
                        {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="w-12 h-12 bg-white/90 hover:bg-white"
                        onClick={nextVideo}
                      >
                        ⏭
                      </Button>
                    </div>
                  </div>

                  {/* Bottom Controls */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="bg-white/90"
                      onClick={toggleMute}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                    
                    <div className="text-white text-sm bg-black/50 px-2 py-1 rounded">
                      {currentVideo + 1} / {videoProducts.length}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Video Thumbnails */}
              <div className="flex space-x-2 mt-4 overflow-x-auto">
                {videoProducts.map((product, index) => (
                  <button
                    key={product.id}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentVideo ? 'border-green-500' : 'border-gray-300'
                    }`}
                    onClick={() => setCurrentVideo(index)}
                  >
                    <img
                      src={product.posterImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Information */}
            <div className="space-y-6">
              <div>
                <Badge variant="secondary" className="mb-2">
                  {currentProduct.category}
                </Badge>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">
                  {currentProduct.name}
                </h3>
                <p className="text-gray-600 text-lg">
                  {currentProduct.description}
                </p>
              </div>

              {/* Pricing */}
              <PricingDisplay
                price={currentProduct.price}
                originalPrice={currentProduct.originalPrice}
                size="lg"
              />

              {/* Rating */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-lg ${
                        i < Math.floor(currentProduct.rating) ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      ⭐
                    </span>
                  ))}
                </div>
                <span className="font-medium">{currentProduct.rating}</span>
                <span className="text-gray-500">({currentProduct.reviews} reviews)</span>
              </div>

              {/* Brand */}
              <div className="text-sm text-gray-600">
                Brand: <span className="font-medium">{currentProduct.brand}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3"
                  onClick={() => handleAddToCart(currentProduct)}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                  <Heart className="w-5 h-5 mr-2" />
                  Add to Wishlist
                </Button>
              </div>

              {/* Stock Status */}
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-blue-600 font-medium">In Stock - Ready to Ship</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VideoScrollingProducts;