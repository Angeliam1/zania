export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      abandoned_carts: {
        Row: {
          cart_total: number
          created_at: string
          email: string | null
          id: string
          items: Json
          last_updated: string
          recovery_email_sent: boolean | null
          user_id: string
        }
        Insert: {
          cart_total?: number
          created_at?: string
          email?: string | null
          id?: string
          items?: Json
          last_updated?: string
          recovery_email_sent?: boolean | null
          user_id: string
        }
        Update: {
          cart_total?: number
          created_at?: string
          email?: string | null
          id?: string
          items?: Json
          last_updated?: string
          recovery_email_sent?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          staff_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          image_url: string
          is_active: boolean | null
          link_url: string | null
          subtitle: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      bnpl_orders: {
        Row: {
          created_at: string
          id: string
          installment_amount: number
          installments_paid: number | null
          next_due_date: string | null
          order_id: string | null
          plan_id: string | null
          status: string
          total_amount: number
          total_installments: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          installment_amount: number
          installments_paid?: number | null
          next_due_date?: string | null
          order_id?: string | null
          plan_id?: string | null
          status?: string
          total_amount: number
          total_installments: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          installment_amount?: number
          installments_paid?: number | null
          next_due_date?: string | null
          order_id?: string | null
          plan_id?: string | null
          status?: string
          total_amount?: number
          total_installments?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bnpl_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bnpl_orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "bnpl_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      bnpl_plans: {
        Row: {
          created_at: string
          id: string
          installments: number
          interest_rate: number
          is_active: boolean | null
          max_order_amount: number
          min_order_amount: number
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          installments?: number
          interest_rate?: number
          is_active?: boolean | null
          max_order_amount?: number
          min_order_amount?: number
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          installments?: number
          interest_rate?: number
          is_active?: boolean | null
          max_order_amount?: number
          min_order_amount?: number
          name?: string
        }
        Relationships: []
      }
      businesses: {
        Row: {
          business_address: string | null
          business_email: string | null
          business_name: string
          business_phone: string | null
          created_at: string
          id: string
          owner_id: string | null
          subscription_expires_at: string | null
          subscription_status: string
          subscription_tier: string
          tax_id: string | null
          updated_at: string
        }
        Insert: {
          business_address?: string | null
          business_email?: string | null
          business_name: string
          business_phone?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          subscription_expires_at?: string | null
          subscription_status?: string
          subscription_tier?: string
          tax_id?: string | null
          updated_at?: string
        }
        Update: {
          business_address?: string | null
          business_email?: string | null
          business_name?: string
          business_phone?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          subscription_expires_at?: string | null
          subscription_status?: string
          subscription_tier?: string
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          business_id: string | null
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          image_url: string | null
          name: string
          parent_id: string | null
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          business_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          name: string
          parent_id?: string | null
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          name?: string
          parent_id?: string | null
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          created_at: string | null
          guest_email: string | null
          guest_name: string | null
          id: string
          last_message_at: string | null
          status: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          last_message_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          last_message_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          conversation_id: string
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          sender_id: string | null
          sender_type: string
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          sender_id?: string | null
          sender_type?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          sender_id?: string | null
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          current_uses: number | null
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_order_amount: number | null
          starts_at: string | null
        }
        Insert: {
          code: string
          created_at?: string
          current_uses?: number | null
          description?: string | null
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          current_uses?: number | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
        }
        Relationships: []
      }
      customer_transactions: {
        Row: {
          amount: number
          balance_after: number | null
          created_at: string
          customer_id: string | null
          description: string | null
          id: string
          order_id: string | null
          reference_id: string | null
          transaction_type: string | null
          type: string
          user_id: string | null
        }
        Insert: {
          amount?: number
          balance_after?: number | null
          created_at?: string
          customer_id?: string | null
          description?: string | null
          id?: string
          order_id?: string | null
          reference_id?: string | null
          transaction_type?: string | null
          type?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          balance_after?: number | null
          created_at?: string
          customer_id?: string | null
          description?: string | null
          id?: string
          order_id?: string | null
          reference_id?: string | null
          transaction_type?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          company_name: string
          contact_person: string | null
          created_at: string
          credit_limit: number | null
          customer_status: string | null
          email: string | null
          id: string
          phone: string | null
          tax_id: string | null
          tier: string | null
          total_orders: number | null
          total_spent: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          company_name: string
          contact_person?: string | null
          created_at?: string
          credit_limit?: number | null
          customer_status?: string | null
          email?: string | null
          id?: string
          phone?: string | null
          tax_id?: string | null
          tier?: string | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          company_name?: string
          contact_person?: string | null
          created_at?: string
          credit_limit?: number | null
          customer_status?: string | null
          email?: string | null
          id?: string
          phone?: string | null
          tax_id?: string | null
          tier?: string | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      delivery_confirmations: {
        Row: {
          confirmation_code: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          notes: string | null
          order_id: string | null
          photo_url: string | null
          signature_url: string | null
        }
        Insert: {
          confirmation_code?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          order_id?: string | null
          photo_url?: string | null
          signature_url?: string | null
        }
        Update: {
          confirmation_code?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          order_id?: string | null
          photo_url?: string | null
          signature_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_confirmations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      flash_sales: {
        Row: {
          created_at: string | null
          end_time: string | null
          ends_at: string
          id: string
          is_active: boolean | null
          original_price: number
          product_id: string | null
          sale_price: number
          starts_at: string
          title: string | null
        }
        Insert: {
          created_at?: string | null
          end_time?: string | null
          ends_at: string
          id?: string
          is_active?: boolean | null
          original_price: number
          product_id?: string | null
          sale_price: number
          starts_at: string
          title?: string | null
        }
        Update: {
          created_at?: string | null
          end_time?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean | null
          original_price?: number
          product_id?: string | null
          sale_price?: number
          starts_at?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flash_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flash_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      icon_grid_items: {
        Row: {
          bg_color: string | null
          created_at: string | null
          display_order: number | null
          icon_color: string | null
          icon_name: string | null
          icon_url: string | null
          id: string
          is_active: boolean | null
          label: string | null
          link_url: string | null
          title: string
        }
        Insert: {
          bg_color?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_color?: string | null
          icon_name?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          label?: string | null
          link_url?: string | null
          title: string
        }
        Update: {
          bg_color?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_color?: string | null
          icon_name?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          label?: string | null
          link_url?: string | null
          title?: string
        }
        Relationships: []
      }
      membership_tiers: {
        Row: {
          benefits: string[] | null
          color: string | null
          created_at: string
          discount_percent: number | null
          icon: string | null
          id: string
          min_points: number | null
          name: string
        }
        Insert: {
          benefits?: string[] | null
          color?: string | null
          created_at?: string
          discount_percent?: number | null
          icon?: string | null
          id?: string
          min_points?: number | null
          name: string
        }
        Update: {
          benefits?: string[] | null
          color?: string | null
          created_at?: string
          discount_percent?: number | null
          icon?: string | null
          id?: string
          min_points?: number | null
          name?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean | null
          link: string | null
          message: string
          metadata: Json | null
          title: string
          type: string | null
          user_id: string | null
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          link?: string | null
          message: string
          metadata?: Json | null
          title: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          link?: string | null
          message?: string
          metadata?: Json | null
          title?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      order_notes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_internal: boolean | null
          note: string
          order_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_internal?: boolean | null
          note: string
          order_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_internal?: boolean | null
          note?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_notes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_timeline: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          note: string | null
          order_id: string
          status: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          note?: string | null
          order_id: string
          status: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          note?: string | null
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_timeline_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          delivery_fee: number | null
          id: string
          items: Json
          order_number: string
          payment_method: string | null
          shipping_info: Json | null
          status: string
          subtotal: number
          total_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          delivery_fee?: number | null
          id?: string
          items: Json
          order_number: string
          payment_method?: string | null
          shipping_info?: Json | null
          status?: string
          subtotal?: number
          total_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_fee?: number | null
          id?: string
          items?: Json
          order_number?: string
          payment_method?: string | null
          shipping_info?: Json | null
          status?: string
          subtotal?: number
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_logs: {
        Row: {
          amount: number
          created_at: string
          id: string
          metadata: Json | null
          mpesa_receipt: string | null
          order_id: string | null
          payment_method: string
          status: string
          transaction_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          metadata?: Json | null
          mpesa_receipt?: string | null
          order_id?: string | null
          payment_method: string
          status?: string
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          mpesa_receipt?: string | null
          order_id?: string | null
          payment_method?: string
          status?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_answers: {
        Row: {
          answer: string
          created_at: string
          helpful_count: number | null
          id: string
          is_seller_answer: boolean | null
          question_id: string
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          answer: string
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_seller_answer?: boolean | null
          question_id: string
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          answer?: string
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_seller_answer?: boolean | null
          question_id?: string
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "product_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_text: string | null
          business_id: string | null
          created_at: string
          display_order: number | null
          id: string
          image_path: string | null
          image_url: string
          is_primary: boolean | null
          product_id: string
          storage_path: string | null
        }
        Insert: {
          alt_text?: string | null
          business_id?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          image_path?: string | null
          image_url: string
          is_primary?: boolean | null
          product_id: string
          storage_path?: string | null
        }
        Update: {
          alt_text?: string | null
          business_id?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          image_path?: string | null
          image_url?: string
          is_primary?: boolean | null
          product_id?: string
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_questions: {
        Row: {
          created_at: string
          id: string
          product_id: string
          question: string
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          question: string
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          question?: string
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_questions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_questions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: Json | null
          cost: number | null
          created_at: string
          id: string
          is_active: boolean | null
          is_default: boolean | null
          name: string
          price: number | null
          price_adjustment: number | null
          product_id: string
          sku: string | null
          stock_quantity: number | null
          updated_at: string | null
          value: string
        }
        Insert: {
          attributes?: Json | null
          cost?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name: string
          price?: number | null
          price_adjustment?: number | null
          product_id: string
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string | null
          value: string
        }
        Update: {
          attributes?: Json | null
          cost?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name?: string
          price?: number | null
          price_adjustment?: number | null
          product_id?: string
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string | null
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          badge: string | null
          brand: string | null
          business_id: string | null
          category: string | null
          category_id: string | null
          cost: number | null
          created_at: string
          description: string | null
          dimensions: string | null
          featured: boolean | null
          id: string
          image: string | null
          image_url: string | null
          in_stock: boolean | null
          is_active: boolean | null
          is_flash_sale: boolean | null
          min_stock_level: number | null
          name: string
          original_price: number | null
          price: number
          rating: number | null
          reviews_count: number | null
          sku: string | null
          specs: Json | null
          stock_quantity: number | null
          tags: string[] | null
          updated_at: string
          vendor_id: string | null
          warranty: string | null
          weight: number | null
        }
        Insert: {
          badge?: string | null
          brand?: string | null
          business_id?: string | null
          category?: string | null
          category_id?: string | null
          cost?: number | null
          created_at?: string
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          image_url?: string | null
          in_stock?: boolean | null
          is_active?: boolean | null
          is_flash_sale?: boolean | null
          min_stock_level?: number | null
          name: string
          original_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          sku?: string | null
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          updated_at?: string
          vendor_id?: string | null
          warranty?: string | null
          weight?: number | null
        }
        Update: {
          badge?: string | null
          brand?: string | null
          business_id?: string | null
          category?: string | null
          category_id?: string | null
          cost?: number | null
          created_at?: string
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          image_url?: string | null
          in_stock?: boolean | null
          is_active?: boolean | null
          is_flash_sale?: boolean | null
          min_stock_level?: number | null
          name?: string
          original_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          sku?: string | null
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          updated_at?: string
          vendor_id?: string | null
          warranty?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          balance: number | null
          city: string | null
          county: string | null
          created_at: string
          first_name: string | null
          id: string
          landmarks: string | null
          last_name: string | null
          loyalty_points: number | null
          phone: string | null
          referral_code: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          balance?: number | null
          city?: string | null
          county?: string | null
          created_at?: string
          first_name?: string | null
          id: string
          landmarks?: string | null
          last_name?: string | null
          loyalty_points?: number | null
          phone?: string | null
          referral_code?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          balance?: number | null
          city?: string | null
          county?: string | null
          created_at?: string
          first_name?: string | null
          id?: string
          landmarks?: string | null
          last_name?: string | null
          loyalty_points?: number | null
          phone?: string | null
          referral_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      receipts: {
        Row: {
          created_at: string
          id: string
          order_id: string
          pdf_url: string | null
          receipt_data: Json
          receipt_number: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          pdf_url?: string | null
          receipt_data?: Json
          receipt_number: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          pdf_url?: string | null
          receipt_data?: Json
          receipt_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "receipts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      review_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          review_id: string
          storage_path: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          review_id: string
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          review_id?: string
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "review_images_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          helpful_count: number | null
          id: string
          is_approved: boolean | null
          is_verified: boolean | null
          product_id: string
          rating: number
          title: string | null
          updated_at: string
          user_id: string | null
          user_name: string | null
          verified_purchase: boolean | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          product_id: string
          rating: number
          title?: string | null
          updated_at?: string
          user_id?: string | null
          user_name?: string | null
          verified_purchase?: boolean | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          product_id?: string
          rating?: number
          title?: string | null
          updated_at?: string
          user_id?: string | null
          user_name?: string | null
          verified_purchase?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          role_name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          role_name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          role_name?: string
        }
        Relationships: []
      }
      saved_addresses: {
        Row: {
          address: string
          city: string | null
          county: string | null
          created_at: string
          full_name: string | null
          id: string
          is_default: boolean | null
          label: string | null
          landmarks: string | null
          name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address: string
          city?: string | null
          county?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_default?: boolean | null
          label?: string | null
          landmarks?: string | null
          name: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          city?: string | null
          county?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_default?: boolean | null
          label?: string | null
          landmarks?: string | null
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_fix_tickets: {
        Row: {
          assigned_to: string | null
          created_at: string
          description: string | null
          finding_id: string
          id: string
          resolution_notes: string | null
          scan_report_id: string | null
          severity: string | null
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          finding_id: string
          id?: string
          resolution_notes?: string | null
          scan_report_id?: string | null
          severity?: string | null
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          finding_id?: string
          id?: string
          resolution_notes?: string | null
          scan_report_id?: string | null
          severity?: string | null
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "security_fix_tickets_scan_report_id_fkey"
            columns: ["scan_report_id"]
            isOneToOne: false
            referencedRelation: "security_scan_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      security_scan_reports: {
        Row: {
          completed_at: string | null
          created_at: string
          findings: Json | null
          id: string
          scan_type: string
          started_at: string | null
          status: string
          summary: Json | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          findings?: Json | null
          id?: string
          scan_type?: string
          started_at?: string | null
          status?: string
          summary?: Json | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          findings?: Json | null
          id?: string
          scan_type?: string
          started_at?: string | null
          status?: string
          summary?: Json | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          created_at: string
          email: string
          first_name: string | null
          id: string
          is_active: boolean | null
          last_login: string | null
          last_name: string | null
          name: string
          permissions: Json | null
          phone: string | null
          role: string
          status: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          last_name?: string | null
          name: string
          permissions?: Json | null
          phone?: string | null
          role?: string
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          last_name?: string | null
          name?: string
          permissions?: Json | null
          phone?: string | null
          role?: string
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          created_at: string
          id: string
          role_id: string
          staff_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role_id: string
          staff_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role_id?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_roles_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_notifications: {
        Row: {
          created_at: string
          email: string | null
          id: string
          notified: boolean | null
          product_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          notified?: boolean | null
          product_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          notified?: boolean | null
          product_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          currency: string | null
          email_notifications: boolean | null
          id: string
          language: string | null
          marketing_emails: boolean | null
          sms_notifications: boolean | null
          theme: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          email_notifications?: boolean | null
          id?: string
          language?: string | null
          marketing_emails?: boolean | null
          sms_notifications?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          email_notifications?: boolean | null
          id?: string
          language?: string | null
          marketing_emails?: boolean | null
          sms_notifications?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          role_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_payouts: {
        Row: {
          amount: number
          created_at: string
          id: string
          payment_method: string | null
          payment_reference: string | null
          period_end: string | null
          period_start: string | null
          status: string
          vendor_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          payment_method?: string | null
          payment_reference?: string | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          vendor_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          payment_method?: string | null
          payment_reference?: string | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_payouts_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          address: string | null
          agreed_at: string | null
          agreed_to_terms: boolean | null
          approved_at: string | null
          approved_by: string | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          banner_url: string | null
          business_registration: string | null
          commission_rate: number | null
          created_at: string
          email: string | null
          id: string
          is_verified: boolean | null
          kra_pin: string | null
          logo_url: string | null
          mpesa_number: string | null
          payout_method: string | null
          phone: string | null
          rejection_reason: string | null
          status: string
          store_description: string | null
          store_name: string
          total_products: number | null
          total_sales: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          agreed_at?: string | null
          agreed_to_terms?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          banner_url?: string | null
          business_registration?: string | null
          commission_rate?: number | null
          created_at?: string
          email?: string | null
          id?: string
          is_verified?: boolean | null
          kra_pin?: string | null
          logo_url?: string | null
          mpesa_number?: string | null
          payout_method?: string | null
          phone?: string | null
          rejection_reason?: string | null
          status?: string
          store_description?: string | null
          store_name: string
          total_products?: number | null
          total_sales?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          agreed_at?: string | null
          agreed_to_terms?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          banner_url?: string | null
          business_registration?: string | null
          commission_rate?: number | null
          created_at?: string
          email?: string | null
          id?: string
          is_verified?: boolean | null
          kra_pin?: string | null
          logo_url?: string | null
          mpesa_number?: string | null
          payout_method?: string | null
          phone?: string | null
          rejection_reason?: string | null
          status?: string
          store_description?: string | null
          store_name?: string
          total_products?: number | null
          total_sales?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wishlist: {
        Row: {
          created_at: string
          id: string
          notify_back_in_stock: boolean | null
          notify_price_drop: boolean | null
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notify_back_in_stock?: boolean | null
          notify_price_drop?: boolean | null
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notify_back_in_stock?: boolean | null
          notify_price_drop?: boolean | null
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlist_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          new_price: number | null
          notification_type: string
          original_price: number | null
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          new_price?: number | null
          notification_type?: string
          original_price?: number | null
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          new_price?: number | null
          notification_type?: string
          original_price?: number | null
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      customer_analytics: {
        Row: {
          address: string | null
          company_name: string | null
          contact_person: string | null
          created_at: string | null
          credit_limit: number | null
          customer_status: string | null
          email: string | null
          id: string | null
          phone: string | null
          tax_id: string | null
          tier: string | null
          total_orders: number | null
          total_spent: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          address?: string | null
          company_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          credit_limit?: number | null
          customer_status?: string | null
          email?: string | null
          id?: string | null
          phone?: string | null
          tax_id?: string | null
          tier?: string | null
          total_orders?: never
          total_spent?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string | null
          company_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          credit_limit?: number | null
          customer_status?: string | null
          email?: string | null
          id?: string | null
          phone?: string | null
          tax_id?: string | null
          tier?: string | null
          total_orders?: never
          total_spent?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      icon_grid: {
        Row: {
          bg_color: string | null
          created_at: string | null
          display_order: number | null
          icon_color: string | null
          icon_name: string | null
          icon_url: string | null
          id: string | null
          is_active: boolean | null
          label: string | null
          link_url: string | null
          title: string | null
        }
        Insert: {
          bg_color?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_color?: string | null
          icon_name?: string | null
          icon_url?: string | null
          id?: string | null
          is_active?: boolean | null
          label?: string | null
          link_url?: string | null
          title?: string | null
        }
        Update: {
          bg_color?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_color?: string | null
          icon_name?: string | null
          icon_url?: string | null
          id?: string | null
          is_active?: boolean | null
          label?: string | null
          link_url?: string | null
          title?: string | null
        }
        Relationships: []
      }
      public_products: {
        Row: {
          badge: string | null
          brand: string | null
          business_id: string | null
          category: string | null
          category_id: string | null
          created_at: string | null
          description: string | null
          dimensions: string | null
          featured: boolean | null
          id: string | null
          image: string | null
          image_url: string | null
          images: Json | null
          in_stock: boolean | null
          is_active: boolean | null
          is_flash_sale: boolean | null
          min_stock_level: number | null
          name: string | null
          original_price: number | null
          price: number | null
          rating: number | null
          reviews_count: number | null
          sku: string | null
          specs: Json | null
          stock_quantity: number | null
          tags: string[] | null
          updated_at: string | null
          warranty: string | null
          weight: number | null
        }
        Insert: {
          badge?: string | null
          brand?: string | null
          business_id?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          id?: string | null
          image?: string | null
          image_url?: string | null
          images?: never
          in_stock?: boolean | null
          is_active?: boolean | null
          is_flash_sale?: boolean | null
          min_stock_level?: number | null
          name?: string | null
          original_price?: number | null
          price?: number | null
          rating?: number | null
          reviews_count?: number | null
          sku?: string | null
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          updated_at?: string | null
          warranty?: string | null
          weight?: number | null
        }
        Update: {
          badge?: string | null
          brand?: string | null
          business_id?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          id?: string | null
          image?: string | null
          image_url?: string | null
          images?: never
          in_stock?: boolean | null
          is_active?: boolean | null
          is_flash_sale?: boolean | null
          min_stock_level?: number | null
          name?: string | null
          original_price?: number | null
          price?: number | null
          rating?: number | null
          reviews_count?: number | null
          sku?: string | null
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          updated_at?: string | null
          warranty?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_logs: {
        Row: {
          action: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string | null
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          staff_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string | null
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string | null
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_update_user_role: {
        Args: { p_action?: string; p_role_name: string; p_user_id: string }
        Returns: undefined
      }
      award_loyalty_points: {
        Args: { p_points: number; p_user_id: string }
        Returns: undefined
      }
      check_rate_limit: {
        Args: {
          p_action: string
          p_max_attempts?: number
          p_user_id: string
          p_window_minutes?: number
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      log_audit_event: {
        Args: {
          p_action: string
          p_entity_id?: string
          p_entity_type: string
          p_new_values?: Json
          p_old_values?: Json
        }
        Returns: string
      }
      notify_order_placed: {
        Args: {
          p_items: Json
          p_order_id: string
          p_order_number: string
          p_user_id: string
        }
        Returns: undefined
      }
      validate_coupon: {
        Args: { p_code: string; p_order_amount?: number }
        Returns: {
          discount_type: string
          discount_value: number
          message: string
          valid: boolean
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
