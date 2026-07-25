import { Injectable } from "@nestjs/common";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { InjectModel } from "@nestjs/sequelize";
import { Task } from "./entities/task.entity";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { UpdateTaskStatusApprovalDto } from "./dto/update-task-status-approval.dto";
import { UpdateTaskStatusDto } from "./dto/update-task-status.dto";
import UserRoleEnum from "../user/enums/user-role.enum";
import { User } from "../user/entities/user.entity";
import { PdfHelper } from "src/cores/helpers/pdf.helper";
import TaskStatusApprovalEnum from "./enums/task-status-approval.enum";
import { Op } from "sequelize";
import { EventEmitter2 } from "@nestjs/event-emitter";
import TaskStatusEnum from "./enums/task-status.enum";
import { Cron, CronExpression } from "@nestjs/schedule";

@Injectable()
export class TaskService {
  constructor(
    @InjectModel(Task)
    private taskModel: typeof Task,
    private response: ResponseHelper,
    private sequelize: Sequelize,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(createTaskDto: CreateTaskDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const lastTask = await this.taskModel.findOne({
        order: [["code", "DESC"]],
        transaction,
      });

      let newCode = 1;
      if (lastTask && lastTask.code) {
        newCode = Number(lastTask.code) + 1;
      }
      const code = newCode.toString().padStart(4, "0");

      const dueDate = new Date(createTaskDto.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const diffTime = dueDate.getTime() - today.getTime();
      const estimatedDuration = Math.max(
        0,
        Math.ceil(diffTime / (1000 * 60 * 60 * 24)),
      );

      const techLoad = await this.taskModel.count({
        where: {
          user_id: createTaskDto.user_id,
          status: { [Op.in]: [0, 1] },
        },
        transaction,
      });

      let aiPredictionResult = 0;
      try {
        const mlResponse = await fetch("http://127.0.0.1:8000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category: createTaskDto.category,
            priority: createTaskDto.priority,
            estimated_duration_days: estimatedDuration,
            tech_load: techLoad,
          }),
        });

        if (mlResponse.ok) {
          const mlData = await mlResponse.json();
          aiPredictionResult = mlData.prediction;
        }
      } catch (mlError) {
        console.error("AI Service Offline/Error:", mlError);
      }

      const task = await this.taskModel.create(
        {
          ...createTaskDto,
          code: code,
          ai_prediction: aiPredictionResult,
        },
        { transaction },
      );

      await transaction.commit();

      return this.response.success(task, 201, "Successfully create task");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const builder = new QueryBuilderHelper(this.taskModel, query);

      builder.where({
        status_approval: 1,
      });

      const AdminRoles = [UserRoleEnum.ADMIN];
      if (!AdminRoles.includes(user.role)) {
        builder.where({
          user_id: user.id,
        });
      }
      const { count, data } = await builder.load("user").getResult();

      const result = {
        count: count,
        tasks: data,
      };
      return this.response.success(result, 200, "Successfully get tasks");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findAllPending(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.taskModel,
        query,
      )
        .where({ status_approval: 0 })
        .load("user")
        .getResult();

      const result = {
        count: count,
        tasks: data,
      };
      return this.response.success(
        result,
        200,
        "Successfully get tasks pending",
      );
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findAllApprove(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.taskModel,
        query,
      )
        .where({ status_approval: 1 })
        .load("user")
        .getResult();

      const result = {
        count: count,
        tasks: data,
      };
      return this.response.success(
        result,
        200,
        "Successfully get tasks approve",
      );
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findAllMyTasks(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.taskModel,
        query,
      )
        .where({ status_approval: 1 })
        .load("user")
        .getResult();

