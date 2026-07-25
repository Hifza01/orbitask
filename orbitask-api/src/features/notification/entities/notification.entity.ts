import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Task } from "src/features/task/entities/task.entity";
import { User } from "src/features/user/entities/user.entity";

@Table({
  tableName: "notifications",
  timestamps: true,
  modelName: "notifications",
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class Notification extends Model {
  @ForeignKey(() => Task)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  task_id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  user_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  message: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  is_read: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updated_at: Date;

  @BelongsTo(() => Task, "task_id")
  task: Task;

  @BelongsTo(() => User, "user_id")
  user: User;
}
