enum TaskPriorityEnum {
  LOW = 0,
  MEDIUM = 1,
  HIGH = 2,
}

export const getTaskPriorityEnumLabel = (
  taskPriorityEnum: TaskPriorityEnum,
) => {
  switch (taskPriorityEnum) {
    case TaskPriorityEnum.LOW:
      return "Low";
    case TaskPriorityEnum.MEDIUM:
      return "Medium";
    case TaskPriorityEnum.HIGH:
      return "High";
    default:
      return "Unknown";
  }
};

export const getTaskPriorityEnums = () => {
  const enums = Object.entries(TaskPriorityEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getTaskPriorityEnumLabel(+value),
      });
    }
  }
  return result;
};

export default TaskPriorityEnum;
