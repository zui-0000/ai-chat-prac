import { os } from "~/mocks/utils/orpcImplementer";

import { addMessage } from "../data";

export const handler = os.message.create.handler(({ input }) => addMessage(input.text));
