import { os } from "~/mocks/utils/orpcImplementer";

import { listMessages } from "../data";

export const handler = os.message.list.handler(() => listMessages());
