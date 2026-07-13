export type UserRole = "admin" | "instructor" | "student";
export type SubmissionStatus = "draft" | "submitted" | "graded";

/**
 * Hand-written types mirroring supabase/schema.sql. Regenerate/replace with
 * `supabase gen types typescript` once the project is linked, if desired.
 *
 * `Relationships` entries are required (not just decorative) — postgrest-js
 * uses them to type-check embedded/nested `select()` calls like
 * `courses(id, title)`. Without them the whole query result collapses to
 * `never`, not just the embedded field.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          school_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role: UserRole;
          school_name?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["courses"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "courses_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          learning_objectives: string | null;
          content_body: string | null;
          app_practice_instruction: string | null;
          tooth_type: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          learning_objectives?: string | null;
          content_body?: string | null;
          app_practice_instruction?: string | null;
          tooth_type?: string | null;
          order_index?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["modules"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      module_attachments: {
        Row: {
          id: string;
          module_id: string;
          file_url: string;
          file_name: string | null;
          file_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          file_url: string;
          file_name?: string | null;
          file_type?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["module_attachments"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "module_attachments_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      assignments: {
        Row: {
          id: string;
          module_id: string;
          title: string;
          instructions: string | null;
          related_app_case_id: string | null;
          due_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          title: string;
          instructions?: string | null;
          related_app_case_id?: string | null;
          due_date?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assignments"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "assignments_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      rubric_criteria: {
        Row: {
          id: string;
          assignment_id: string;
          criterion_name: string;
          description: string | null;
          max_score: number;
          order_index: number;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          criterion_name: string;
          description?: string | null;
          max_score?: number;
          order_index?: number;
        };
        Update: Partial<Database["public"]["Tables"]["rubric_criteria"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "rubric_criteria_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
        ];
      };
      submissions: {
        Row: {
          id: string;
          assignment_id: string;
          student_id: string;
          comment: string | null;
          self_assessment: string | null;
          status: SubmissionStatus;
          submitted_at: string | null;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          student_id: string;
          comment?: string | null;
          self_assessment?: string | null;
          status?: SubmissionStatus;
          submitted_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["submissions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      submission_files: {
        Row: {
          id: string;
          submission_id: string;
          file_url: string;
          file_name: string | null;
          file_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          submission_id: string;
          file_url: string;
          file_name?: string | null;
          file_type?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["submission_files"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "submission_files_submission_id_fkey";
            columns: ["submission_id"];
            isOneToOne: false;
            referencedRelation: "submissions";
            referencedColumns: ["id"];
          },
        ];
      };
      evaluations: {
        Row: {
          id: string;
          submission_id: string;
          instructor_id: string | null;
          total_score: number | null;
          feedback: string | null;
          recommendation: string | null;
          evaluated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          submission_id: string;
          instructor_id?: string | null;
          total_score?: number | null;
          feedback?: string | null;
          recommendation?: string | null;
          evaluated_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["evaluations"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "evaluations_submission_id_fkey";
            columns: ["submission_id"];
            isOneToOne: false;
            referencedRelation: "submissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "evaluations_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      evaluation_scores: {
        Row: {
          id: string;
          evaluation_id: string;
          rubric_criterion_id: string;
          score: number | null;
          comment: string | null;
        };
        Insert: {
          id?: string;
          evaluation_id: string;
          rubric_criterion_id: string;
          score?: number | null;
          comment?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["evaluation_scores"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "evaluation_scores_evaluation_id_fkey";
            columns: ["evaluation_id"];
            isOneToOne: false;
            referencedRelation: "evaluations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "evaluation_scores_rubric_criterion_id_fkey";
            columns: ["rubric_criterion_id"];
            isOneToOne: false;
            referencedRelation: "rubric_criteria";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
