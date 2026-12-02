import { callHandlers } from "./calls";
import { copilotHandlers } from "./copilot";
import { dealHandlers } from "./deals";
import { draftHandlers } from "./drafts";
import { knowledgeHandlers } from "./knowledge";
import { myDayHandlers } from "./myday";
import { notificationHandlers } from "./notifications";
import { reportHandlers } from "./reports";
import { sessionHandlers } from "./session";
import { storyHandlers } from "./story";
import { teamHandlers } from "./team";

export const handlers = [
  ...sessionHandlers,
  ...myDayHandlers,
  ...dealHandlers,
  ...draftHandlers,
  ...teamHandlers,
  ...callHandlers,
  ...knowledgeHandlers,
  ...reportHandlers,
  ...notificationHandlers,
  ...copilotHandlers,
  ...storyHandlers,
];

export { answerQuestion, HOLDING_LINE } from "./knowledge";
export { USER_HEADER } from "./shared";
