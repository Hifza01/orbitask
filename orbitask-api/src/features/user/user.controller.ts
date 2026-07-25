import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CreateUserDto } from "src/features/auth/dto/create-user.dto";
import { UpdateUserDto } from "src/features/auth/dto/update-user.dto";
import { UserService } from "./user.service";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { userIdParamSchema } from "../auth/validations/params/user-id.param";
import { User } from "./entities/user.entity";
import { updateUserSchema } from "./validations/requests/update-user.request";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { JoiValidationPipe } from "src/cores/validators/pipes/joi-validation.pipe";
import { changePasswordSchema } from "./validations/requests/change-password.request";
import { ChangePasswordDto } from "./dto/change-password.dto";

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query: any) {
    return this.userService.findAll(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get("technician")
  findAllTechnician(@Query() query: any) {
    return this.userService.findAllTechnician(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  async findOne(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema))
    user: User,
  ) {
    return this.userService.findOne(user);
  }

  @UseGuards(JwtAuthGuard)
  @Put("change-password")
  async changePassword(
    @Body(new JoiValidationPipe(changePasswordSchema))
    changePasswordDto: ChangePasswordDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.changePassword(user, changePasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema))
    user: User,
    @Body(new JoiValidationParamPipe(updateUserSchema))
    updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(user, updateUserDto);
  }
}
