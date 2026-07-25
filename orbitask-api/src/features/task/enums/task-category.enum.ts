enum TaskCategoryEnum {
  INSTALLATION = 0,
  MAINTENANCE = 1,
  UPGRADE = 2,
}

export const getTaskCategoryEnumLabel = (
  taskCategoryEnum: TaskCategoryEnum,
) => {
  switch (taskCategoryEnum) {
    case TaskCategoryEnum.INSTALLATION:
      return "Installation";
    case TaskCategoryEnum.MAINTENANCE:
      return "Maintenance";
    case TaskCategoryEnum.UPGRADE:
      return "Upgrade";
    default:
      return "Unknown";
  }
};

export const getTaskCategoryEnums = () => {
  const enums = Object.entries(TaskCategoryEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getTaskCategoryEnumLabel(+value),
      });
    }
  }
  return result;
};

export default TaskCategoryEnum;
