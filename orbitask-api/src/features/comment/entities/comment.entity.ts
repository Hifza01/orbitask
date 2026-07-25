import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import type { TypeWrapper } from "src/cores/helpers/type-wrapper";
import { Task } from "src/features/task/entities/task.entity";
import { User } from "src/features/user/entities/user.entity";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "comments",
  modelName: "comments",
})
export class Comment extends Model {
  @ForeignKey(() => Task)
  @Column({ type: DataType.BIGINT, allowNull: false })
  task_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: false })
  user_id: number;

  @Column({ type: DataType.TEXT, allowNull: false })
  content: string;

  @BelongsTo(() => Task)
  task: TypeWrapper<Task>;

  @BelongsTo(() => User)
  user: TypeWrapper<User>;
}