      const result = {
        count: count,
        tasks: data,
      };
      return this.response.success(
        result,
        200,
        "Successfully get tasks approve",
      );
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findOne(task: Task) {
    try {
      await task.reload({
        include: ["user"],
      });
      return this.response.success(task, 200, "Successfully get task");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async update(task: Task, updateTaskDto: UpdateTaskDto) {
    const transaction = await this.sequelize.transaction();
    try {
      await task.update({ ...updateTaskDto }, { transaction });
      await transaction.commit();

      return this.response.success(task, 200, "Successfully update task");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async updateStatusApproval(
    task: Task,
    updateTaskStatusApprovalDto: UpdateTaskStatusApprovalDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      await task.update({ ...updateTaskStatusApprovalDto }, { transaction });
      await transaction.commit();

      this.eventEmitter.emit("notification", ["system"], {
        user_id: task.user_id,
        task_id: task.id,
        title: "Tugas Baru Masuk 📝",
        message: `Kamu mendapatkan tugas baru #${task.code}: "${task.title}". Silakan cek detailnya untuk mulai bekerja!`,
      });

      return this.response.success(
        task,
        200,
        "Successfully update task status approval",
      );
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async updateStatus(task: Task, updateTaskStatusDto: UpdateTaskStatusDto) {
    const transaction = await this.sequelize.transaction();
    try {
      await task.update({ ...updateTaskStatusDto }, { transaction });
      await transaction.commit();

      if (updateTaskStatusDto.status === TaskStatusEnum.DONE) {
        await task.reload({
          include: [User],
        });
        const teknisiName = task.user?.username || "Teknisi";

        this.eventEmitter.emit("notification", ["system"], {
          user_id: task.approved_by,
          task_id: task.id,
          title: "Tugas Selesai",
          message: `${teknisiName} telah menandai Task #${task.code}: "${task.title}" sebagai selesai. Silakan cek hasil kerjanya.`,
        });
      }

      return this.response.success(
        task,
        200,
        "Successfully update task status",
      );
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_7AM)
  async updateStatusBacklog() {
    const transaction = await this.sequelize.transaction();
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await this.taskModel.update(
        { status: TaskStatusEnum.BACKLOG },
        {
          where: {
            status: TaskStatusEnum.TODO,
            due_date: {
              [Op.lt]: today,
            },
          },
          transaction,
        },
      );

      await transaction.commit();
    } catch (error) {
      console.log("CRON: ", error);
      await transaction.rollback();
    }
  }

  async remove(task: Task) {
    const transaction = await this.sequelize.transaction();
    try {
      await task.destroy({ transaction });
      await transaction.commit();
      return this.response.success({}, 200, "Successfully delete task");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async generateTaskReport(
    res,
    filters: { month?: string; year?: string; type?: string },
  ) {
    try {
      const { month, year, type } = filters;
      const whereClause: any = {};

      if (month && year) {
        const startDate = new Date(Number(year), Number(month) - 1, 1);

        const endDate = new Date(
          Number(year),
          Number(month),
          0,
          23,
          59,
          59,
          999,
        );

        whereClause.created_at = {
          [Op.between]: [startDate, endDate],
        };
      }

      const tasks = await this.taskModel.findAll({
        where: whereClause,
        include: ["user"],
      });

      const pdfHtml = this.taskReportHtml(tasks, filters);

      const pdf = await PdfHelper.pdf({
        html: pdfHtml,
        pdfOptions: {
          format: "A4",
          printBackground: true,
        },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=task-report-${month || "all"}-${year || "all"}.pdf`,
      );

      return res.send(pdf);
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  taskReportHtml = (
    tasks: Task[],
    filters: { month?: string; year?: string; type?: string },
  ): string => {
    const total = tasks.length;
    const approved = tasks.filter(
      (t) => t.status_approval === TaskStatusApprovalEnum.APPROVE,
    ).length;

    const rejected = tasks.filter(
      (t) => t.status_approval === TaskStatusApprovalEnum.REJECT,
    ).length;

    const pending = tasks.filter(
      (t) => t.status_approval === TaskStatusApprovalEnum.PENDING,
    ).length;

    const rows = tasks
      .map(
        (task, i) => `
    <tr>
      <td style="text-align: center;">${i + 1}</td>
      <td style="font-weight: bold; color: #EE6B42;">#${task.code}</td>
      <td>${task.title}</td>
      <td>${task.user?.username || "-"}</td>
      <td>${task.category_name}</td>
      <td>${task.priority_name}</td>
      <td>${task.status_name}</td>
      <td>${new Date(task.due_date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
    </tr>
  `,
      )
      .join("");

    let reportPeriod = "All Time";
    if (filters.month && filters.year) {
      const dateObj = new Date(Number(filters.year), Number(filters.month) - 1);
      reportPeriod = dateObj.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }

    return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { 
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
          padding: 40px; 
          color: #333;
        }
        
        .header { 
          border-bottom: 2px solid #EFEDEC; 
          padding-bottom: 20px; 
          margin-bottom: 30px; 
        }
        .header h1 { 
          margin: 0; 
          font-size: 28px; 
          color: #111; 
          text-transform: uppercase; 
          letter-spacing: 1px;
        }
        .header p { 
          margin: 5px 0 0; 
          font-size: 14px; 
          color: #666; 
        }

        /* SUMMARY CARDS */
        .summary-wrapper { 
          display: table; 
          width: 100%; 
          margin-bottom: 30px; 
          border-spacing: 10px;
        }
        .summary-card { 
          display: table-cell; 
          background: #F8F6F5; 
          border: 1px solid #EFEDEC; 
          border-radius: 8px; 
          padding: 20px; 
          text-align: center; 
          width: 25%;
        }
        .summary-card span { 
          display: block; 
          font-size: 11px; 
          color: #666; 
          text-transform: uppercase; 
          font-weight: bold; 
          letter-spacing: 1px;
        }
        .summary-card strong { 
          display: block; 
          font-size: 24px; 
          color: #111; 
          margin-top: 8px; 
        }

        table { 
          width: 100%; 
          border-collapse: collapse; 
          font-size: 12px; 
        }
        th { 
          background-color: #373737; 
          color: #ffffff; 
          text-align: left; 
          padding: 12px 10px; 
          font-weight: 600; 
          text-transform: uppercase; 
          font-size: 10px;
          letter-spacing: 0.5px;
        }
        th:first-child { border-top-left-radius: 8px; text-align: center; }
        th:last-child { border-top-right-radius: 8px; }
        
        td { 
          padding: 12px 10px; 
          border-bottom: 1px solid #EFEDEC; 
          color: #444;
        }
        tbody tr:nth-child(even) { background-color: #F8F6F5; }
        
        .footer {
          margin-top: 50px;
          text-align: center;
          font-size: 10px;
          color: #999;
          border-top: 1px solid #EFEDEC;
          padding-top: 15px;
        }
      </style>
    </head>

    <body>
      <div class="header">
        <h1>Orbitask System Report</h1>
        <p><strong>Report Period:</strong> ${reportPeriod}</p>
        <p>Generated on: ${new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <!-- Card Summary Menggunakan Display Table untuk PDF Generator -->
      <div class="summary-wrapper">
        <div class="summary-card">
          <span>Total Tasks</span>
          <strong>${total}</strong>
        </div>
        <div class="summary-card">
          <span>Approved</span>
          <strong style="color: #2F9E5E;">${approved}</strong>
        </div>
        <div class="summary-card">
          <span>Rejected</span>
          <strong style="color: #E53935;">${rejected}</strong>
        </div>
        <div class="summary-card">
          <span>Pending</span>
          <strong style="color: #FCD408;">${pending}</strong>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th width="5%">No</th>
            <th width="10%">Code</th>
            <th width="20%">Title</th>
            <th width="15%">Technician</th>
            <th width="15%">Category</th>
            <th width="10%">Priority</th>
            <th width="10%">Status</th>
            <th width="15%">Due Date</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>

      <div class="footer">
        <p>This document is automatically generated by Orbitask System. Do not reply to this document.</p>
      </div>
    </body>
  </html>
  `;
  };
}
