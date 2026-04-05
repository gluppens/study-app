'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { toParagraphsJson } from './tree-utils';

export async function ensureSectionRoot(sectionId: string) {
  const supabase = await createSupabaseServerClient();
  const { data: root } = await supabase
    .from('content_nodes')
    .select('id')
    .eq('course_section_id', sectionId)
    .eq('node_type', 'root')
    .maybeSingle();

  if (root) return root.id;

  const { data } = await supabase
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
  return data?.id;
}

async function nextPosition(parentId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from('content_nodes')
    .select('position')
    .eq('parent_id', parentId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.position ?? 0) + 1;
}

export async function addHeading(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const sectionId = String(formData.get('sectionId'));
  const parentId = String(formData.get('parentId'));
  const title = String(formData.get('title') || 'Untitled');
  const position = await nextPosition(parentId);
  const supabase = await createSupabaseServerClient();
  const { data: parent } = await supabase.from('content_nodes').select('depth').eq('id', parentId).single();

  await supabase.from('content_nodes').insert({
    course_section_id: sectionId,
    parent_id: parentId,
    node_type: 'heading',
    title,
    position,
    depth: (parent?.depth ?? 0) + 1,
    flashcard_status: 'not_created',
    appendix_status: 'not_created'
  });
  revalidatePath(`/courses/${courseId}`);
}

export async function addTextBlock(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const sectionId = String(formData.get('sectionId'));
  let parentId = String(formData.get('parentId'));
  const plainText = String(formData.get('plainText') || '');
  const supabase = await createSupabaseServerClient();

  const { data: parent } = await supabase.from('content_nodes').select('*').eq('id', parentId).single();

  if (parent?.node_type === 'root') {
    const headingPosition = await nextPosition(parentId);
    const { data: wrapper } = await supabase
      .from('content_nodes')
      .insert({
        course_section_id: sectionId,
        parent_id: parentId,
        node_type: 'heading',
        title: 'Untitled',
        position: headingPosition,
        depth: parent.depth + 1,
        flashcard_status: 'not_created',
        appendix_status: 'not_created'
      })
      .select('id,depth')
      .single();

    if (!wrapper) return;
    parentId = wrapper.id;
  }

  const position = await nextPosition(parentId);
  const { data: textNode } = await supabase
    .from('content_nodes')
    .insert({
      course_section_id: sectionId,
      parent_id: parentId,
      node_type: 'text_block',
      title: null,
      position,
      depth: (parent?.depth ?? 0) + 1,
      flashcard_status: 'not_created',
      appendix_status: 'not_created'
    })
    .select('id')
    .single();

  if (textNode?.id) {
    const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
    const sentences = plainText.trim() ? plainText.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    await supabase.from('text_block_data').insert({
      node_id: textNode.id,
      plain_text: plainText,
      paragraphs_json: toParagraphsJson(plainText),
      char_count: plainText.length,
      word_count: words,
      sentence_count: sentences
    });
  }

  revalidatePath(`/courses/${courseId}`);
}

export async function renameNode(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const nodeId = String(formData.get('nodeId'));
  const title = String(formData.get('title'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('content_nodes').update({ title }).eq('id', nodeId);
  revalidatePath(`/courses/${courseId}`);
}

export async function updateTextBlock(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const nodeId = String(formData.get('nodeId'));
  const plainText = String(formData.get('plainText') || '');
  const supabase = await createSupabaseServerClient();

  const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
  const sentences = plainText.trim() ? plainText.split(/[.!?]+/).filter((s) => s.trim()).length : 0;

  await supabase.from('text_block_data').upsert({
    node_id: nodeId,
    plain_text: plainText,
    paragraphs_json: toParagraphsJson(plainText),
    char_count: plainText.length,
    word_count: words,
    sentence_count: sentences
  });

  revalidatePath(`/courses/${courseId}`);
}

export async function deleteNode(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const nodeId = String(formData.get('nodeId'));
  const supabase = await createSupabaseServerClient();
  await supabase.from('content_nodes').delete().eq('id', nodeId);
  revalidatePath(`/courses/${courseId}`);
}

export async function setCollapsed(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const nodeId = String(formData.get('nodeId'));
  const isCollapsed = String(formData.get('isCollapsed')) === 'true';
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;

  await supabase.from('user_node_ui_state').upsert({ user_id: data.user.id, node_id: nodeId, is_collapsed: isCollapsed });
  revalidatePath(`/courses/${courseId}`);
}


export async function setAllCollapsed(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const sectionId = String(formData.get('sectionId'));
  const isCollapsed = String(formData.get('isCollapsed')) === 'true';
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;

  const { data: headings } = await supabase
    .from('content_nodes')
    .select('id')
    .eq('course_section_id', sectionId)
    .eq('node_type', 'heading');

  if (headings?.length) {
    await supabase.from('user_node_ui_state').upsert(
      headings.map((h) => ({ user_id: auth.user!.id, node_id: h.id, is_collapsed: isCollapsed })),
      { onConflict: 'user_id,node_id' }
    );
  }
  revalidatePath(`/courses/${courseId}`);
}


export async function moveNode(formData: FormData) {
  const courseId = String(formData.get('courseId'));
  const nodeId = String(formData.get('nodeId'));
  const direction = String(formData.get('direction')) as 'up' | 'down' | 'indent' | 'outdent';
  const supabase = await createSupabaseServerClient();
  const { data: node } = await supabase.from('content_nodes').select('*').eq('id', nodeId).single();
  if (!node || node.node_type === 'root') return;

  const { data: siblings } = await supabase
    .from('content_nodes')
    .select('*')
    .eq('parent_id', node.parent_id)
    .order('position');
  if (!siblings) return;

  const index = siblings.findIndex((s) => s.id === node.id);
  if (index < 0) return;

  if (direction === 'up' || direction === 'down') {
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= siblings.length) return;
    const target = siblings[index];
    const swap = siblings[swapIndex];
    await supabase.from('content_nodes').update({ position: swap.position }).eq('id', target.id);
    await supabase.from('content_nodes').update({ position: target.position }).eq('id', swap.id);
  }

  if (direction === 'indent' && index > 0) {
    const newParent = siblings[index - 1];
    if (newParent.node_type === 'heading') {
      const { data: lastChild } = await supabase
        .from('content_nodes')
        .select('position')
        .eq('parent_id', newParent.id)
        .order('position', { ascending: false })
        .limit(1)
        .maybeSingle();
      await supabase.from('content_nodes').update({
        parent_id: newParent.id,
        depth: newParent.depth + 1,
        position: (lastChild?.position ?? 0) + 1
      }).eq('id', node.id);
    }
  }

  if (direction === 'outdent' && node.parent_id) {
    const { data: parent } = await supabase.from('content_nodes').select('*').eq('id', node.parent_id).single();
    if (!parent || parent.node_type === 'root') return;
    const { data: parentSiblings } = await supabase
      .from('content_nodes')
      .select('position')
      .eq('parent_id', parent.parent_id)
      .order('position', { ascending: false })
      .limit(1)
      .maybeSingle();
    await supabase.from('content_nodes').update({
      parent_id: parent.parent_id,
      depth: Math.max(1, parent.depth),
      position: (parentSiblings?.position ?? 0) + 1
    }).eq('id', node.id);
  }

  revalidatePath(`/courses/${courseId}`);
}
