import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import WhatsAppButton from './WhatsAppButton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { toast } from '@/hooks/use-toast';

interface Message {
  id: string;
  message: string;
  sender_type: 'user' | 'support';
  created_at: string;
  sender_id?: string;
}

interface Conversation {
  id: string;
  status: string;
  subject?: string;
  user_name?: string;
  user_email?: string;
}

const LiveChatWidget = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Subscribe to new messages for active conversation
  useEffect(() => {
    if (!conversation?.id) return;

    const channel = supabase
      .channel(`conversation-${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages(prev => [...prev, newMessage]);
          
          // Mark message as read if chat is open
          if (isOpen && !isMinimized && newMessage.sender_type === 'support') {
            markMessageAsRead(newMessage.id);
          } else if (newMessage.sender_type === 'support') {
            setUnreadCount(prev => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversation?.id, isOpen, isMinimized]);

  const markMessageAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('id', messageId);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const startNewConversation = async () => {
    try {
      console.log('Starting new conversation...');
      const conversationData = {
        user_id: user?.id || null,
        user_name: user?.user_metadata?.full_name || 'Guest',
        user_email: user?.email || 'guest@example.com',
        subject: 'Customer Support',
        status: 'active'
      };

      console.log('Conversation data:', conversationData);

      const { data, error } = await supabase
        .from('chat_conversations')
        .insert(conversationData)
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      console.log('Conversation created:', data);
      setConversation(data);
      
      // Send welcome message immediately
      const welcomeMessage = {
        conversation_id: data.id,
        message: 'Hello! Welcome to Digital Den support. How can we help you today?',
        sender_type: 'support',
        sender_id: null,
      };

      const { data: welcomeData, error: welcomeError } = await supabase
        .from('chat_messages')
        .insert(welcomeMessage)
        .select()
        .single();

      if (!welcomeError && welcomeData) {
        setMessages([{
          ...welcomeData,
          sender_type: welcomeData.sender_type as 'user' | 'support'
        }]);
      }
      
      toast({
        title: 'Chat Started',
        description: 'Welcome to Digital Den support!',
      });
      
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast({
        title: 'Chat Failed',
        description: 'Could not start chat. Please try WhatsApp for immediate assistance.',
        variant: 'destructive'
      });
    }
  };

  const sendMessage = async (messageText: string, senderType: 'user' | 'support' = 'user') => {
    if (!messageText.trim() || !conversation) {
      console.log('Cannot send message: missing text or conversation');
      return;
    }

    try {
      console.log('Sending message:', { messageText, senderType, conversationId: conversation.id });
      
      const messageData = {
        conversation_id: conversation.id,
        message: messageText.trim(),
        sender_type: senderType,
        sender_id: user?.id || null,
      };

      console.log('Message data to insert:', messageData);

      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('Message insert error:', error);
        throw error;
      }

      console.log('Message sent successfully:', data);

      if (senderType === 'user') {
        setNewMessage('');
        
        // Add user message to local state immediately for better UX
        if (data) {
          setMessages(prev => [...prev, {
            ...data,
            sender_type: data.sender_type as 'user' | 'support'
          }]);
        }
        
        // Simulate support response
        setTimeout(() => {
          sendSupportResponse(messageText);
        }, 1000 + Math.random() * 2000);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Message Failed',
        description: 'Failed to send message. Please try WhatsApp for faster assistance.',
        variant: 'destructive'
      });
    }
  };

  const sendSupportResponse = async (userMessage: string) => {
    setIsTyping(true);
    
    // Simple auto-responses
    const responses = [
      "Thank you for contacting Digital Den! I'm here to help you.",
      "I understand your concern. Let me assist you with that.",
      "That's a great question! Let me provide you with the information you need.",
      "I'd be happy to help you with your inquiry.",
      "Thanks for reaching out! Our team will get back to you shortly."
    ];
    
    setTimeout(async () => {
      setIsTyping(false);
      const response = responses[Math.floor(Math.random() * responses.length)];
      
      // Send support message directly to database
      const supportMessage = {
        conversation_id: conversation!.id,
        message: response,
        sender_type: 'support' as const,
        sender_id: null,
        is_read: false
      };

      const { data, error } = await supabase
        .from('chat_messages')
        .insert(supportMessage)
        .select()
        .single();

      if (!error && data) {
        setMessages(prev => [...prev, {
          ...data,
          sender_type: data.sender_type as 'user' | 'support'
        }]);
      }
    }, 1500);
  };

  const loadConversationMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data?.map(msg => ({
        ...msg,
        sender_type: msg.sender_type as 'user' | 'support'
      })) || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleOpen = async () => {
    setIsOpen(true);
    setIsMinimized(false);
    setUnreadCount(0);

    if (!conversation) {
      await startNewConversation();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(newMessage);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleOpen}
          className="relative rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300 bg-primary hover:bg-primary/90"
        >
          <MessageCircle className="w-6 h-6" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 flex items-center justify-center bg-destructive text-destructive-foreground">
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card className={`w-80 h-96 shadow-2xl transition-all duration-300 ${isMinimized ? 'h-14' : ''}`}>
        <CardHeader className="p-4 border-b bg-primary text-primary-foreground rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              {t('chat.title')}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-primary-foreground hover:bg-primary-foreground/20"
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground hover:bg-primary-foreground/20"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-0 flex flex-col h-80">
            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-muted/20">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender_type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg text-sm ${
                      message.sender_type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background border shadow-sm'
                    }`}
                  >
                    <div>{message.message}</div>
                    <div className={`text-xs mt-1 opacity-70 ${
                      message.sender_type === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {formatTime(message.created_at)}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-background border shadow-sm p-3 rounded-lg text-sm">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t space-y-3">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={t('chat.placeholder')}
                  className="flex-1"
                />
                <Button type="submit" size="sm" disabled={!newMessage.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
              
              {/* WhatsApp Alternative */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-2">
                  Need faster assistance?
                </p>
                <WhatsAppButton 
                  className="w-full text-sm py-2 h-8"
                  phoneNumber="254725333337"
                  message="Hello! I need assistance from Digital Den support team. I'm visiting your website and need help with your products and services."
                />
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default LiveChatWidget;