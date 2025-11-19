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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_actions: {
        Row: {
          action_type: string
          admin_id: string | null
          created_at: string | null
          id: string
          metadata: Json | null
        }
        Insert: {
          action_type: string
          admin_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
        }
        Update: {
          action_type?: string
          admin_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      coin_transactions: {
        Row: {
          amount: number | null
          coins_change: number
          created_at: string | null
          id: string
          metadata: Json | null
          reference_id: string | null
          tutor_id: string
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Insert: {
          amount?: number | null
          coins_change: number
          created_at?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          tutor_id: string
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Update: {
          amount?: number | null
          coins_change?: number
          created_at?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          tutor_id?: string
          type?: Database["public"]["Enums"]["transaction_type"]
        }
        Relationships: [
          {
            foreignKeyName: "coin_transactions_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "tutors"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_logs: {
        Row: {
          amount: number
          coins_purchased: number
          created_at: string | null
          id: string
          razorpay_payment_id: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          tutor_id: string
        }
        Insert: {
          amount: number
          coins_purchased: number
          created_at?: string | null
          id?: string
          razorpay_payment_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          tutor_id: string
        }
        Update: {
          amount?: number
          coins_purchased?: number
          created_at?: string | null
          id?: string
          razorpay_payment_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          tutor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_logs_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "tutors"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_unlocks: {
        Row: {
          created_at: string | null
          id: string
          requirement_id: string
          revoked: boolean | null
          revoked_by_admin_id: string | null
          tutor_id: string
          unlock_cost: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          requirement_id: string
          revoked?: boolean | null
          revoked_by_admin_id?: string | null
          tutor_id: string
          unlock_cost?: number
        }
        Update: {
          created_at?: string | null
          id?: string
          requirement_id?: string
          revoked?: boolean | null
          revoked_by_admin_id?: string | null
          tutor_id?: string
          unlock_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "phone_unlocks_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "student_requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "phone_unlocks_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "tutors"
            referencedColumns: ["id"]
          },
        ]
      }
      student_requirements: {
        Row: {
          approved: boolean | null
          class: string
          closed: boolean | null
          closed_reason: string | null
          created_at: string | null
          description: string
          email: string
          email_verified: boolean | null
          hourly_rate: number
          id: string
          name: string
          phone: string
          preferred_time: string | null
          subject: string
          unlock_count: number | null
          updated_at: string | null
        }
        Insert: {
          approved?: boolean | null
          class: string
          closed?: boolean | null
          closed_reason?: string | null
          created_at?: string | null
          description: string
          email: string
          email_verified?: boolean | null
          hourly_rate: number
          id?: string
          name: string
          phone: string
          preferred_time?: string | null
          subject: string
          unlock_count?: number | null
          updated_at?: string | null
        }
        Update: {
          approved?: boolean | null
          class?: string
          closed?: boolean | null
          closed_reason?: string | null
          created_at?: string | null
          description?: string
          email?: string
          email_verified?: boolean | null
          hourly_rate?: number
          id?: string
          name?: string
          phone?: string
          preferred_time?: string | null
          subject?: string
          unlock_count?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      tutors: {
        Row: {
          bio: string | null
          classes: string[] | null
          created_at: string | null
          email: string
          email_verified: boolean | null
          experience: string | null
          free_coin_expiry_at: string | null
          free_coins: number | null
          free_coins_available_at: string | null
          hourly_rate: number | null
          id: string
          is_approved: boolean | null
          name: string
          paid_coins: number | null
          phone: string
          phone_verified_by_admin: boolean | null
          photo_url: string | null
          subjects: string[] | null
          updated_at: string | null
        }
        Insert: {
          bio?: string | null
          classes?: string[] | null
          created_at?: string | null
          email: string
          email_verified?: boolean | null
          experience?: string | null
          free_coin_expiry_at?: string | null
          free_coins?: number | null
          free_coins_available_at?: string | null
          hourly_rate?: number | null
          id: string
          is_approved?: boolean | null
          name: string
          paid_coins?: number | null
          phone: string
          phone_verified_by_admin?: boolean | null
          photo_url?: string | null
          subjects?: string[] | null
          updated_at?: string | null
        }
        Update: {
          bio?: string | null
          classes?: string[] | null
          created_at?: string | null
          email?: string
          email_verified?: boolean | null
          experience?: string | null
          free_coin_expiry_at?: string | null
          free_coins?: number | null
          free_coins_available_at?: string | null
          hourly_rate?: number | null
          id?: string
          is_approved?: boolean | null
          name?: string
          paid_coins?: number | null
          phone?: string
          phone_verified_by_admin?: boolean | null
          photo_url?: string | null
          subjects?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_approve_tutor: {
        Args: {
          p_admin_reason?: string
          p_phone_verified: boolean
          p_set_approved: boolean
          p_tutor_id: string
        }
        Returns: boolean
      }
      admin_force_reveal: {
        Args: {
          p_cost_source?: string
          p_requirement_id: string
          p_tutor_id: string
        }
        Returns: boolean
      }
      admin_grant_coins: {
        Args: {
          p_free_coins?: number
          p_paid_coins?: number
          p_reason?: string
          p_tutor_id: string
        }
        Returns: boolean
      }
      admin_revoke_unlock: {
        Args: {
          p_refund?: boolean
          p_revoke_reason: string
          p_unlock_id: string
        }
        Returns: boolean
      }
      admin_update_requirement: {
        Args: {
          p_approved?: boolean
          p_closed?: boolean
          p_closed_reason?: string
          p_reason?: string
          p_requirement_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      unlock_contact: {
        Args: { p_requirement_id: string; p_tutor_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "tutor"
      payment_status: "pending" | "paid" | "failed" | "refunded"
      transaction_type:
        | "purchase"
        | "unlock"
        | "admin_adjust"
        | "refund"
        | "monthly_reset"
        | "unlock_paid"
        | "unlock_free"
        | "admin_grant_paid"
        | "admin_grant_free"
        | "refund_paid"
        | "refund_free"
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
    Enums: {
      app_role: ["admin", "tutor"],
      payment_status: ["pending", "paid", "failed", "refunded"],
      transaction_type: [
        "purchase",
        "unlock",
        "admin_adjust",
        "refund",
        "monthly_reset",
        "unlock_paid",
        "unlock_free",
        "admin_grant_paid",
        "admin_grant_free",
        "refund_paid",
        "refund_free",
      ],
    },
  },
} as const
