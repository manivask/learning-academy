import { prisma } from '@/lib/prisma';
import { CoursesCatalog } from '@/components/CoursesCatalog';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Courses & Programs',
  description:
    'Explore GenAI Sprout Learning Academy hands-on courses across Tamil Heritage & Thirukkural, AI & Video Creation, Databases & Data, Coding & Home Lab, and Health & Fitness.',
};

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: [{ featured: 'desc' }, { studentsCount: 'desc' }],
  });

  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="container-page">
          <span className="inline-block rounded-full bg-sprout-500/20 px-3 py-1 text-xs font-semibold text-sprout-300">
            GenAI Sprout • 5 Tracks • 8 Practical Programs
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-5xl">
            GenAI Sprout Courses & Programs
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Every course connects directly to live applications running on our Ubuntu home server—so
            students learn by exploring and building real software.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-page">
          <CoursesCatalog courses={courses} />
        </div>
      </section>
    </div>
  );
}
