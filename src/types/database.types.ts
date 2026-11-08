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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      calorie_targets: {
        Row: {
          daily_kcal: number
          effective_from: string
          id: string
          protein_g: number
          source: Database["public"]["Enums"]["calorie_target_source"]
          user_id: string
        }
        Insert: {
          daily_kcal: number
          effective_from: string
          id?: string
          protein_g: number
          source?: Database["public"]["Enums"]["calorie_target_source"]
          user_id: string
        }
        Update: {
          daily_kcal?: number
          effective_from?: string
          id?: string
          protein_g?: number
          source?: Database["public"]["Enums"]["calorie_target_source"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calorie_targets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_exercises: {
        Row: {
          category: Database["public"]["Enums"]["exercise_category"]
          created_at: string
          description: string | null
          equipment: string[]
          id: string
          loaded_areas: Database["public"]["Enums"]["body_area"][]
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          name: string
          shared_from_user_id: string | null
          user_id: string
        }
        Insert: {
          category: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          description?: string | null
          equipment?: string[]
          id?: string
          loaded_areas?: Database["public"]["Enums"]["body_area"][]
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          name: string
          shared_from_user_id?: string | null
          user_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          description?: string | null
          equipment?: string[]
          id?: string
          loaded_areas?: Database["public"]["Enums"]["body_area"][]
          movement_pattern?: Database["public"]["Enums"]["movement_pattern"]
          name?: string
          shared_from_user_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_exercises_shared_from_user_id_fkey"
            columns: ["shared_from_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custom_exercises_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_activity: {
        Row: {
          active_kcal: number
          day: string
          id: string
          source: Database["public"]["Enums"]["data_source"]
          user_id: string
        }
        Insert: {
          active_kcal: number
          day: string
          id?: string
          source?: Database["public"]["Enums"]["data_source"]
          user_id: string
        }
        Update: {
          active_kcal?: number
          day?: string
          id?: string
          source?: Database["public"]["Enums"]["data_source"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      // NOTE: bridge-patched by hand on 2026-10-27. The DB migration adding
      // this table had not run yet when the types were regenerated; a clean
      // regen after the migration lands will overwrite with the same shape.
      daily_intentions: {
        Row: {
          completed: boolean | null
          created_at: string
          id: string
          intention_date: string
          intention_text: string
          reminder_time: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: string
          intention_date?: string
          intention_text: string
          reminder_time?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: string
          intention_date?: string
          intention_text?: string
          reminder_time?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_intentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          category: Database["public"]["Enums"]["exercise_category"]
          created_at: string
          cues: string[]
          description: string | null
          difficulty: Database["public"]["Enums"]["exercise_difficulty"]
          equipment: string[]
          id: string
          image_paths: string[]
          loaded_areas: Database["public"]["Enums"]["body_area"][]
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          name: string
        }
        Insert: {
          category: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          cues?: string[]
          description?: string | null
          difficulty?: Database["public"]["Enums"]["exercise_difficulty"]
          equipment?: string[]
          id?: string
          image_paths?: string[]
          loaded_areas?: Database["public"]["Enums"]["body_area"][]
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          name: string
        }
        Update: {
          category?: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          cues?: string[]
          description?: string | null
          difficulty?: Database["public"]["Enums"]["exercise_difficulty"]
          equipment?: string[]
          id?: string
          image_paths?: string[]
          loaded_areas?: Database["public"]["Enums"]["body_area"][]
          movement_pattern?: Database["public"]["Enums"]["movement_pattern"]
          name?: string
        }
        Relationships: []
      }
      fasting_check_ins: {
        Row: {
          checked_in_at: string
          fasting_session_id: string
          feeling: Database["public"]["Enums"]["fasting_feeling"]
          id: string
          triggered_end_prompt: boolean
        }
        Insert: {
          checked_in_at?: string
          fasting_session_id: string
          feeling: Database["public"]["Enums"]["fasting_feeling"]
          id?: string
          triggered_end_prompt?: boolean
        }
        Update: {
          checked_in_at?: string
          fasting_session_id?: string
          feeling?: Database["public"]["Enums"]["fasting_feeling"]
          id?: string
          triggered_end_prompt?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "fasting_check_ins_fasting_session_id_fkey"
            columns: ["fasting_session_id"]
            isOneToOne: false
            referencedRelation: "fasting_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      fasting_screening: {
        Row: {
          fasting_type: Database["public"]["Enums"]["fasting_type"]
          flags: string[]
          id: string
          passed: boolean
          screened_at: string
          user_id: string
        }
        Insert: {
          fasting_type: Database["public"]["Enums"]["fasting_type"]
          flags?: string[]
          id?: string
          passed: boolean
          screened_at?: string
          user_id: string
        }
        Update: {
          fasting_type?: Database["public"]["Enums"]["fasting_type"]
          flags?: string[]
          id?: string
          passed?: boolean
          screened_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fasting_screening_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fasting_sessions: {
        Row: {
          cap_hours: number
          created_at: string
          end_reason: Database["public"]["Enums"]["fasting_end_reason"] | null
          ended_at: string | null
          id: string
          planned_end_at: string
          started_at: string
          type: Database["public"]["Enums"]["fasting_type"]
          user_id: string
        }
        Insert: {
          cap_hours: number
          created_at?: string
          end_reason?: Database["public"]["Enums"]["fasting_end_reason"] | null
          ended_at?: string | null
          id?: string
          planned_end_at: string
          started_at: string
          type: Database["public"]["Enums"]["fasting_type"]
          user_id: string
        }
        Update: {
          cap_hours?: number
          created_at?: string
          end_reason?: Database["public"]["Enums"]["fasting_end_reason"] | null
          ended_at?: string | null
          id?: string
          planned_end_at?: string
          started_at?: string
          type?: Database["public"]["Enums"]["fasting_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fasting_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_check_ins: {
        Row: {
          check_in_date: string
          commitment_type: Database["public"]["Enums"]["commitment_type"]
          created_at: string
          custom_commitment: string | null
          group_id: string
          id: string
          met: boolean
          session_id: string | null
          user_id: string
        }
        Insert: {
          check_in_date: string
          commitment_type: Database["public"]["Enums"]["commitment_type"]
          created_at?: string
          custom_commitment?: string | null
          group_id: string
          id?: string
          met: boolean
          session_id?: string | null
          user_id: string
        }
        Update: {
          check_in_date?: string
          commitment_type?: Database["public"]["Enums"]["commitment_type"]
          created_at?: string
          custom_commitment?: string | null
          group_id?: string
          id?: string
          met?: boolean
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_check_ins_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_check_ins_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_check_ins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_memberships: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          left_at: string | null
          removed_by_user_id: string | null
          role: Database["public"]["Enums"]["group_role"]
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          left_at?: string | null
          removed_by_user_id?: string | null
          role?: Database["public"]["Enums"]["group_role"]
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          left_at?: string | null
          removed_by_user_id?: string | null
          role?: Database["public"]["Enums"]["group_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_memberships_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_memberships_removed_by_user_id_fkey"
            columns: ["removed_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_pokes: {
        Row: {
          group_id: string
          id: string
          sender_user_id: string
          sent_at: string
        }
        Insert: {
          group_id: string
          id?: string
          sender_user_id: string
          sent_at?: string
        }
        Update: {
          group_id?: string
          id?: string
          sender_user_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_pokes_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_pokes_sender_user_id_fkey"
            columns: ["sender_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_shared_plans: {
        Row: {
          group_id: string
          id: string
          plan_id: string
          shared_at: string
          shared_by_user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          plan_id: string
          shared_at?: string
          shared_by_user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          plan_id?: string
          shared_at?: string
          shared_by_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_shared_plans_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_shared_plans_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_shared_plans_shared_by_user_id_fkey"
            columns: ["shared_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string | null
          id: string
          invite_code: string
          member_cap: number
          name: string
          owner_user_id: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          invite_code: string
          member_cap?: number
          name: string
          owner_user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          invite_code?: string
          member_cap?: number
          name?: string
          owner_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_check_ins: {
        Row: {
          actual_value: number | null
          check_in_date: string
          habit_id: string
          id: string
          met: boolean
          note: string | null
        }
        Insert: {
          actual_value?: number | null
          check_in_date: string
          habit_id: string
          id?: string
          met: boolean
          note?: string | null
        }
        Update: {
          actual_value?: number | null
          check_in_date?: string
          habit_id?: string
          id?: string
          met?: boolean
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "habit_check_ins_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          name: string
          source: Database["public"]["Enums"]["habit_source"]
          start_date: string
          target_unit: string | null
          target_value: number | null
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name: string
          source?: Database["public"]["Enums"]["habit_source"]
          start_date: string
          target_unit?: string | null
          target_value?: number | null
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name?: string
          source?: Database["public"]["Enums"]["habit_source"]
          start_date?: string
          target_unit?: string | null
          target_value?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      injuries: {
        Row: {
          body_area: Database["public"]["Enums"]["body_area"]
          created_at: string
          custom_description: string | null
          id: string
          laterality: Database["public"]["Enums"]["laterality"]
          notes: string | null
          resolved_at: string | null
          severity: Database["public"]["Enums"]["severity"]
          started_at: string
          status: Database["public"]["Enums"]["injury_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          body_area: Database["public"]["Enums"]["body_area"]
          created_at?: string
          custom_description?: string | null
          id?: string
          laterality: Database["public"]["Enums"]["laterality"]
          notes?: string | null
          resolved_at?: string | null
          severity: Database["public"]["Enums"]["severity"]
          started_at: string
          status?: Database["public"]["Enums"]["injury_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          body_area?: Database["public"]["Enums"]["body_area"]
          created_at?: string
          custom_description?: string | null
          id?: string
          laterality?: Database["public"]["Enums"]["laterality"]
          notes?: string | null
          resolved_at?: string | null
          severity?: Database["public"]["Enums"]["severity"]
          started_at?: string
          status?: Database["public"]["Enums"]["injury_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "injuries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      injury_status_history: {
        Row: {
          changed_at: string
          id: string
          injury_id: string
          notes: string | null
          status: Database["public"]["Enums"]["injury_status"]
        }
        Insert: {
          changed_at?: string
          id?: string
          injury_id: string
          notes?: string | null
          status: Database["public"]["Enums"]["injury_status"]
        }
        Update: {
          changed_at?: string
          id?: string
          injury_id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["injury_status"]
        }
        Relationships: [
          {
            foreignKeyName: "injury_status_history_injury_id_fkey"
            columns: ["injury_id"]
            isOneToOne: false
            referencedRelation: "injuries"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_days: {
        Row: {
          day_index: number
          id: string
          name: string
          plan_id: string
        }
        Insert: {
          day_index: number
          id?: string
          name: string
          plan_id: string
        }
        Update: {
          day_index?: number
          id?: string
          name?: string
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_days_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_exercises: {
        Row: {
          custom_exercise_id: string | null
          exercise_id: string | null
          id: string
          notes: string | null
          order_index: number
          plan_day_id: string
          rest_seconds: number | null
          target_reps: number
          target_rpe: number | null
          target_sets: number
          target_weight_kg: number | null
        }
        Insert: {
          custom_exercise_id?: string | null
          exercise_id?: string | null
          id?: string
          notes?: string | null
          order_index: number
          plan_day_id: string
          rest_seconds?: number | null
          target_reps: number
          target_rpe?: number | null
          target_sets: number
          target_weight_kg?: number | null
        }
        Update: {
          custom_exercise_id?: string | null
          exercise_id?: string | null
          id?: string
          notes?: string | null
          order_index?: number
          plan_day_id?: string
          rest_seconds?: number | null
          target_reps?: number
          target_rpe?: number | null
          target_sets?: number
          target_weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "plan_exercises_custom_exercise_id_fkey"
            columns: ["custom_exercise_id"]
            isOneToOne: false
            referencedRelation: "custom_exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_exercises_plan_day_id_fkey"
            columns: ["plan_day_id"]
            isOneToOne: false
            referencedRelation: "plan_days"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string | null
          id: string
          is_shared: boolean
          name: string
          owner_user_id: string
          shared_from_plan_id: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_shared?: boolean
          name: string
          owner_user_id: string
          shared_from_plan_id?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_shared?: boolean
          name?: string
          owner_user_id?: string
          shared_from_plan_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "plans_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plans_shared_from_plan_id_fkey"
            columns: ["shared_from_plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_level: Database["public"]["Enums"]["activity_level"] | null
          country: string | null
          created_at: string
          current_weight_kg: number | null
          date_of_birth: string | null
          display_name: string | null
          experience_level:
            | Database["public"]["Enums"]["experience_level"]
            | null
          goal: Database["public"]["Enums"]["goal"] | null
          height_cm: number | null
          id: string
          sex: Database["public"]["Enums"]["sex_enum"] | null
          timezone: string
          training_days_per_week: number | null
        }
        Insert: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          country?: string | null
          created_at?: string
          current_weight_kg?: number | null
          date_of_birth?: string | null
          display_name?: string | null
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          goal?: Database["public"]["Enums"]["goal"] | null
          height_cm?: number | null
          id: string
          sex?: Database["public"]["Enums"]["sex_enum"] | null
          timezone?: string
          training_days_per_week?: number | null
        }
        Update: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          country?: string | null
          created_at?: string
          current_weight_kg?: number | null
          date_of_birth?: string | null
          display_name?: string | null
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          goal?: Database["public"]["Enums"]["goal"] | null
          height_cm?: number | null
          id?: string
          sex?: Database["public"]["Enums"]["sex_enum"] | null
          timezone?: string
          training_days_per_week?: number | null
        }
        Relationships: []
      }
      religious_fasting_schedule: {
        Row: {
          end_date: string | null
          id: string
          name: string
          recurrence_rule: string | null
          start_date: string
          user_id: string
        }
        Insert: {
          end_date?: string | null
          id?: string
          name: string
          recurrence_rule?: string | null
          start_date: string
          user_id: string
        }
        Update: {
          end_date?: string | null
          id?: string
          name?: string
          recurrence_rule?: string | null
          start_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "religious_fasting_schedule_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      session_exercises: {
        Row: {
          custom_exercise_id: string | null
          exercise_id: string | null
          id: string
          order_index: number
          session_id: string
          swap_reason: string | null
          swapped_from_exercise_id: string | null
        }
        Insert: {
          custom_exercise_id?: string | null
          exercise_id?: string | null
          id?: string
          order_index: number
          session_id: string
          swap_reason?: string | null
          swapped_from_exercise_id?: string | null
        }
        Update: {
          custom_exercise_id?: string | null
          exercise_id?: string | null
          id?: string
          order_index?: number
          session_id?: string
          swap_reason?: string | null
          swapped_from_exercise_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_exercises_custom_exercise_id_fkey"
            columns: ["custom_exercise_id"]
            isOneToOne: false
            referencedRelation: "custom_exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_exercises_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_exercises_swapped_from_exercise_id_fkey"
            columns: ["swapped_from_exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      session_sets: {
        Row: {
          id: string
          is_warmup: boolean
          notes: string | null
          reps: number
          rest_actual_seconds: number | null
          rpe: number | null
          session_exercise_id: string
          set_index: number
          weight_kg: number
        }
        Insert: {
          id?: string
          is_warmup?: boolean
          notes?: string | null
          reps: number
          rest_actual_seconds?: number | null
          rpe?: number | null
          session_exercise_id: string
          set_index: number
          weight_kg: number
        }
        Update: {
          id?: string
          is_warmup?: boolean
          notes?: string | null
          reps?: number
          rest_actual_seconds?: number | null
          rpe?: number | null
          session_exercise_id?: string
          set_index?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "session_sets_session_exercise_id_fkey"
            columns: ["session_exercise_id"]
            isOneToOne: false
            referencedRelation: "session_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          ended_at: string | null
          external_id: string | null
          id: string
          notes: string | null
          plan_day_id: string | null
          source: Database["public"]["Enums"]["session_source"]
          started_at: string
          user_id: string
        }
        Insert: {
          ended_at?: string | null
          external_id?: string | null
          id?: string
          notes?: string | null
          plan_day_id?: string | null
          source?: Database["public"]["Enums"]["session_source"]
          started_at: string
          user_id: string
        }
        Update: {
          ended_at?: string | null
          external_id?: string | null
          id?: string
          notes?: string | null
          plan_day_id?: string | null
          source?: Database["public"]["Enums"]["session_source"]
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_plan_day_id_fkey"
            columns: ["plan_day_id"]
            isOneToOne: false
            referencedRelation: "plan_days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sleep_log: {
        Row: {
          id: string
          sleep_end: string
          sleep_start: string
          source: Database["public"]["Enums"]["data_source"]
          user_id: string
        }
        Insert: {
          id?: string
          sleep_end: string
          sleep_start: string
          source?: Database["public"]["Enums"]["data_source"]
          user_id: string
        }
        Update: {
          id?: string
          sleep_end?: string
          sleep_start?: string
          source?: Database["public"]["Enums"]["data_source"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sleep_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      steps_log: {
        Row: {
          day: string
          id: string
          source: Database["public"]["Enums"]["data_source"]
          step_count: number
          user_id: string
        }
        Insert: {
          day: string
          id?: string
          source?: Database["public"]["Enums"]["data_source"]
          step_count: number
          user_id: string
        }
        Update: {
          day?: string
          id?: string
          source?: Database["public"]["Enums"]["data_source"]
          step_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "steps_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          eating_style: Database["public"]["Enums"]["eating_style"] | null
          health_sync_enabled: boolean
          health_sync_last_successful_at: string | null
          health_sync_platform:
            | Database["public"]["Enums"]["health_sync_platform"]
            | null
          notif_group_digest_muted_group_ids: string[]
          notif_group_pokes_muted_group_ids: string[]
          notif_groups: boolean
          notif_system: boolean
          notif_workouts: boolean
          notifications_push: boolean
          notifications_quiet_hours_end: string | null
          notifications_quiet_hours_start: string | null
          units: Database["public"]["Enums"]["units_system"]
          updated_at: string
          user_id: string
          weigh_in_frequency: Database["public"]["Enums"]["weigh_in_frequency"]
        }
        Insert: {
          eating_style?: Database["public"]["Enums"]["eating_style"] | null
          health_sync_enabled?: boolean
          health_sync_last_successful_at?: string | null
          health_sync_platform?:
            | Database["public"]["Enums"]["health_sync_platform"]
            | null
          notif_group_digest_muted_group_ids?: string[]
          notif_group_pokes_muted_group_ids?: string[]
          notif_groups?: boolean
          notif_system?: boolean
          notif_workouts?: boolean
          notifications_push?: boolean
          notifications_quiet_hours_end?: string | null
          notifications_quiet_hours_start?: string | null
          units?: Database["public"]["Enums"]["units_system"]
          updated_at?: string
          user_id: string
          weigh_in_frequency?: Database["public"]["Enums"]["weigh_in_frequency"]
        }
        Update: {
          eating_style?: Database["public"]["Enums"]["eating_style"] | null
          health_sync_enabled?: boolean
          health_sync_last_successful_at?: string | null
          health_sync_platform?:
            | Database["public"]["Enums"]["health_sync_platform"]
            | null
          notif_group_digest_muted_group_ids?: string[]
          notif_group_pokes_muted_group_ids?: string[]
          notif_groups?: boolean
          notif_system?: boolean
          notif_workouts?: boolean
          notifications_push?: boolean
          notifications_quiet_hours_end?: string | null
          notifications_quiet_hours_start?: string | null
          units?: Database["public"]["Enums"]["units_system"]
          updated_at?: string
          user_id?: string
          weigh_in_frequency?: Database["public"]["Enums"]["weigh_in_frequency"]
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weight_log: {
        Row: {
          id: string
          logged_at: string
          source: Database["public"]["Enums"]["weight_source"]
          user_id: string
          weight_kg: number
        }
        Insert: {
          id?: string
          logged_at?: string
          source?: Database["public"]["Enums"]["weight_source"]
          user_id: string
          weight_kg: number
        }
        Update: {
          id?: string
          logged_at?: string
          source?: Database["public"]["Enums"]["weight_source"]
          user_id?: string
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "weight_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      activity_level:
        | "sedentary"
        | "light"
        | "moderate"
        | "active"
        | "very_active"
      body_area:
        | "knee"
        | "hip"
        | "ankle"
        | "foot"
        | "lower_back"
        | "upper_back"
        | "neck"
        | "shoulder"
        | "elbow"
        | "wrist"
        | "chest"
        | "abs_core"
        | "hamstring"
        | "groin"
        | "calf"
        | "shin"
        | "biceps"
        | "triceps"
        | "forearm"
        | "trapezius"
        | "lats"
        | "obliques"
        | "glutes"
        | "quads"
        | "hand"
        | "other"
      calorie_target_source: "calculated" | "user_override"
      commitment_type: "trained" | "logged_meals" | "habit" | "custom"
      data_source: "manual" | "health_sync"
      eating_style:
        | "standard_3_meals"
        | "omad"
        | "intermittent_16_8"
        | "intermittent_18_6"
        | "religious"
        | "custom"
      exercise_category:
        | "push"
        | "pull"
        | "legs"
        | "core"
        | "cardio"
        | "full_body"
      exercise_difficulty: "beginner" | "intermediate" | "advanced"
      experience_level: "beginner" | "intermediate" | "advanced"
      fasting_end_reason: "planned" | "user_ended" | "aborted_unwell"
      fasting_feeling: "good" | "okay" | "dizzy" | "unwell"
      fasting_type:
        | "intermittent_16_8"
        | "intermittent_18_6"
        | "omad"
        | "extended"
        | "water"
        | "religious"
      goal: "lose_weight" | "maintain" | "build_muscle"
      group_role: "owner" | "member"
      habit_source: "manual" | "food_log" | "session_log" | "health_sync"
      health_sync_platform: "health_connect" | "apple_health" | "none"
      injury_status: "active" | "healing" | "resolved"
      laterality: "left" | "right" | "bilateral"
      movement_pattern:
        | "hinge"
        | "squat"
        | "push_horizontal"
        | "push_vertical"
        | "pull_horizontal"
        | "pull_vertical"
        | "carry"
        | "lunge"
        | "rotation"
        | "isolation"
        | "core"
      session_source: "manual" | "health_sync"
      severity: "mild" | "moderate" | "severe"
      sex_enum: "male" | "female"
      units_system: "metric" | "imperial"
      weigh_in_frequency: "weekly" | "monthly" | "off"
      weight_source: "manual" | "health_sync"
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
      activity_level: [
        "sedentary",
        "light",
        "moderate",
        "active",
        "very_active",
      ],
      // NOTE: bridge-patched by hand to include the 9 new muscle-group values.
      // The regen on 2026-10-27 did NOT include these — either the DB migration
      // wasn't applied yet, or the regen ran against an older project. A clean
      // regen after the migration lands will overwrite this with the same shape.
      body_area: [
        "knee",
        "hip",
        "ankle",
        "foot",
        "lower_back",
        "upper_back",
        "neck",
        "shoulder",
        "elbow",
        "wrist",
        "chest",
        "abs_core",
        "hamstring",
        "groin",
        "calf",
        "shin",
        "biceps",
        "triceps",
        "forearm",
        "trapezius",
        "lats",
        "obliques",
        "glutes",
        "quads",
        "hand",
        "other",
      ],
      calorie_target_source: ["calculated", "user_override"],
      commitment_type: ["trained", "logged_meals", "habit", "custom"],
      data_source: ["manual", "health_sync"],
      eating_style: [
        "standard_3_meals",
        "omad",
        "intermittent_16_8",
        "intermittent_18_6",
        "religious",
        "custom",
      ],
      exercise_category: [
        "push",
        "pull",
        "legs",
        "core",
        "cardio",
        "full_body",
      ],
      exercise_difficulty: ["beginner", "intermediate", "advanced"],
      experience_level: ["beginner", "intermediate", "advanced"],
      fasting_end_reason: ["planned", "user_ended", "aborted_unwell"],
      fasting_feeling: ["good", "okay", "dizzy", "unwell"],
      fasting_type: [
        "intermittent_16_8",
        "intermittent_18_6",
        "omad",
        "extended",
        "water",
        "religious",
      ],
      goal: ["lose_weight", "maintain", "build_muscle"],
      group_role: ["owner", "member"],
      habit_source: ["manual", "food_log", "session_log", "health_sync"],
      health_sync_platform: ["health_connect", "apple_health", "none"],
      injury_status: ["active", "healing", "resolved"],
      laterality: ["left", "right", "bilateral"],
      movement_pattern: [
        "hinge",
        "squat",
        "push_horizontal",
        "push_vertical",
        "pull_horizontal",
        "pull_vertical",
        "carry",
        "lunge",
        "rotation",
        "isolation",
        "core",
      ],
      session_source: ["manual", "health_sync"],
      severity: ["mild", "moderate", "severe"],
      sex_enum: ["male", "female"],
      units_system: ["metric", "imperial"],
      weigh_in_frequency: ["weekly", "monthly", "off"],
      weight_source: ["manual", "health_sync"],
    },
  },
} as const
