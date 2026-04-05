export type UUID = string;

export type Course = {
  id: UUID;
  workspace_id: UUID;
  title: string;
  description: string | null;
};

export type CourseSection = {
  id: UUID;
  course_id: UUID;
  title: string;
  position: number;
};

export type ContentNodeType = 'root' | 'heading' | 'text_block';

export type ContentNode = {
  id: UUID;
  course_section_id: UUID;
  parent_id: UUID | null;
  node_type: ContentNodeType;
  title: string | null;
  position: number;
  depth: number;
  flashcard_status: string;
  appendix_status: string;
};
