import Link from 'next/link';
import { createCourse, deleteCourse, renameCourse } from '@/features/courses/actions';
import { ensureOnboardingForUser } from '@/features/courses/onboarding';
import { getUserCourses } from '@/features/courses/data';

export default async function CoursesPage() {
  await ensureOnboardingForUser();
  const courses = await getUserCourses();

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold">Courses</h1>

      <form action={createCourse} className="flex gap-2">
        <input name="title" placeholder="New course" />
        <button type="submit">Create</button>
      </form>

      {courses.length === 0 ? (
        <div className="rounded border border-dashed border-slate-300 p-3 text-sm">No courses yet.</div>
      ) : (
        <ul className="space-y-2">
          {courses.map((course) => (
            <li key={course.id} className="rounded border border-slate-200 bg-white p-2">
              <div className="mb-2 flex items-center justify-between">
                <Link href={`/courses/${course.id}`} className="font-medium">{course.title}</Link>
                <form action={deleteCourse}>
                  <input type="hidden" name="id" value={course.id} />
                  <button type="submit">Delete</button>
                </form>
              </div>
              <form action={renameCourse} className="flex gap-2">
                <input type="hidden" name="id" value={course.id} />
                <input name="title" defaultValue={course.title} />
                <button type="submit">Rename</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
