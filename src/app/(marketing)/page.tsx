import Link from "next/link";
import {
  ClipboardCheck,
  LineChart,
  MessageSquare,
  Smartphone,
  Stethoscope,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const INSTRUCTOR_FEATURES = [
  {
    icon: ClipboardCheck,
    title: "Rubric-based grading",
    description: "Score submissions against clear, criterion-based rubrics for every module.",
  },
  {
    icon: Users,
    title: "Course & module management",
    description: "Organize courses into modules with learning objectives and app practice steps.",
  },
  {
    icon: LineChart,
    title: "Class-wide progress view",
    description: "See submission status and outcomes across every student, at a glance.",
  },
];

const STUDENT_FEATURES = [
  {
    icon: Smartphone,
    title: "Practice inside the app",
    description: "Complete real Dental EndoMaster cases as part of each module's assignment.",
  },
  {
    icon: MessageSquare,
    title: "Feedback that's easy to find",
    description: "Read instructor feedback and scores in one place, tied to each submission.",
  },
  {
    icon: Stethoscope,
    title: "Structured curriculum",
    description: "Move through modules built around real endodontic procedures and reasoning.",
  },
];

export default function MarketingHomePage() {
  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-accent/40 to-white px-4 py-20 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            App-based endodontic training
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Dental EndoMaster Academy
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            The education platform that pairs Dental EndoMaster app practice with
            structured coursework, rubric-based evaluation, and instructor feedback —
            purpose-built for hands-on endodontic training.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<a href="mailto:hello@dentalendomaster.example?subject=Request%20a%20Demo" />}
            >
              Request Demo
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
              Go to Dashboard
            </Button>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-semibold text-foreground">For Instructors</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            Build courses, assign app-based cases, and grade with a consistent rubric.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {INSTRUCTOR_FEATURES.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <feature.icon className="size-6 text-primary" />
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {feature.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted/30 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-semibold text-foreground">For Students</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            Learn endodontic procedures through guided theory and real app practice.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {STUDENT_FEATURES.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <feature.icon className="size-6 text-primary" />
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {feature.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
