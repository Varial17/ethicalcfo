export type TaskRow = {
  task_id: string;
  task_name: string;
  task_content: string | null;
  status: string | null;
  is_done: boolean;
  priority: number | null;
  due_date: string | null;
  start_date: string | null;
  date_created: string | null;
  list_name: string | null;
  space_name: string | null;
  home_location: string | null;
  parent_id: string | null;
  time_estimated: number | null;
  time_spent: number | null;
  task_link: string | null;
  imported_at?: string;
};

export type TaskWithAssignees = TaskRow & {
  assignees: string[];
};

export type ImportResult = {
  totalRows: number;
  inserted: number;
  errors: Array<{ row: number; reason: string }>;
};
