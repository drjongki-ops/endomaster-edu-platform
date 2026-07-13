import { BookOpen } from "lucide-react";

import { CourseCard } from "@/components/course-card";
import { ModuleCard } from "@/components/module-card";
import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type CourseWithModules = {
  id: string;
  title: string;
  description: string | null;
  modules: {
    id: string;
    title: string;
    order_index: number;
    learning_objectives: string | null;
  }[];
};

async function getCourses(): Promise<CourseWithModules[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("courses")
    .select("id, title, description, modules(id, title, order_index, learning_objectives)")
    .order("created_at", { ascending: true })
    .order("order_index", { referencedTable: "modules", ascending: true });

  return data ?? [];
}

export default async function CoursesPage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-foreground">Courses</h1>
        <EmptyState
          icon={<BookOpen className="size-8" />}
          title="Supabase is not configured"
          description="Set up .env.local and run the seed scripts to see real courses here."
        />
      </div>
    );
  }

  const courses = await getCourses();

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-foreground">Courses</h1>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-8" />}
          title="No courses yet"
          description="Run `npm run seed:content` to create the demo course and modules."
        />
      ) : (
        courses.map((course) => (
          <div key={course.id} className="flex flex-col gap-4">
            <CourseCard
              title={course.title}
              description={course.description}
              moduleCount={course.modules.length}
            />
            {course.modules.length === 0 ? (
              <EmptyState title="No modules yet" className="py-6" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {course.modules.map((module) => (
                  <ModuleCard
                    key={module.id}
                    courseId={course.id}
                    id={module.id}
                    title={module.title}
                    orderIndex={module.order_index}
                    learningObjectives={module.learning_objectives}
                  />
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
