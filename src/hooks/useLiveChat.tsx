import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_type: 'user' | 'admin' | 'support';
  sender_id?: string;
  message: string;
  created_at: string;
  is_read: boolean;
}

export interface ChatConversation {
  id: string;
  user_id?: string;
  user_email?: string;
  user_name?: string;
  status: string;
  subject?: string;
  created_at: string;
  updated_at: string;
  last_message_at: string;
}

export const useLiveChat = () => {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Create a new conversation
  const createConversation = useCallback(async (userEmail?: string, userName?: string, subject?: string) => {
    try {
      console.log('Creating conversation with:', { userEmail, userName, subject });
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Current user:', user);
      
      // Allow anonymous conversations
      const conversationData = {
        user_id: user?.id || null,
        user_email: userEmail || user?.email || 'anonymous@guest.com',
        user_name: userName || 'Guest User',
        subject: subject || 'Live Chat Support',
        status: 'active'
      };

      console.log('Conversation data:', conversationData);
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .insert(conversationData)
        .select()
        .single();

      console.log('Conversation insert result:', { data, error });
      
      if (error) throw error;
      
      toast({
        title: "Chat Started",
        description: "Welcome to live chat support!",
      });
      
      return data;
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Error",
        description: "Failed to start conversation",
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  // Send a message
  const sendMessage = useCallback(async (conversationId: string, message: string, senderType: 'user' | 'admin' | 'support' = 'user') => {
    try {
      console.log('Sending message:', { conversationId, message, senderType });
      const { data: { user } } = await supabase.auth.getUser();
      
      const messageData = {
        conversation_id: conversationId,
        sender_type: senderType,
        sender_id: user?.id || null,
        message: message,
        is_read: false
      };

      console.log('Message data:', messageData);
      
      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      console.log('Message insert result:', { data, error });
      
      if (error) throw error;
      
      // Add message to state immediately for better UX
      if (data) {
        setMessages(prev => [...prev, data as ChatMessage]);
      }
      
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  // Load messages for a conversation
  const loadMessages = useCallback(async (conversationId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages((data || []) as ChatMessage[]);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Load conversations (for admin view)
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Loading conversations for admin...');
      
      // Force authentication check
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) {
        console.error('Auth error:', authError);
        throw authError;
      }
      console.log('Authenticated user:', user?.email);
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .order('last_message_at', { ascending: false });

      console.log('Conversations query result:', { data, error, count: data?.length });
      
      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      setConversations(data || []);
      console.log('Successfully set conversations state:', data?.length || 0, 'conversations');
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast({
        title: "Error",
        description: `Failed to load conversations: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Mark messages as read
  const markAsRead = useCallback(async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('is_read', false);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }, []);

  // Set up real-time subscriptions
  useEffect(() => {
    const messageChannel = supabase
      .channel('chat_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          if (currentConversation && newMessage.conversation_id === currentConversation.id) {
            setMessages(prev => [...prev, newMessage]);
          }
        }
      )
      .subscribe();

    const conversationChannel = supabase
      .channel('chat_conversations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_conversations'
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newConversation = payload.new as ChatConversation;
            setConversations(prev => [newConversation, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            const updatedConversation = payload.new as ChatConversation;
            setConversations(prev => 
              prev.map(conv => 
                conv.id === updatedConversation.id ? updatedConversation : conv
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(conversationChannel);
    };
  }, [currentConversation?.id]);

  return {
    conversations,
    currentConversation,
    messages,
    loading,
    createConversation,
    sendMessage,
    loadMessages,
    loadConversations,
    markAsRead,
    setCurrentConversation
  };
};