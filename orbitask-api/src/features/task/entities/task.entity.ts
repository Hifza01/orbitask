import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from "sequelize-typescript";
import type { TypeWrapper } from "src/cores/helpers/type-wrapper";
import { Comment } from "src/features/comment/entities/comment.entity";
import { User } from "src/features/user/entities/user.entity";
import { getTaskCategoryEnumLabel } from "../enums/task-category.enum";
import { getTaskStatusEnumLabel } from "../enums/task-status.enum";
import { getTaskPriorityEnumLabel } from "../enums/task-priority.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "tasks",
  modelName: "tasks",
})
export class Task extends Model {
  @Column({ type: DataType.INTEGER, allowNull: false })
  code: number;

  @Column({ type: DataType.STRING, allowNull: false })
  title: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: false })
  user_id: number;

  @Column({ type: DataType.TINYINT, allowNull: false })
  category: number;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getTaskCategoryEnumLabel(+this.getDataValue("category"));
    },
  })
  category_name: string;

  @Column({ type: DataType.TINYINT, allowNull: true })
  status: number;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getTaskStatusEnumLabel(+this.getDataValue("status"));
    },
  })
  status_name: string;

  @Column({ type: DataType.TINYINT, allowNull: false, defaultValue: 0 })
  status_approval: number;

  @Column({ type: DataType.TINYINT, allowNull: false })
  priority: number;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getTaskPriorityEnumLabel(+this.getDataValue("priority"));
    },
  })
  priority_name: string;

  @Column({ type: DataType.DATE, allowNull: false })
  due_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  start_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  end_date: Date;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: true })
  approved_by: number;

  @Column({ type: DataType.DATE, allowNull: true })
  approved_at: Date;

  @Column({ type: DataType.INTEGER, allowNull: true, defaultValue: 0 })
  ai_prediction: number;

  @Column({ type: DataType.STRING, allowNull: true })
  reported_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  reported_by: string;

  @HasMany(() => Comment)
  comments: TypeWrapper<Comment[]>;

  @BelongsTo(() => User)
  user: TypeWrapper<User>;
}
