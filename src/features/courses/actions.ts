'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ensureSectionRoot } from '@/features/content-tree/tree-actions';
import { requireUser } from './data';

export async function createCourse(formData: FormData) {
  const title = String(formData.get('title') || 'Untitled course').trim();
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data: member } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .order('created_at')
    .limit(1)
    .single();

  if (!member) return;

  await supabase.from('courses').insert({ workspace_id: member.workspace_id, title });
  revalidatePath('/courses');
}

export async function renameCourse(formData: FormData) {
  const id = String(formData.get('id'));
  const title = String(formData.get('title'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('courses').update({ title }).eq('id', id);
  revalidatePath('/courses');
  revalidatePath(`/courses/${id}`);
}

export async function deleteCourse(formData: FormData) {
  const id = String(formData.get('id'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('courses').delete().eq('id', id);
  revalidatePath('/courses');
}

export async function createSection(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const title = String(formData.get('title') || 'Untitled section');
  const supabase = await createSupabaseServerClient();
  const { data: last } = await supabase
    .from('course_sections')
    .select('position')
    .eq('course_id', courseId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();

  const position = (last?.position ?? 0) + 1;
  const { data: section } = await supabase
    .from('course_sections')
    .insert({ course_id: courseId, title, position })
    .select('id')
    .single();
  if (section) await ensureSectionRoot(section.id);

  revalidatePath(`/courses/${courseId}`);
}

export async function renameSection(formData: FormData) {
  const id = String(formData.get('id'));
  const courseId = String(formData.get('courseId'));
  const title = String(formData.get('title'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('course_sections').update({ title }).eq('id', id);
  revalidatePath(`/courses/${courseId}`);
}

export async function deleteSection(formData: FormData) {
  const id = String(formData.get('id'));
  const courseId = String(formData.get('courseId'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('course_sections').delete().eq('id', id);
  revalidatePath(`/courses/${courseId}`);
}

export async function moveSection(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const sectionId = String(formData.get('sectionId'));
  const direction = String(formData.get('direction'));
  const supabase = await createSupabaseServerClient();
  const { data: sections } = await supabase
    .from('course_sections')
    .select('id,position')
    .eq('course_id', courseId)
    .order('position');
  if (!sections) return;
  const index = sections.findIndex((s) => s.id === sectionId);
  if (index < 0) return;

  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= sections.length) return;

  const target = sections[index];
  const swap = sections[swapIndex];
  await supabase.from('course_sections').update({ position: swap.position }).eq('id', target.id);
  await supabase.from('course_sections').update({ position: target.position }).eq('id', swap.id);
  revalidatePath(`/courses/${courseId}`);
}
