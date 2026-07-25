enum TaskStatusEnum {
  TODO = 0,
  IN_PROGRESS = 1,
  DONE = 2,
  BACKLOG = 3,
}

export const getTaskStatusEnumLabel = (taskStatusEnum: TaskStatusEnum) => {
  switch (taskStatusEnum) {
    case TaskStatusEnum.TODO:
      return "Todo";
    case TaskStatusEnum.IN_PROGRESS:
      return "InProgress";
    case TaskStatusEnum.DONE:
      return "Done";
    case TaskStatusEnum.BACKLOG:
      return "Backlog";
    default:
      return "Unknown";
  }
};

export const getTaskStatusEnums = () => {
  const enums = Object.entries(TaskStatusEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getTaskStatusEnumLabel(+value),
      });
    }
  }
  return result;
};

export default TaskStatusEnum;
