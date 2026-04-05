import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function ensureOnboardingForUser() {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;

  const userId = auth.user.id;
  const { data: existingMember } = await supabase
    .from('workspace_members')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existingMember) return;

  const { data: workspace } = await supabase
    .from('workspaces')
    .insert({ name: 'Personal Workspace', owner_user_id: userId })
    .select('id')
    .single();
  if (!workspace) return;

  await supabase.from('workspace_members').insert({
    workspace_id: workspace.id,
    user_id: userId,
    role: 'owner'
  });

  const { data: course } = await supabase
    .from('courses')
    .insert({ workspace_id: workspace.id, title: 'Sample Course', description: 'Start here' })
    .select('id')
    .single();
  if (!course) return;

  const { data: sections } = await supabase
    .from('course_sections')
    .insert([
      { course_id: course.id, title: 'Section 1', position: 1 },
      { course_id: course.id, title: 'Section 2', position: 2 }
    ])
    .select('id,title');

  const sectionId = sections?.[0]?.id;
  if (!sectionId) return;

  const { data: root } = await supabase
    .from('content_nodes')
    .insert({
      course_section_id: sectionId,
      parent_id: null,
      node_type: 'root',
      title: 'Root',
      position: 1,
      depth: 0,
      flashcard_status: 'not_created',
      appendix_status: 'not_created'
    })
    .select('id')
    .single();

  const { data: heading } = await supabase
    .from('content_nodes')
    .insert({
      course_section_id: sectionId,
      parent_id: root?.id,
      node_type: 'heading',
      title: 'Welcome',
      position: 1,
      depth: 1,
      flashcard_status: 'pending',
      appendix_status: 'not_needed'
    })
    .select('id')
    .single();

  if (heading?.id) {
    const { data: textNode } = await supabase
      .from('content_nodes')
      .insert({
        course_section_id: sectionId,
        parent_id: heading.id,
        node_type: 'text_block',
        title: null,
        position: 1,
        depth: 2,
        flashcard_status: 'not_created',
        appendix_status: 'not_created'
      })
      .select('id')
      .single();

    if (textNode?.id) {
      await supabase.from('text_block_data').insert({
        node_id: textNode.id,
        plain_text: 'This is a sample text block.',
        paragraphs_json: [{ text: 'This is a sample text block.' }],
        char_count: 28,
        word_count: 6,
        sentence_count: 1
      });
    }
  }
}
