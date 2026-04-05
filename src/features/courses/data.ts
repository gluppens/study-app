import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('Unauthorized');
  return data.user;
}

export async function getUserCourses() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from('courses')
    .select('id,title,description,workspace_id')
    .in(
      'workspace_id',
      (
        await supabase
          .from('workspace_members')
          .select('workspace_id')
          .eq('user_id', user.id)
      ).data?.map((r) => r.workspace_id) ?? []
    )
    .order('created_at', { ascending: true });

  return data ?? [];
}

export async function getCourseWithSections(courseId: string) {
  const supabase = await createSupabaseServerClient();
  const { data: course } = await supabase.from('courses').select('*').eq('id', courseId).single();
  const { data: sections } = await supabase
    .from('course_sections')
    .select('*')
    .eq('course_id', courseId)
    .order('position');
  return { course, sections: sections ?? [] };
}
