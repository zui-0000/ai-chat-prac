type SendablePrompt = {
  value: string;
  isResponding: boolean;
};

export const isSendablePrompt = ({ value, isResponding }: SendablePrompt) =>
  !isResponding && value.trim() !== "";
