export class CreateTaskDto {
  title: string;
  description: string;
  user_id: number;
  category: number;
  priority: number;
  due_date: Date;
  reported_address: string;
  reported_by: string;
}
