enum TaskStatusApprovalEnum {
  PENDING = 0,
  APPROVE = 1,
  REJECT = 2,
}

export const getTaskStatusApprovalEnumLabel = (
  taskStatusApprovalEnum: TaskStatusApprovalEnum,
) => {
  switch (taskStatusApprovalEnum) {
    case TaskStatusApprovalEnum.PENDING:
      return "Pending";
    case TaskStatusApprovalEnum.APPROVE:
      return "Approve";
    case TaskStatusApprovalEnum.REJECT:
      return "Reject";
    default:
      return "Unknown";
  }
};

export const getTaskStatusApprovalEnums = () => {
  const enums = Object.entries(TaskStatusApprovalEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getTaskStatusApprovalEnumLabel(+value),
      });
    }
  }
  return result;
};

export default TaskStatusApprovalEnum;
