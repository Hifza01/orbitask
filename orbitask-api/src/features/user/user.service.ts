import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { CreateUserDto } from "src/features/auth/dto/create-user.dto";
import { UpdateUserDto } from "src/features/auth/dto/update-user.dto";
import { User } from "./entities/user.entity";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { Sequelize } from "sequelize-typescript";
import { ChangePasswordDto } from "./dto/change-password.dto";
import UserRoleEnum from "./enums/user-role.enum";

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly response: ResponseHelper,
    private readonly sequelize: Sequelize,
  ) {}

  async findAll(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.userModel,
        query,
      ).getResult();

      const result = {
        count: count,
        users: data,
      };
      return this.response.success(result, 200, "Successfully get users");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findAllTechnician(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.userModel,
        query,
      )
        .where({role: UserRoleEnum.USER})
        .getResult();

      const result = {
        count: count,
        users: data,
      };
      return this.response.success(result, 200, "Successfully get technicians");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findOne(user: User) {
    try {
      return this.response.success(user, 200, "Successfully get user");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async update(user: User, updateUserDto: UpdateUserDto) {
    const transaction = await this.sequelize.transaction();
    try {
      await user.update(updateUserDto, { transaction });
      await transaction.commit();
      return this.response.success({ user }, 200, "Successfully updated user");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async changePassword(user: User, changePasswordDto: ChangePasswordDto) {
    const transaction = await this.sequelize.transaction();
    try {
      await user.reload({ attributes: { include: ["password"] } });

      const isValid = await Bun.password.verify(
        changePasswordDto.old_password,
        user.password.replace(/\$2y\$|\$2a\$/, "$2b$"),
      );

      if (!isValid) {
        return this.response.fail("Invalid old password", 400);
      }

      changePasswordDto.new_password = await Bun.password.hash(
        changePasswordDto.new_password,
        {
          algorithm: "bcrypt",
          cost: 10,
        },
      );

      await user.update(
        { password: changePasswordDto.new_password },
        { transaction },
      );
      await transaction.commit();
      return this.response.success(user, 200, "Successfully change password");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }
}
