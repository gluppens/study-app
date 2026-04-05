import { createSection, deleteSection, moveSection, renameSection } from '@/features/courses/actions';
import { getCourseWithSections } from '@/features/courses/data';
import { ensureSectionRoot, setAllCollapsed } from '@/features/content-tree/tree-actions';
import { OutlineView } from '@/features/content-tree/outline';
import { MapView } from '@/features/content-tree/map-view';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function CourseDetailPage({ params, searchParams }: { params: Promise<{ courseId: string }>; searchParams: Promise<{ sectionId?: string }> }) {
  const { courseId } = await params;
  const { sectionId } = await searchParams;
  const { course, sections } = await getCourseWithSections(courseId);
  if (!course) return <div>Course not found.</div>;

  const selectedSectionId = sectionId ?? sections[0]?.id;
  if (!selectedSectionId) {
    return (
      <div className="space-y-2">
        <h1 className="text-lg font-semibold">{course.title}</h1>
        <form action={createSection} className="flex gap-2">
          <input type="hidden" name="courseId" value={courseId} />
          <input name="title" placeholder="Section title" />
          <button type="submit">Create section</button>
        </form>
      </div>
    );
  }

  await ensureSectionRoot(selectedSectionId);
  const supabase = await createSupabaseServerClient();
  const { data: nodes } = await supabase
    .from('content_nodes')
    .select('*')
    .eq('course_section_id', selectedSectionId)
    .order('depth')
    .order('position');
  const { data: ui } = await supabase.from('user_node_ui_state').select('node_id,is_collapsed');
  const collapsed = Object.fromEntries((ui ?? []).map((u) => [u.node_id, u.is_collapsed]));

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold">{course.title}</h1>

      <div className="rounded border border-slate-200 bg-white p-2">
        <h2 className="mb-2 text-sm font-semibold">Sections</h2>
        <div className="space-y-1">
          {sections.map((section) => (
            <div key={section.id} className="rounded border border-slate-200 p-2 text-sm">
              <a href={`/courses/${courseId}?sectionId=${section.id}`} className="font-medium">{section.title}</a>
              <div className="mt-1 flex flex-wrap gap-1">
                <form action={moveSection}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={section.id} /><input type="hidden" name="direction" value="up" /><button type="submit">↑</button></form>
                <form action={moveSection}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={section.id} /><input type="hidden" name="direction" value="down" /><button type="submit">↓</button></form>
                <form action={renameSection}><input type="hidden" name="id" value={section.id} /><input type="hidden" name="courseId" value={courseId} /><input name="title" defaultValue={section.title} /><button type="submit">Rename</button></form>
                <form action={deleteSection}><input type="hidden" name="id" value={section.id} /><input type="hidden" name="courseId" value={courseId} /><button type="submit">Delete</button></form>
              </div>
            </div>
          ))}
        </div>
        <form action={createSection} className="mt-2 flex gap-2">
          <input type="hidden" name="courseId" value={courseId} />
          <input name="title" placeholder="New section" />
          <button type="submit">Create section</button>
        </form>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 flex gap-1">
            <h2 className="text-sm font-semibold">Outline</h2>
            <form action={setAllCollapsed}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={selectedSectionId} /><input type="hidden" name="isCollapsed" value="true" /><button type="submit">Collapse all</button></form>
            <form action={setAllCollapsed}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={selectedSectionId} /><input type="hidden" name="isCollapsed" value="false" /><button type="submit">Expand all</button></form>
          </div>
          <OutlineView nodes={nodes ?? []} courseId={courseId} sectionId={selectedSectionId} collapsed={collapsed} />
        </div>
        <div>
          <h2 className="mb-1 text-sm font-semibold">Map view (read-only)</h2>
          <MapView nodes={nodes ?? []} />
        </div>
      </div>
    </div>
  );
}
