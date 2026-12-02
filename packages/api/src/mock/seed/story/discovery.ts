// The second completed call: technical discovery with Lena and Tom, four days ago. Tickets created
// from this call quote it, so the transcript lives here beside them.

export const DISCOVERY_CALL_ID = "call-blue-harbor-discovery";

type Line = { n: number; speaker: "client" | "rep"; name: string; atSec: number; text: string };

export const DISCOVERY_TRANSCRIPT: Line[] = [
  {
    n: 1,
    speaker: "rep",
    name: "Rafael Costa",
    atSec: 48,
    text: "Walk us through how a carrier confirmation reaches SAP today.",
  },
  {
    n: 2,
    speaker: "client",
    name: "Lena Hoff",
    atSec: 80,
    text: "The portal writes a batch file every night and a script loads it into SAP. If a file is malformed, nobody knows until morning.",
  },
  {
    n: 3,
    speaker: "client",
    name: "Tom Reyes",
    atSec: 185,
    text: "That is the two people. They fix the rejected lines by hand, and it is worst in peak weeks.",
  },
  {
    n: 4,
    speaker: "rep",
    name: "Sam Okafor",
    atSec: 330,
    text: "What does good look like for you in a year?",
  },
  {
    n: 5,
    speaker: "client",
    name: "Lena Hoff",
    atSec: 370,
    text: "One integration layer on Azure, observable, with an owner for every connection. Have you done that for another carrier?",
  },
  {
    n: 6,
    speaker: "rep",
    name: "Rafael Costa",
    atSec: 524,
    text: "We would build the carrier connector first, then the SAP side, then reporting.",
  },
  {
    n: 7,
    speaker: "client",
    name: "Lena Hoff",
    atSec: 570,
    text: "Can you send an architecture diagram before we talk about dates? I do not want slides.",
  },
  {
    n: 8,
    speaker: "client",
    name: "Lena Hoff",
    atSec: 655,
    text: "The S/4HANA programme freezes SAP interfaces for six weeks around cutover. Anything touching SAP has to fit around that.",
  },
  {
    n: 9,
    speaker: "client",
    name: "Tom Reyes",
    atSec: 761,
    text: "We have a pilot site in Baltimore. Can we start there, and can I see it running before peak season?",
  },
  {
    n: 10,
    speaker: "client",
    name: "Lena Hoff",
    atSec: 842,
    text: "Our security team will send you a questionnaire. Their review takes about two weeks.",
  },
  {
    n: 11,
    speaker: "client",
    name: "Tom Reyes",
    atSec: 925,
    text: "Nadia will ask who processes the data. A one-pager would help.",
  },
  {
    n: 12,
    speaker: "client",
    name: "Tom Reyes",
    atSec: 980,
    text: "Nadia will want a number. Roughly what does the first phase cost?",
  },
  {
    n: 13,
    speaker: "rep",
    name: "Sam Okafor",
    atSec: 1025,
    text: "I will send a range once Rafael has sized it, and we can book a review with Nadia and Hannah.",
  },
  {
    n: 14,
    speaker: "client",
    name: "Tom Reyes",
    atSec: 1180,
    text: "And please send me the integration timeline. I promised Lena.",
  },
];

export const discoverySegmentId = (n: number) => `${DISCOVERY_CALL_ID}-s${n}`;
export const discoveryLine = (n: number) => {
  const line = DISCOVERY_TRANSCRIPT.find((l) => l.n === n);
  if (!line) throw new Error(`No discovery line ${n}`);
  return line;
};
