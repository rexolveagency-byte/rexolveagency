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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      availability_slots: {
        Row: {
          created_at: string
          day: string
          ends_at: string
          id: string
          starts_at: string
        }
        Insert: {
          created_at?: string
          day: string
          ends_at: string
          id?: string
          starts_at: string
        }
        Update: {
          created_at?: string
          day?: string
          ends_at?: string
          id?: string
          starts_at?: string
        }
        Relationships: []
      }
      availability_times: {
        Row: {
          created_at: string
          day: string
          id: string
          starts_at: string
        }
        Insert: {
          created_at?: string
          day: string
          id?: string
          starts_at: string
        }
        Update: {
          created_at?: string
          day?: string
          id?: string
          starts_at?: string
        }
        Relationships: []
      }
      blocked_slots: {
        Row: {
          created_at: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          starts_at: string
        }
        Update: {
          created_at?: string
          starts_at?: string
        }
        Relationships: []
      }
      booking_settings: {
        Row: {
          booking_window_days: number
          bookings_open: boolean
          close_time: string
          id: number
          open_time: string
          slot_minutes: number
          timezone: string
          updated_at: string
          working_days: number[]
        }
        ComputedFields: never
        Insert: {
          booking_window_days?: number
          bookings_open?: boolean
          close_time?: string
          id?: number
          open_time?: string
          slot_minutes?: number
          timezone?: string
          updated_at?: string
          working_days?: number[]
        }
        Update: {
          booking_window_days?: number
          bookings_open?: boolean
          close_time?: string
          id?: number
          open_time?: string
          slot_minutes?: number
          timezone?: string
          updated_at?: string
          working_days?: number[]
        }
        Relationships: []
      }
      bookings: {
        Row: {
          created_at: string
          email: string
          ends_at: string | null
          enquiry_id: string
          full_name: string
          id: string
          meeting_link: string | null
          meeting_link_sent_at: string | null
          organisation: string | null
          project_type: string
          starts_at: string
          status: string
          team_email_status: string
          timezone: string
          updated_at: string
          visitor_email_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          ends_at?: string | null
          enquiry_id: string
          full_name: string
          id?: string
          meeting_link?: string | null
          meeting_link_sent_at?: string | null
          organisation?: string | null
          project_type: string
          starts_at: string
          status?: string
          team_email_status?: string
          timezone?: string
          updated_at?: string
          visitor_email_status?: string
        }
        Update: {
          created_at?: string
          email?: string
          ends_at?: string | null
          enquiry_id?: string
          full_name?: string
          id?: string
          meeting_link?: string | null
          meeting_link_sent_at?: string | null
          organisation?: string | null
          project_type?: string
          starts_at?: string
          status?: string
          team_email_status?: string
          timezone?: string
          updated_at?: string
          visitor_email_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          message: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          message: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string
          subject?: string | null
        }
        Relationships: []
      }
      date_overrides: {
        Row: {
          close_time: string | null
          created_at: string
          day: string
          kind: string
          note: string | null
          open_time: string | null
        }
        ComputedFields: never
        Insert: {
          close_time?: string | null
          created_at?: string
          day: string
          kind: string
          note?: string | null
          open_time?: string | null
        }
        Update: {
          close_time?: string | null
          created_at?: string
          day?: string
          kind?: string
          note?: string | null
          open_time?: string | null
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          booking_token: string
          created_at: string
          email: string
          full_name: string
          id: string
          organisation: string | null
          project_type: string
        }
        ComputedFields: never
        Insert: {
          booking_token?: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          organisation?: string | null
          project_type: string
        }
        Update: {
          booking_token?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          organisation?: string | null
          project_type?: string
        }
        Relationships: []
      }
      project_enquiries: {
        Row: {
          additional_info: string | null
          challenge: string
          created_at: string
          desired_solution: string
          email: string
          full_name: string
          id: string
          organisation: string | null
          project_type: string
        }
        ComputedFields: never
        Insert: {
          additional_info?: string | null
          challenge: string
          created_at?: string
          desired_solution: string
          email: string
          full_name: string
          id?: string
          organisation?: string | null
          project_type: string
        }
        Update: {
          additional_info?: string | null
          challenge?: string
          created_at?: string
          desired_solution?: string
          email?: string
          full_name?: string
          id?: string
          organisation?: string | null
          project_type?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      available_booking_slots: {
        Args: { p_day: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      available_booking_dates: {
        Args: { p_end_day: string; p_start_day: string }
        Returns: { day: string }[]
      }
      available_booking_days: {
        Args: { p_end_day: string; p_start_day: string }
        Returns: { day: string }[]
      }
      available_booking_times: {
        Args: { p_day: string }
        Returns: { starts_at: string }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      reserve_booking: {
        Args: { p_enquiry_id: string; p_starts_at: string; p_token: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
