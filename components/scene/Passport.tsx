"use client";

import { Check, FileText, Globe, Phone } from 'lucide-react';
import { useRef } from 'react';
import { useFollow } from './follow';
import { useTurn } from './turn';
import css from './passport.module.css';

export type PassportProps = {
  /** how many steps are finished */
  stage: 0 | 1 | 2 | 3;
  /** the name to show on the first stamp, or null */
  country: string | null;
  /** the kind of visa to show on the second stamp, such as "Work", or null */
  kind: string | null;
  /** true only when the request is really saved: puts the tick with "Sent" */
  sent: boolean;
  labels: { title: string; example: string; where: string; what: string; reach: string; sent: string };
  /** The id of the form this passport belongs to. On phones and tablets a slim strip stays under the menu while the visitor is in it. */
  along: string;
  className?: string;
};

/**
 * The gold letters of the cover, as outlines, so they look the same in every language and need no font:
 * የኢትዮጵያ ፌዴራላዊ / ዴሞክራሲያዊ ሪፐብሊክ / FEDERAL DEMOCRATIC / REPUBLIC OF ETHIOPIA, and below ፓስፖርት / PASSPORT.
 * They come from the font Abyssinica SIL 2.200 (SIL Open Font License), made narrower and a little heavier, as pressed foil is.
 * Each line: where it stands, how much heavier, and the outline. To make them again: redesign/wave2/pictures/passport-cover/.
 */
const LETTERS: [place: string, heavy: number, outline: string][] = [
  ['translate(329 107) scale(0.3395)', 3.8, 'M66-107q0 11-6 19q-5 9-13 14q-8 4-17 6q3 8 4 16q2 9 2 19q0 14 1 20q1 6 4 6v3q-3 0-7 1q-4 1-8 2q-4 1-6 1q-2 0-4-2q-3-1-3-4q0-3 0-6q0-3 0-6q0-14-1-23q-1-9-3-15q-2-6-4-11q-2-5-3-11q-2-5-2-12q0-10 4-18q4-8 10-12q6-5 14-8q8-2 16-2q10 0 16 6q6 5 6 17zm-23-3q0-4-1-8q-2-4-6-4q-3 0-6 3q-3 3-6 9q-2 6-2 14q0 6 1 11q1 5 4 11q5-4 9-10q3-5 5-12q2-8 2-14zm172 116q-4 2-8 3q-4 1-8 1q-3 0-7-2q-4-1-6-4q-3-3-4-8l-26 4q-1 0-2 0q0 0-1 0q-2 0-3 0q-1-1-3-3q-1-1-2-4q-1-3-2-9q-1-7-3-20l-1-6q-1-8-3-12q-2-3-6-4q-4-2-11-2q-1 3-3 9q-3 6-6 13q-2 8-4 14q-1 7-1 10q0 3 1 6q1 2 4 2l-1 3l-17 3q-2 0-4 0q-10 0-10-12q0-4 1-8q1-5 2-8q5-17 14-34q9-16 19-29l-18 3l-2-32q0-3-1-6q-1-2-4-2v-3l20-5q2-1 3-1q6 0 6 7l1 31l24-5q-5 9-11 18q-5 9-9 18l18-6q1 0 3 0q2-1 4-1q6 0 10 9q3 9 5 24q1 15 3 24q1 9 5 9q2 0 5-1q4-1 6-1q2-5 6-7q4-3 8-4q5-1 9-1q2 0 3 0q2 0 4 1q-1 2-2 6q-2 4-2 7q0 4 2 8q2 4 5 7zm129-72q-2 2-5 4q-3 1-6 1q-16 0-16-20q0 0 0-1q0 0 0-1l-17 1l-6 50q-1 3-2 6q0 4 0 7q0 3 1 7q1 3 4 4v4l-16 3q-1 1-3 1q-1 0-2 0q-5 0-6-3q-2-3-2-9q0-2 0-5q0-3 1-5l7-58l-19 2q0 7-3 13q-3 6-8 10q-4 4-10 4q-2 0-4-1q-3 0-4-2q3-3 4-8q1-5 1-9q0-3-1-6q0-3 0-6l45-4q0-4 1-9q1-6 2-11q0-5 0-8q0-4-3-7q-3-3-7-4q-6 5-15 5q-2 0-5-1q-2 0-4-1q3-2 4-5q1-4 1-7q0-3-1-7q0-4-3-6q3-1 7-2q4 0 7 0q4 0 8 0q4 1 7 4q2 2 2 8q0 3-2 6q-1 2-3 4q4 0 9 0q4-1 8-2q4 0 6 0q5 0 6 2q2 3 2 8q0 2 0 8q-1 6-2 12q-1 7-1 11l41-3q-1 2-1 5q0 3 0 6q0 2 0 5q0 3 1 6q1 3 2 4zm111-6q-3 4-7 4q-3 1-7 1q-10 0-13-6q-2-6-3-15l-11 2q-5 8-14 12q-8 5-16 6q3 8 4 16q2 9 2 19q0 3 0 5q0 3 0 6q0 7 1 11q1 4 4 4v3q-3 0-7 1q-3 1-7 2q-4 1-7 1q-2 0-4-2q-3-1-3-4q0-3 0-6q0-3 0-6q0-7-1-14q0-8-1-14q-1-7-3-11q-1-4-3-9q-2-6-3-12q-2-6-2-12q0-10 4-18q4-8 10-12q6-5 14-8q8-2 16-2q10 0 16 6q6 5 6 17q0 7-2 12l36-5q-2 3-2 8q-1 4-1 7q0 1 1 4q0 3 1 6q1 3 2 3zm-58-38q0-4-1-8q-2-4-6-4q-5 0-8 5q-3 5-4 11q-2 6-2 10q0 6 1 11q1 5 4 11q5-4 9-10q3-5 5-12q2-8 2-14zm179 28q-3 3-7 4q-4 1-8 1q-7 0-12-5q-5-4-4-13l-7 1q0 8-4 14q-3 6-8 12q-4 5-6 8q-1 2-2 3q0 1-1 1q-1 1-3 4q4 0 8 0q4 0 8 0q7 0 10 4q3 4 4 10q2 7 2 13q1 7 2 13q0 6 4 6q1 0 1-1v3q-3 0-7 2q-4 1-8 2q-4 0-7 0q-5 0-7-6q-1-6-2-19q-1-8-3-13q-2-6-11-7q-6 9-10 14q-4 5-5 9q-1 3-1 5q0 5 2 7q1 1 5 2v3l-16 2q-2 0-3 0q-1 0-3 0q-4 0-7-2q-3-2-3-8q0-5 2-11q2-5 7-12q5-8 14-18q3-4 6-8q2-3 5-6q-4 0-7 0q-4 1-8 1q-7 0-10-5q-3-5-3-12q0-26 22-33v-17q0-2-1-4q0-2-2-2v-3l18-4q2 0 3 0q5 0 5 5l-1 23q7 1 13 5q6 3 7 12l34-6q-1 3-1 6q-1 4-1 7q0 4 2 7q2 4 5 6zm-62-16q0-4-2-8q-1-3-6-3q-4 0-6 3q-3 3-4 8q-1 4-1 8q0 7 3 10q2 4 8 5q4-5 6-11q2-5 2-12zm164-11q0 11-4 17q-4 7-10 11q-7 4-14 5q-8 2-16 3q2 11 6 23q4 12 9 23l-34 13q1 2 1 4q0 2 0 3q0 6-4 11q-3 4-8 6q-6 2-10 2q-2 0-4 0q-1-1-2-2q1-3 2-6q0-3 0-6q0-4-1-8q-1-4-1-8q3-2 7-4q4-1 8-1q2 0 5 1q3 0 4 2l15-5q-4-9-8-20q-4-11-7-22q-3-11-3-21q0-12 5-20q4-8 11-14q7-5 15-8q9-2 17-2q9 0 15 6q6 7 6 17zm-22-5q0-4-1-7q-1-3-5-3q-5 0-8 4q-4 5-6 12q-2 7-2 14q-1 7-1 13q6-2 11-7q5-6 8-12q4-7 4-14zm240 101q0 7-3 12q-3 5-8 7q-5 2-11 2q-2 0-4 0q-1 0-3 0q-3 0-6 2q-3 1-10 1q-7 0-11-3q-5-4-5-13q0-3 1-5q0-2 1-4q-9 1-17 2q-9 2-17 5q-5 1-10 4q-5 3-10 3q-6 0-9-3q-3-3-4-8q-2-5-2-11q0-10 6-21q6-11 18-26q12-14 18-24q6-10 6-17q0-2-1-4q-1-2-2-2v-5q5-1 11-2q7-1 12-1q2 0 4 3q1 3 1 5q0 9-3 17q-4 8-10 15q-5 7-11 14q-4 4-8 9q-4 5-7 9q4-1 8-2q4 0 8 0q7 0 12 4q4 3 4 12q0 4-1 9q-1 5-3 8h10q3-6 9-7q6-2 12-2q3 0 7 0q3 0 7 0q5 0 10 1q5 1 8 5q3 4 3 11zm-22-2q0-4-2-7q-1-3-4-3q-4 0-6 3q-2 3-3 8q-1 4-1 8q0 3 2 6q1 3 4 3q4 0 6-3q2-3 3-7q1-4 1-8zm-66-17q0-6-2-10q-1-3-5-3q-3 0-5 3q-2 4-2 8q-1 4-1 7q0 7 1 11q2 3 6 3q3 0 5-3q2-4 3-8q0-5 0-8zm238 11q0 9-5 15q-5 7-13 7q-1 0-2 0q-1 0-3 0q-3 0-5 1q-3 1-6 2q-3 1-8 1q-6 0-9-3q-3-3-4-8q-1-5-1-11q0-3 0-7q1-3 2-5q-6-2-12-3q-6 0-13 0q-6 0-13 1q-6 1-12 4q0 1 0 3q1 2 1 4q0 6-3 10q-4 5-9 8q-5 2-10 2q0 0-3 0q-2 0-4-1q-3-1-3-2q2 0 3-3q2-3 2-6q1-4 1-7q0-4-2-8l32-10q-10-15-14-27q-4-12-4-25q0-11 4-19q4-8 11-14q8-5 16-8q9-2 17-2q10 0 15 3q4 3 4 15q0 10-4 17q-4 7-10 12q-6 5-13 8q-7 3-15 3q2 6 4 10q2 5 5 10q5 6 9 10q4 3 9 4q5 2 12 2h2q3 0 6-1q3-1 5-2q7-1 15-1q7 0 13 2q5 1 8 6q4 4 4 13zm-74-92q0-3-2-7q-1-4-5-4q-4 0-7 4q-3 4-4 10q-2 5-2 9q0 5 0 9q1 5 1 10q9-3 14-12q5-8 5-19zm52 88q0-4-2-7q-1-4-6-4q-2 0-4 6q-1 6-1 13q0 3 1 7q1 3 4 4q1 0 2 0q0 1 1 1q3 0 4-5q1-6 1-15zm153-8q-2 2-5 3q-4 0-6 0q-8 0-12-4q-5-5-5-16q-9 1-13 5q-4 4-5 14q0 4 0 8q0 4 0 8l-33 12q-8 3-16 3q-9 0-16-6q-7-7-7-19q0-9 4-17q4-9 10-16q6-8 13-15q7-7 13-13q6-6 9-12q4-7 4-13q0-2 0-3q-1-2-2-2v-4l19-4q2 0 5 0q3 0 4 3q1 3 1 7q0 8-4 15q-4 7-9 13q-6 7-12 14q-7 6-13 13q-6 7-10 15q-4 8-4 17q0 10 5 12q5 2 13 2q0-15 5-23q5-9 14-14q9-4 20-7q7-1 14-2q7-1 14-2q0 7 1 15q1 7 4 13zm90 29l-17 4q-1 0-2 0q-6 0-8-10q-1-9-1-26q0-6-1-12q0-5 0-11q-1-7-3-15q-2-8-6-14q-8 9-11 19q-2 10-2 22q0 2 0 4q1 2 2 3v2l-15 4q-2 0-3 0q-6 0-8-5q-1-5-1-10q0-11 3-22q4-11 10-20q6-9 14-15l-7-15l22-9l8 22q8 6 12 16q4 9 6 20q2 11 2 22q0 11 0 20q0 10 1 16q2 6 5 7zm117-96q0 10-4 18q-5 7-12 12q-8 4-16 4q-3 0-5 0q-2 0-4-1l-4 54q0 1 0 3q0 1 2 1q2 0 5-1q2 0 4 0q2-5 6-8q4-2 8-3q5-1 9-1q2 0 3 0q2 0 3 1q-2 2-3 5q0 3 0 5q0 6 2 10q1 4 6 7q-4 3-8 4q-5 2-10 2q-7 0-11-3q-4-3-5-12q-6 1-13 2q-7 1-12 1q-5 0-7-2q-3-2-3-8q0-2 1-5q0-3 0-5l3-44q-4 3-8 5q-4 2-9 2q-11 0-16-7q-5-8-5-20q0-11 5-19q4-8 12-13q7-5 16-7q9-2 17-2q8 0 15-3q8-2 15-2q11 0 17 9q6 9 6 21zm-24-6q0-5-2-10q-2-4-8-4q-1 0-2 0q-1 0-2 0l-3 46q3 1 6 1q3 0 5-4q3-4 4-10q1-6 2-11q0-5 0-8zm-37-12q-7 1-11 7q-4 6-5 13q-1 8-1 15q0 3 0 6q1 3 2 6q1 3 4 3q2 0 4-1q2-1 4-2z'],
  ['translate(329 166) scale(0.3395)', 3.8, 'M126-21q0 9-4 15q-5 7-13 7q-1 0-2 0q-1 0-2 0q-3 0-5 1q-3 1-6 2q-2 1-7 1q-6 0-9-3q-2-3-3-8q-1-5-1-11q0-3 0-7q1-3 2-5q-6-2-12-3q-5 0-11 0q-6 0-12 1q-6 1-11 4q0 1 0 3q0 2 0 4q0 6-3 10q-3 5-7 8q-5 2-10 2q-1 0-3 0q-2 0-4-1q-2-1-3-2q3 0 4-3q1-3 2-6q0-4 0-7q0-4-2-8l30-10q-10-15-14-27q-3-12-3-25q0-11 4-19q4-8 11-14q6-5 14-8q8-2 16-2q9 0 13 3q4 3 4 15q0 10-3 17q-4 7-10 12q-5 5-12 8q-7 3-13 3q1 6 3 10q2 5 5 10q4 6 8 10q4 3 9 4q4 2 11 2h2q2 0 5-1q3-1 5-2q6-1 14-1q6 0 11 2q6 1 9 6q3 4 3 13zm-69-92q0-3-1-7q-2-4-5-4q-4 0-7 4q-3 4-4 10q-1 5-1 9q0 5 0 9q0 5 1 10q8-3 12-12q5-8 5-19zm49 88q0-4-2-7q-1-4-5-4q-3 0-5 6q-1 6-1 13q0 3 1 7q1 3 4 4q1 0 2 0q0 1 1 1q2 0 3-5q2-6 2-15zm152-72q0 8-3 15q-3 6-8 10q-1 1-3 2q-2 0-3 0q-2 0-3 0q-2 0-4 0q-3 0-6 2q-4 3-8 6q-3 2-6 2q-5 0-7-4q-2-5-2-12q-1-10-1-20q-1-11-1-21h-6l-13 95q-1 2-1 5q0 3 0 5q0 4 3 5v3q-3 1-7 2q-4 1-7 2q-4 0-5 0q-4 0-5-3q-2-3-2-7q0-4 1-7l6-46q-5 2-11 3q-5 1-11 1q-7 0-9-4q-3-4-3-13q0-4 1-8q0-5 1-8q5-16 15-22q9-7 22-8q6-1 13-2q7 0 14-1q5 0 9-1q5 0 10 0q2 0 4 0q1 1 3 1q1 0 3-1q2-1 3-2q4-2 9-2q6 0 10 6q4 5 6 12q2 8 2 15zm-21 8q0-4 0-9q0-5-1-10q-1-5-4-8q-2-3-7-3q-2 0-3 1q0 8 0 17q1 9 2 17q1 4 2 6q1 3 4 3q3 0 4-3q2-2 2-5q1-3 1-6zm-62-26q-1-1-2-1q-4 0-7 4q-4 3-6 8q-2 5-3 9q-2 6-2 12q0 6 3 9q2 4 7 4q2 0 4-1zm174 42q0 10-1 19q-2 10-4 20q-1 10-1 20q0 2 0 4q0 2 2 2v4l-16 2q-1 0-3 0q-1 1-2 1q-2 0-3-2q-1-2-1-6q0-7 1-16q1-9 3-19q1-11 2-20q1-10 1-16q0-7-3-12q-2-5-8-5q-6 0-11 5q-5 5-7 12q-3 7-5 13h10l-10 41q0 1-1 4q0 2 0 5q-1 3-1 3q0 4 1 6q0 1 2 2v2l-16 4q-1 0-2 0q0 0-1 0q-4 0-5-4q-1-3-1-8q0-13 4-26q4-14 11-25h-15q3-15 12-25q-2 0-5 0q-2 0-4 0q-3 1-4 1q-2 0-2-1q-1-1-1-5q0-8 1-16q0-8 0-15q0-3-1-6q-1-2-4-2v-3l20-7q1 0 2 0q3 0 4 2q1 2 1 5q0 10 0 21q0 10-1 20q8-6 17-8q10-3 19-3q14 0 20 7q6 8 6 25zm118 40q-1 2-5 3q-3 0-5 0q-7 0-11-4q-5-5-5-16q-8 1-11 5q-4 4-5 14q-1 4-1 8q0 4 0 8l-30 12q-7 3-15 3q-9 0-15-6q-6-7-6-19q0-9 4-17q3-9 8-16q6-8 12-15q7-7 12-13q6-6 10-12q3-7 3-13q0-2-1-3q0-2-1-2v-4l17-4q2 0 5 0q3 0 4 3q1 3 1 7q0 8-4 15q-3 7-8 13q-6 7-12 14q-6 6-12 13q-5 7-8 15q-4 8-4 17q0 10 4 12q5 2 12 2q1-15 6-23q4-9 12-14q8-4 18-7q7-1 14-2q6-1 13-2q0 7 1 15q0 7 3 13zm123 39q-4 2-8 4q-4 2-8 2q-5 0-9-4q-4-5-4-12l-25 4q-1 0-2 0q0 0-1 0q-5 0-6-3q-1-3-1-8q0-9 0-19q1-9 1-18q0-9 0-16q0-4 0-8q0-4 0-8q0-4-1-10q-1-5-3-8q-2-4-7-4q-5 0-8 4q-3 3-4 8q-2 6-3 12q-1 6-1 10q-1 7-1 14q0 7 0 14q0 3 0 7q0 4 0 9q0 5 1 9q0 4 1 6q1 1 2 1q1 1 2 2v2l-17 4q-1 0-2 0q-1 0-2 0q-2 0-3-2q-2-2-3-6q0-4 0-9q-1-5-1-9q0-4 0-6q0-12 1-24q0-11 2-20q3-10 9-18q6-7 17-11v-18q0-3-2-5q-1-1-3-2v-2l20-5q0 0 1-1q1 0 1 0q3 0 4 2q1 2 1 5v23q9 2 14 7q4 5 5 13q1 8 1 18q0 14 0 28q0 14 0 28q0 2 0 3q1 1 3 1q3 0 5 0q3-1 5-1q4-7 9-9q5-2 12-2q3 0 6 0q-1 3-2 6q-1 4-1 7q0 5 1 9q2 3 4 6zm93-115q0 11-4 17q-4 7-10 11q-6 4-13 5q-7 2-14 3q2 11 6 23q3 12 8 23l-31 13q0 2 1 4q0 2 0 3q0 6-4 11q-3 4-8 6q-5 2-9 2q-2 0-3 0q-2-1-3-2q1-3 1-6q1-3 1-6q0-4-1-8q0-4-1-8q3-2 7-4q4-1 7-1q2 0 5 1q3 0 4 2l13-5q-4-9-7-20q-4-11-6-22q-3-11-3-21q0-12 4-20q4-8 11-14q6-5 14-8q8-2 16-2q8 0 14 6q5 7 5 17zm-20-5q0-4-1-7q-1-3-5-3q-4 0-7 4q-4 5-6 12q-2 7-2 14q-1 7-1 13q6-2 11-7q5-6 8-12q3-7 3-14zm121 14q0 10-4 18q-4 7-11 12q-7 4-15 4q-2 0-4 0q-2 0-4-1l-4 54q0 1 0 3q1 1 2 1q2 0 4-1q3 0 5 0q2-5 5-8q4-2 8-3q5-1 8-1q2 0 4 0q1 0 2 1q-2 2-2 5q-1 3-1 5q0 6 1 10q2 4 6 7q-4 3-8 4q-4 2-8 2q-7 0-11-3q-4-3-4-12q-6 1-13 2q-6 1-10 1q-5 0-8-2q-2-2-2-8q0-2 0-5q1-3 1-5l3-44q-4 3-8 5q-4 2-8 2q-10 0-14-7q-5-8-5-20q0-11 4-19q4-8 11-13q7-5 15-7q8-2 16-2q7 0 14-3q7-2 14-2q10 0 15 9q6 9 6 21zm-22-6q0-5-2-10q-2-4-7-4q-1 0-2 0q-1 0-2 0l-3 46q3 1 6 1q3 0 5-4q2-4 3-10q1-6 2-11q0-5 0-8zm-34-12q-7 1-10 7q-4 6-6 13q-1 8-1 15q0 3 1 6q0 3 2 6q1 3 4 3q1 0 3-1q2-1 4-2zm213 79q0 12-5 17q-4 5-12 9q-3 1-7 3q-4 1-7 3q-6 2-14 5q-7 2-13 2q-9 0-15-6q-6-7-6-19q0-9 4-17q3-9 8-16q6-8 13-15q7-7 13-13q5-6 8-12q4-6 4-11q0-3-1-5q-1-2-3-2v-3l17-4q2-1 3-1q1 0 3 0q3 0 4 2q1 3 1 6q0 9-4 16q-3 7-8 14q-6 6-12 13q-7 7-12 14q-6 7-10 15q-3 8-3 18q0 8 3 11q4 3 10 3q7 0 12-6q6-7 6-17q0-2-1-4q-1-2-3-2v-3q6-3 12-6q5-2 7-2q5 0 7 4q1 4 1 9zm115-52q-2 2-6 3q-3 1-6 1q-17 0-17-22l-17 1l-9 81q0 3-1 7q0 4 0 6q0 6 3 9v3l-12 1q-1 1-3 1q-2 0-3 0q-5 0-6-2q-1-3-1-8q0-3 0-6q0-2 1-5l9-85q-2 0-6 0q-4 0-7 0q-3 1-3 1q1 6-2 11q-2 6-6 10q-5 3-9 3q-3 0-6-1q-3-1-5-2q2-2 4-6q1-4 1-7q0-3-1-7q-1-4-3-6l108-9q0 3-1 6q0 3 0 6q0 3 1 9q1 5 3 7zm109 87l-17 4q-1 0-3 0q-4 0-5-3q-1-3-1-8q0-6 0-15q0-8 1-18q0-11 0-20q1-10 1-18q0-9 0-14q0-5-1-11q0-6-2-11q-3-4-9-4q-2 0-3 1q-2 1-4 3q-1 1-2 4q-2 4-3 12q-1 8-2 23q-1 15-1 39v10q0 12 1 18q1 5 6 6v2l-17 4q-1 0-3 0q-3 0-4-2q-1-2-2-5q-1-3-2-11q-1-7-1-21q0-10 0-20q1-10 1-20l-8 1q-1 12-6 21q-5 9-16 9q-1 0-3 0q-2-1-4-2q3-3 4-8q1-4 1-8q0-3-1-7q-1-4-2-7l36-7q1-5 2-9q1-5 3-10q4-9 10-14q6-5 13-8q8-2 15-2q10 0 15 5q6 5 8 14q2 9 2 20q0 5 0 13q0 7 0 16q-1 9-2 18q0 8 0 16q0 7 0 11q0 4 0 7q1 2 5 3zm126 11q-7 5-15 5q-7 0-10-4q-3-3-4-11l-24 3q-1 0-2 0q-1 0-1 0q-6 0-8-4q-2-5-3-13q-1-8-2-18q0-6 0-11q0-6-1-11q0-7-1-15q-2-8-5-14q-8 8-12 18q-4 9-5 20q-2 11-2 24q0 3 0 6q1 4 2 6q1 3 4 5v3l-17 4q-1 0-2 0q-6 0-7-5q-1-5-1-10q0-19 2-35q2-15 8-29q6-14 18-27l-6-15l20-9l7 22q8 4 12 14q3 9 5 20q2 11 3 22q0 12 0 22q1 9 3 15q2 6 6 6q2 0 5-1q2 0 4-1q4-5 10-8q5-3 11-3q1 0 3 0q2 1 3 1q-1 3-1 6q-1 3-1 7q0 4 1 8q1 3 3 7zm94-80q0 10-1 19q-2 10-4 20q-1 10-1 20q0 2 0 4q0 2 2 2v4l-16 2q-1 0-3 0q-1 1-2 1q-2 0-3-2q-1-2-1-6q0-7 1-16q1-9 3-19q1-11 2-20q1-10 1-16q0-7-3-12q-2-5-8-5q-6 0-11 5q-5 5-7 12q-3 7-5 13h10l-10 41q0 1-1 4q0 2 0 5q-1 3-1 3q0 4 1 6q0 1 2 2v2l-16 4q-1 0-2 0q0 0-1 0q-4 0-5-4q-1-3-1-8q0-13 4-26q4-14 11-25h-15q3-15 12-25q-2 0-5 0q-2 0-4 0q-3 1-4 1q-2 0-2-1q-1-1-1-5q0-8 1-16q0-8 0-15q0-3-1-6q-1-2-4-2v-3l20-7q1 0 2 0q3 0 4 2q1 2 1 5q0 10 0 21q0 10-1 20q8-6 17-8q10-3 19-3q14 0 20 7q6 8 6 25z'],
  ['translate(329 220) scale(0.2183)', 7.8, 'M100-105h-12l-3-19q-1-1-1-2q-1-1-3-1h-43v53h31q1 0 3-2q1-1 1-2l2-14h10v46h-10l-2-14q0-2-1-3q-2-1-3-1h-31v50q0 1 1 2q1 2 3 2l14 1v9h-54v-9l11-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2l-13-1v-8h100zm112 105h-106v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h99v30h-12l-3-17q0-1-2-2q-1-2-2-2h-44v51h30q2 0 3-1q1-1 1-2l2-14h11v46h-11l-2-15q0-1-1-2q-1-1-3-1h-30v56h51q2 0 3-2q1-1 1-2l4-20h11zm135-69q0 13-4 25q-4 13-13 23q-8 10-22 15q-13 6-32 6h-57v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-10-1v-8h52q22 0 39 7q17 7 27 22q10 15 10 39zm-24 0q0-21-7-34q-6-13-18-19q-12-6-28-6h-15v118h16q16 0 27-6q12-6 18-19q7-13 7-34zm139 69h-106v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h99v30h-12l-3-17q0-1-2-2q-1-2-2-2h-44v51h30q2 0 3-1q1-1 1-2l2-14h11v46h-11l-2-15q0-1-1-2q-1-1-3-1h-30v56h51q2 0 3-2q1-1 1-2l4-20h11zm133 1q-1 0-5 1q-4 1-9 1q-10 0-16-3q-6-4-9-10q-4-5-6-12q-2-7-4-14q-2-7-6-12q-3-6-10-10q-6-3-16-3q-4 0-6 0q-3 0-4 0v47q0 1 1 2q1 2 4 2l11 1v9h-51v-9l10-1q2 0 3-2q2-1 2-2v-109q0-2-2-3q-1-2-3-2l-10-1v-8h53q23 0 36 8q14 8 14 28q0 11-4 17q-5 7-13 11q-8 4-16 6q9 3 15 7q5 4 8 10q2 5 4 10q1 6 2 12q1 5 4 10q2 4 8 6q5 3 15 3zm-45-101q0-13-8-20q-9-7-28-7h-10v56q1 0 4 0q4 0 7 0q17 0 26-7q9-6 9-22zm175 100h-49v-9l12-1q1 0 2-1q0-1 0-2q0 0 0 0l-14-38h-47l-14 37q0 0 0 1q0 1 1 2q1 1 2 1l12 1v9h-41v-9l12-2l48-130h15l48 127q0 2 1 2q1 1 3 2l9 1zm-53-61l-20-53l-20 53zm153 61h-99v-9l11-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-11-1v-8h52v8l-11 1q-2 0-3 2q-2 1-2 3v113h43q2 0 3-1q2-1 2-3l3-24h12zm218-69q0 13-4 25q-4 13-13 23q-8 10-22 15q-13 6-32 6h-57v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-10-1v-8h52q22 0 39 7q17 7 27 22q10 15 10 39zm-24 0q0-21-7-34q-6-13-18-19q-12-6-28-6h-15v118h16q16 0 27-6q12-6 18-19q7-13 7-34zm139 69h-106v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h99v30h-12l-3-17q0-1-2-2q-1-2-2-2h-44v51h30q2 0 3-1q1-1 1-2l2-14h11v46h-11l-2-15q0-1-1-2q-1-1-3-1h-30v56h51q2 0 3-2q1-1 1-2l4-20h11zm173 0h-52v-9l11-1q2 0 4-2q1-1 1-2v-113l-47 127h-10l-46-125v111q0 1 1 2q1 2 3 2l12 1v9h-44v-9l12-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2l-12-1v-8h46v5l37 101l37-100v-6h47v8l-11 1q-2 0-3 2q-1 1-1 3v109q0 1 1 2q1 2 3 2l11 1zm142-69q0 15-5 28q-5 13-14 23q-8 10-20 16q-13 5-28 5q-20 0-35-9q-15-10-23-26q-9-16-9-37q0-15 5-28q4-13 13-23q9-10 21-16q13-5 28-5q15 0 28 5q12 6 20 16q9 10 14 23q5 13 5 28zm-24 1q0-17-5-31q-5-14-14-22q-10-8-24-8q-15 0-24 9q-10 8-14 22q-5 13-5 29q0 17 5 31q4 13 14 22q9 8 23 8q15 0 25-8q9-9 14-22q5-14 5-30zm145 30v33q0 1-6 3q-6 2-15 4q-9 1-19 1q-18 0-31-6q-13-6-23-16q-9-10-14-23q-4-13-4-27q0-21 9-37q9-16 25-26q16-9 38-9q10 0 19 3q9 2 21 5v32h-12l-3-18q0-2-1-3q-2-2-2-2h-1q-3-2-8-4q-5-1-12-1q-14 0-25 7q-12 6-18 20q-6 13-6 33q0 29 14 45q13 16 37 16q8 0 13-2q4-1 4-2q3-1 4-4l4-22zm135 39q-1 0-5 1q-4 1-9 1q-10 0-16-3q-6-4-9-10q-4-5-6-12q-2-7-4-14q-2-7-6-12q-3-6-10-10q-6-3-16-3q-4 0-6 0q-3 0-4 0v47q0 1 1 2q1 2 4 2l11 1v9h-51v-9l10-1q2 0 3-2q2-1 2-2v-109q0-2-2-3q-1-2-3-2l-10-1v-8h53q23 0 36 8q14 8 14 28q0 11-4 17q-5 7-13 11q-8 4-16 6q9 3 15 7q5 4 8 10q2 5 4 10q1 6 2 12q1 5 4 10q2 4 8 6q5 3 15 3zm-45-101q0-13-8-20q-9-7-28-7h-10v56q1 0 4 0q4 0 7 0q17 0 26-7q9-6 9-22zm176 100h-49v-9l12-1q1 0 1-1q1-1 1-2q0 0 0 0l-14-38h-47l-14 37q0 0 0 1q0 1 1 2q1 1 2 1l12 1v9h-41v-9l12-2l48-130h15l48 127q0 2 1 2q1 1 3 2l9 1zm-53-61l-20-53l-20 53zm167-44h-12l-3-19q0-3-3-3h-29v113q0 1 1 2q1 2 3 2l13 1v9h-55v-9l13-1q2 0 3-2q1-1 1-2v-113h-29q-4 0-4 3l-3 19h-12v-32h116zm58 105h-54v-9l12-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2h-12v-9h54v9h-13q-2 0-3 2q-1 1-1 3v109q0 1 1 2q1 2 3 2l13 1zm120-38v33q0 1-6 3q-6 2-15 4q-9 1-19 1q-18 0-31-6q-13-6-23-16q-9-10-14-23q-4-13-4-27q0-21 9-37q9-16 25-26q16-9 38-9q10 0 19 3q9 2 21 5v32h-12l-3-18q0-2-1-3q-2-2-2-2h-1q-3-2-8-4q-5-1-12-1q-14 0-25 7q-12 6-18 20q-6 13-6 33q0 29 14 45q13 16 37 16q8 0 13-2q4-1 4-2q3-1 4-4l4-22z'],
  ['translate(329 266) scale(0.2183)', 7.8, 'M126 1q-1 0-5 1q-4 1-9 1q-10 0-16-3q-6-4-10-10q-3-5-5-12q-2-7-4-14q-2-7-5-12q-4-6-10-10q-7-3-17-3q-4 0-7 0q-2 0-3 0v47q0 1 1 2q1 2 4 2l11 1v9h-51v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h53q23 0 37 8q13 8 13 28q0 11-5 17q-4 7-12 11q-8 4-16 6q9 3 14 7q6 4 8 10q3 5 4 10q2 6 3 12q1 5 3 10q3 4 8 6q6 3 16 3zm-45-101q0-13-9-20q-8-7-27-7h-10v56q1 0 5 0q3 0 6 0q17 0 26-7q9-6 9-22zm150 100h-106v-9l10-1q2 0 3-2q2-1 2-2v-109q0-2-2-3q-1-2-3-2l-10-1v-8h99v30h-12l-3-17q0-1-1-2q-2-2-3-2h-44v51h30q2 0 3-1q1-1 1-2l2-14h11v46h-11l-2-15q0-1-1-2q-1-1-3-1h-30v56h51q2 0 3-2q1-1 1-2l4-20h11zm108-96q0 15-7 25q-8 10-20 15q-12 5-26 5h-1q-4 0-9-1q-5 0-5 0v38q0 1 1 2q1 2 3 2l13 1v9h-53v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-12-1v-8h49q29 0 43 9q14 9 14 32zm-22 0q0-15-8-23q-8-8-28-8q-3 0-7 0q-3 0-3 0v64q0 0 4 1q4 0 7 0h1q16 0 25-8q9-8 9-26zm161-33l-12 1q-2 0-3 2q-1 1-1 3v77q0 26-14 38q-13 11-38 11q-26 0-38-12q-12-12-12-37v-77q0-2-2-3q-1-2-3-2l-11-1v-8h52v8l-11 1q-3 0-4 2q-1 1-1 3v72q0 12 3 21q3 9 11 14q7 6 21 6q14 0 21-6q8-5 11-14q3-10 3-21v-72q0-2-1-3q-1-2-3-2l-12-1v-8h44zm113 88q0 13-5 21q-5 8-13 12q-8 5-17 6q-9 2-17 2h-57v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-10-1v-8h54q25 0 36 9q11 8 11 24q0 10-5 16q-5 7-12 10q-7 4-13 5q9 0 18 3q9 3 15 10q5 7 5 19zm-31-62q0-12-8-19q-7-6-23-6q-3 0-7 0q-4 1-5 1v51q0 0 3 0q3 1 5 1q20 0 27-7q8-8 8-21zm9 64q0-14-9-21q-8-6-24-6q-4 0-8 0q-4 1-7 1q-3 0-4 0v54q0 0 3 1q2 0 5 0q3 0 5 0q21 0 30-7q9-7 9-22zm126 39h-99v-9l11-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-11-1v-8h52v8l-11 1q-2 0-3 2q-2 1-2 3v113h43q2 0 3-1q2-1 2-3l3-24h12zm56 0h-54v-9l12-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2h-12v-9h54v9h-13q-2 0-3 2q-1 1-1 3v109q0 1 1 2q1 2 3 2l13 1zm118-38v33q0 1-6 3q-6 2-15 4q-9 1-19 1q-18 0-31-6q-13-6-22-16q-10-10-14-23q-5-13-5-27q0-21 9-37q9-16 25-26q16-9 38-9q10 0 19 3q9 2 21 5v32h-12l-3-18q0-2-2-3q-1-2-1-2h-1q-3-2-8-4q-5-1-12-1q-14 0-26 7q-11 6-17 20q-6 13-6 33q0 29 13 45q14 16 38 16q8 0 12-2q5-1 5-2q3-1 4-4l4-22zm225-31q0 15-5 28q-5 13-13 23q-9 10-22 16q-12 5-27 5q-20 0-35-9q-15-10-24-26q-8-16-8-37q0-15 4-28q5-13 14-23q9-10 22-16q12-5 27-5q15 0 27 5q13 6 22 16q8 10 13 23q5 13 5 28zm-24 1q0-17-5-31q-5-14-15-22q-9-8-23-8q-15 0-25 9q-9 8-14 22q-4 13-4 29q0 17 4 31q5 13 14 22q10 8 24 8q15 0 24-8q10-9 15-22q5-14 5-30zm128-37h-12l-3-19q-1-1-1-2q-1-1-3-1h-43v53h31q1 0 3-2q1-1 1-2l2-14h10v46h-10l-2-14q0-2-1-3q-2-1-3-1h-31v50q0 1 1 2q1 2 3 2l14 1v9h-54v-9l11-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2l-13-1v-8h100zm194 105h-106v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h99v30h-12l-3-17q0-1-2-2q-1-2-2-2h-44v51h30q2 0 3-1q1-1 1-2l2-14h11v46h-11l-2-15q0-1-1-2q-1-1-3-1h-30v56h51q2 0 3-2q1-1 1-2l4-20h11zm117-105h-12l-3-19q0-3-3-3h-29v113q0 1 1 2q1 2 3 2l13 1v9h-55v-9l13-1q2 0 3-2q1-1 1-2v-113h-29q-4 0-4 3l-3 19h-12v-32h116zm141 105h-52v-9l12-1q2 0 3-2q1-1 1-2v-53h-68v53q0 1 1 2q1 2 4 2l11 1v9h-51v-9l10-1q2 0 3-2q2-1 2-2v-109q0-2-2-3q-1-2-3-2h-10v-9h51v9h-11q-3 0-4 2q-1 1-1 3v46h68v-46q0-2-1-3q-1-2-3-2h-12v-9h52v9h-11q-2 0-3 2q-2 1-2 3v109q0 1 2 2q1 2 3 2l11 1zm58 0h-54v-9l12-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2h-12v-9h54v9h-13q-2 0-3 2q-1 1-1 3v109q0 1 1 2q1 2 3 2l13 1zm140-69q0 15-5 28q-5 13-13 23q-9 10-22 16q-12 5-27 5q-20 0-35-9q-15-10-24-26q-8-16-8-37q0-15 4-28q5-13 14-23q9-10 22-16q12-5 27-5q15 0 27 5q13 6 22 16q8 10 13 23q5 13 5 28zm-24 1q0-17-5-31q-5-14-15-22q-9-8-23-8q-15 0-25 9q-9 8-14 22q-4 13-4 29q0 17 4 31q5 13 14 22q10 8 24 8q15 0 24-8q10-9 15-22q5-14 5-30zm134-28q0 15-8 25q-7 10-19 15q-12 5-26 5h-1q-4 0-9-1q-5 0-5 0v38q0 1 1 2q1 2 3 2l13 1v9h-53v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-12-1v-8h49q29 0 43 9q14 9 14 32zm-22 0q0-15-8-23q-8-8-28-8q-3 0-6 0q-4 0-4 0v64q0 0 4 1q4 0 7 0h1q16 0 25-8q9-8 9-26zm82 96h-54v-9l12-1q2 0 3-2q1-1 1-2v-109q0-2-1-3q-1-2-3-2h-12v-9h54v9h-13q-2 0-3 2q-1 1-1 3v109q0 1 1 2q1 2 3 2l13 1zm135 0h-49v-9l12-1q1 0 2-1q0-1 0-2q0 0 0 0l-14-38h-47l-14 37q0 0 0 1q0 1 1 2q1 1 2 1l12 1v9h-41v-9l12-2l48-130h15l48 127q0 2 1 2q1 1 3 2l9 1zm-53-61l-20-53l-20 53z'],
  ['translate(69 1093) scale(0.3241)', 4.0, 'M134-91q-2 2-6 3q-3 1-6 1q-17 0-17-22l-16 1q-2 14-3 28q-2 15-4 29q-1 11-6 17q-4 7-10 10q-7 4-15 6q-6 1-11 2q-6 1-11 2q1 7-2 14q-3 6-8 10q-5 3-10 3q-2 0-5-1q-2-1-4-2q2-1 3-4q1-4 1-8q1-4 1-6q0-2 0-4q0-3-1-4q21-2 34-6q13-3 18-10q3-4 4-8q1-4 1-9l6-57l-16 1q0 6-3 11q-2 6-6 10q-5 3-9 3q-3 0-6-1q-3-1-5-2q2-2 4-6q1-4 1-7q0-3-1-7q-1-4-3-6l108-9q0 3-1 6q0 3 0 6q0 3 1 9q1 5 3 7zm78 87l-17 4q-2 0-3 0q-5 0-6-3q-1-3-1-8q0-9 1-19q0-10 0-19q0-9 0-15q0-4 0-10q0-6-2-12q-1-6-4-10q-3-4-8-4q-2 0-4 1q-3 1-4 3q-3 3-4 10q-2 8-2 17q-1 9-2 17q0 8 0 12q0 7 0 14q1 6 1 10q0 5 1 7q2 2 4 3v2l-17 4q0 0-1 0q-1 0-2 0q-3 0-4-2q-2-2-2-10q-1-7-1-20q0-8 0-18q0-10 1-20q2-9 6-16q3-6 8-10q6-5 12-8l-9-16q-2-4-3-6q0-2 0-4q0-2 2-4q2-1 4-2l21-2v2q-1 2-1 4q0 1 0 4q0 1 0 4q1 2 2 3l7 13q9 1 14 6q5 5 7 14q1 8 1 18q0 13-1 26q0 12 0 24q0 5 0 8q1 4 6 5zm140-93q-6 4-12 4q-9 0-14-5q-4-6-3-16h-16q1 13-3 24q-4 10-12 20q-8 11-21 23q-12 11-18 17q-6 6-7 10q-2 4-2 7q0 1 0 3q1 2 2 2v4q-3 1-6 2q-4 1-8 2q-4 0-6 0q-4 0-6-2q-3-2-3-8q0-4 1-8q1-3 5-8q4-5 11-12q7-7 19-17q8-7 15-15q7-8 11-18q4-11 4-24q0 0-3 0q-2 1-4 1q-3 0-5 0q-2 0-3 1q1 6-2 11q-3 5-7 9q-4 3-9 3q-5 0-10-1q2-3 3-7q1-4 1-7q0-3 0-7q-1-4-3-7l108-8q-1 2-1 6q0 3 0 5q0 3 1 9q1 5 3 7zm84 1q-3 2-6 3q-4 1-7 1q-5 0-9-1q-5-1-8-5q-2-4-2-12q0-1 0-2q-10 0-16 5q-5 5-8 13q-2 9-4 20q-1 8-2 16q0 9 0 18q0 3 0 8q1 6 2 11q1 5 4 7q1 1 3 2q2 0 4 0q3 0 7-2q5-1 7-3q1-7 5-10q3-3 8-3q4-1 8-1q1 0 2 0q2 0 3 1q-1 0-1 2q0 2 0 4q0 2 0 2q0 4 1 9q1 5 4 7q-2 4-7 6q-4 1-7 1q-5 0-9-2q-4-2-6-8q-4 2-10 4q-7 2-13 3q-6 2-11 2q-6 0-9-4q-3-3-5-8q-2-6-2-12q0-6 0-12q0-7 0-14q0-7 0-13q1-8 2-16q2-8 5-15q3-6 9-11q10-8 21-12q11-4 21-5q11-1 19-1q0 8 1 15q2 6 6 12zm110 30q-2 2-5 4q-3 1-5 1q-15 0-15-20q0 0 0-1q0 0 0-1l-17 1l-5 50q-1 3-1 6q-1 4-1 7q0 3 1 7q1 3 4 4v4l-15 3q-1 1-3 1q-1 0-2 0q-5 0-6-3q-1-3-1-9q0-2 0-5q0-3 0-5l7-58l-18 2q0 7-2 13q-3 6-8 10q-4 4-9 4q-2 0-4-1q-2 0-3-2q2-3 3-8q1-5 1-9q0-3 0-6q0-3-1-6l42-4q0-4 1-9q1-6 2-11q0-5 0-8q0-4-3-7q-3-3-6-4q-6 5-14 5q-2 0-5-1q-2 0-3-1q2-2 3-5q1-4 1-7q0-3-1-7q0-4-2-6q2-1 6-2q4 0 6 0q4 0 8 0q3 1 6 4q2 2 2 8q0 3-1 6q-1 2-3 4q3 0 8 0q4-1 8-2q3 0 5 0q4 0 6 2q2 3 2 8q0 2-1 8q-1 6-2 12q0 7-1 11l38-3q0 2-1 5q0 3 0 6q0 2 0 5q1 3 2 6q0 3 2 4z'],
  ['translate(36 1167) scale(0.2838)', 7.4, 'M106-96q0 15-8 25q-7 10-19 15q-12 5-26 5h-1q-4 0-9-1q-5 0-5 0v38q0 1 1 2q1 2 3 2l13 1v9h-53v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-12-1v-8h49q29 0 43 9q14 9 14 32zm-22 0q0-15-8-23q-8-8-28-8q-3 0-6 0q-4 0-4 0v64q0 0 4 1q4 0 7 0h1q16 0 25-8q9-8 9-26zm151 96h-49v-9l12-1q1 0 2-1q0-1 0-2q0 0 0 0l-14-38h-47l-14 37q0 0 0 1q0 1 1 2q1 1 2 1l12 1v9h-41v-9l12-2l48-130h15l48 127q0 2 1 2q1 1 3 2l9 1zm-53-61l-20-53l-20 53zm137 23q0 10-5 20q-6 9-18 15q-12 6-32 6q-11 0-19-1q-8-2-13-4q-4-2-4-2v-37h13l3 24q0 1 1 3q1 1 2 1q1 0 6 3q5 2 15 2q13 0 22-6q8-7 8-18q0-7-4-12q-3-4-8-8q-6-3-12-6q-7-3-12-6q-9-4-16-8q-7-5-12-12q-4-6-4-17q0-12 6-21q7-9 18-14q10-5 24-5q10 0 18 3q9 2 16 4h2v32h-12l-3-19q0-2-1-3q-2 0-2-1q-1-1-6-3q-4-2-12-2q-12 0-20 7q-7 7-7 17q0 10 7 16q8 6 22 12q18 7 28 16q11 8 11 24zm90 0q0 10-5 20q-6 9-18 15q-12 6-32 6q-11 0-19-1q-8-2-13-4q-4-2-4-2v-37h13l3 24q0 1 1 3q1 1 2 1q1 0 6 3q5 2 15 2q13 0 22-6q8-7 8-18q0-7-4-12q-3-4-8-8q-6-3-12-6q-7-3-12-6q-9-4-16-8q-7-5-12-12q-4-6-4-17q0-12 6-21q7-9 18-14q10-5 24-5q10 0 18 3q9 2 16 4h2v32h-12l-3-19q0-2-1-3q-2 0-2-1q-1-1-6-3q-4-2-12-2q-12 0-20 7q-7 7-7 17q0 10 7 16q8 6 22 12q18 7 28 16q11 8 11 24zm103-58q0 15-8 25q-7 10-19 15q-12 5-26 5h-1q-4 0-9-1q-5 0-5 0v38q0 1 1 2q1 2 3 2l13 1v9h-53v-9l10-1q3 0 4-2q1-1 1-2v-109q0-2-1-3q-1-2-4-2l-12-1v-8h49q29 0 43 9q14 9 14 32zm-22 0q0-15-8-23q-8-8-28-8q-3 0-6 0q-4 0-4 0v64q0 0 4 1q4 0 7 0h1q16 0 25-8q9-8 9-26zm156 27q0 15-5 28q-5 13-13 23q-9 10-22 16q-12 5-27 5q-20 0-35-9q-15-10-24-26q-8-16-8-37q0-15 4-28q5-13 14-23q9-10 22-16q12-5 27-5q15 0 27 5q13 6 22 16q8 10 13 23q5 13 5 28zm-24 1q0-17-5-31q-5-14-15-22q-9-8-23-8q-15 0-25 9q-9 8-14 22q-4 13-4 29q0 17 4 31q5 13 14 22q10 8 24 8q15 0 24-8q10-9 15-22q5-14 5-30zm148 69q-1 0-5 1q-4 1-9 1q-10 0-16-3q-6-4-10-10q-3-5-5-12q-2-7-4-14q-2-7-5-12q-4-6-10-10q-7-3-17-3q-4 0-7 0q-2 0-3 0v47q0 1 1 2q1 2 4 2l11 1v9h-51v-9l10-1q2 0 4-2q1-1 1-2v-109q0-2-1-3q-2-2-4-2l-10-1v-8h53q23 0 37 8q13 8 13 28q0 11-5 17q-4 7-12 11q-8 4-16 6q9 3 14 7q6 4 8 10q3 5 4 10q2 6 3 12q1 5 3 10q3 4 8 6q6 3 16 3zm-45-101q0-13-9-20q-8-7-27-7h-10v56q1 0 5 0q3 0 6 0q17 0 26-7q9-6 9-22zm148-5h-12l-3-19q0-3-3-3h-29v113q0 1 1 2q1 2 3 2l13 1v9h-55v-9l13-1q2 0 3-2q1-1 1-2v-113h-29q-4 0-4 3l-3 19h-12v-32h116z'],
];

const EIGHT = [0, 45, 90, 135, 180, 225, 270, 315];
const NESTED = [1, 0.875, 0.75, 0.625, 0.5, 0.375, 0.25, 0.125];

/**
 * The cover of the ordinary Ethiopian e-passport (since 2025), drawn in a space of 880 x 1250: a tenth of a millimetre.
 * The Adey Abeba flower, the line, the letters and the sign of an e-passport are gold foil: a dark edge below and a light edge above make it look pressed in.
 * The flower and the gold are also used by the pages inside and by the slim strip (they point to the ids here).
 */
function Cover() {
  return (
    <svg aria-hidden viewBox="0 0 880 1250" className={css.art}>
      <defs>
        <linearGradient id="ds-pp-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="880" y2="1250">
          <stop offset="0" stopColor="#f1d374" /><stop offset=".1" stopColor="#e2be57" /><stop offset=".2" stopColor="#efd277" /><stop offset=".5" stopColor="#d8b34e" /><stop offset="1" stopColor="#e8c862" />
        </linearGradient>
        <linearGradient id="ds-pp-shine" x1="0" y1="0" x2="1" y2=".35">
          <stop offset=".3" stopColor="#fff8d6" stopOpacity="0" /><stop offset=".5" stopColor="#fff8d6" stopOpacity=".6" /><stop offset=".7" stopColor="#fff8d6" stopOpacity="0" />
        </linearGradient>
        <path id="ds-pp-pt" d="M0-3L19.500-44C23-58 27.500-70 28-82C28.500-98 12-113 0-123.500C-12-113-28.500-98-28-82C-27.500-70-23-58-19.500-44Z" />
        <g id="ds-pp-fl">{EIGHT.map((turn) => <use key={turn} href="#ds-pp-pt" transform={`rotate(${turn})`} />)}</g>
        {/* One petal as fine line work: the same outline again and again, smaller each time, with lines of the same weight. Eight of them make the flower of the pages inside. */}
        <g id="ds-pp-pl">{NESTED.map((size) => <use key={size} href="#ds-pp-pt" transform={`translate(0 ${-76 * (1 - size)}) scale(${size})`} strokeWidth={0.62 / size} />)}</g>
        <g id="ds-pp-rose">{EIGHT.map((turn) => <use key={turn} href="#ds-pp-pl" transform={`rotate(${turn})`} />)}</g>
        {/* Ink pressed on paper: the edge of a line is a little uneven, and here and there the ink did not take. */}
        <filter id="ds-pp-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3" result="wave" />
          <feDisplacementMap in="SourceGraphic" in2="wave" scale="2" xChannelSelector="R" yChannelSelector="G" result="line" />
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="8" />
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 5.35" result="gaps" />
          <feComposite in="line" in2="gaps" operator="in" />
        </filter>
        <clipPath id="ds-pp-in">{EIGHT.map((turn) => <use key={turn} href="#ds-pp-pt" transform={`translate(166 166) rotate(${turn})`} />)}</clipPath>
        <g id="ds-pp-foil" strokeLinejoin="round">
          {LETTERS.map(([place, heavy, outline]) => <path key={place} transform={place} strokeWidth={heavy} d={outline} />)}
          <rect x="308.5" y="64" width="3.6" height="203" />
          <use href="#ds-pp-fl" x="166" y="166" />
          <path d="M712 1110h96v25.500h-30.600a17.500 17.500 0 0 0-34.800 0h-30.600zM712 1141.500h30.600a17.500 17.500 0 0 0 34.800 0h30.600v25.500h-96zM760 1127.500a11 11 0 1 0 .01 0z" />
        </g>
      </defs>
      <use href="#ds-pp-foil" x=".9" y="1.2" fill="#090b24" stroke="#090b24" opacity=".8" />
      <use href="#ds-pp-foil" x="-.5" y="-.7" fill="#fff0b8" stroke="#fff0b8" opacity=".5" />
      <use href="#ds-pp-foil" fill="url(#ds-pp-gold)" stroke="url(#ds-pp-gold)" />
      {/* the fine folds between the petals */}
      <g transform="translate(166 166)" stroke="#8a6a16" strokeWidth="1.1" strokeLinecap="round" opacity=".3">{EIGHT.map((turn) => <path key={turn} transform={`rotate(${turn + 22.5})`} d="M0-12V-47" />)}</g>
      {/* the soft shine that moves over the flower when the book tilts */}
      <g clipPath="url(#ds-pp-in)"><rect className={css.shine} x="-40" y="20" width="420" height="290" fill="url(#ds-pp-shine)" /></g>
    </svg>
  );
}

/** A visa page: the Adey Abeba flower as fine line work, as on a banknote, whole and very pale, so the stamps on it stay easy to read. */
function Paper({ side }: { side: 'left' | 'right' }) {
  return (
    <svg aria-hidden viewBox="0 0 200 284" className={css.art} fill="none" stroke={side === 'left' ? '#3f9a75' : '#8571c9'} opacity=".4">
      <g transform="translate(100 142) scale(.73)">
        <use href="#ds-pp-rose" />
        <use href="#ds-pp-fl" transform="scale(1.07)" strokeWidth=".58" />
        <use href="#ds-pp-fl" transform="scale(1.14)" strokeWidth=".54" />
        <circle r="7" strokeWidth=".62" /><circle r="11.5" strokeWidth=".62" />
      </g>
    </svg>
  );
}

/**
 * The new Ethiopian passport as an example: it lies closed until the first step is done, then it opens, and every finished step puts a stamp on the page.
 * A stamp says what the visitor has done, never what an office decides. The only tick is on "Sent".
 * Never drawn: the page with the holder's data, a photo, a number, a machine-readable line or any security feature. "Example, not a real passport" stands under the book, always.
 * The book is the same in every language (the spine at the left, as the real one), so nothing on the cover is ever mirrored.
 * The country is stamped on the left page, with "Sent" below it; the kind of visa and the number on the right page.
 * People who listen to the page hear a list of the stamps that are there, not the empty places.
 * The slim strip says the same once more, so screen readers do not hear it.
 */
export default function Passport({ stage, country, kind, sent, labels, along, className = '' }: PassportProps) {
  const box = useRef<HTMLDivElement>(null);
  useTurn(box);
  const following = useFollow(box, along, true);
  const steps = [{ word: labels.where, done: country, Icon: Globe }, { word: labels.what, done: kind, Icon: FileText }, { word: labels.reach, done: null, Icon: Phone }];
  const open = stage > 0 || sent || undefined;
  const stamp = (i: number) => {
    const { word, done: name, Icon } = steps[i], done = stage > i;
    return (
      <li key={i} aria-hidden={!done || undefined} className={css.spot} data-n={i} data-done={done || undefined}>
        <span key={done ? 'done' : 'open'} className={css.stamp}>
          <Icon aria-hidden className={css.icon} strokeWidth={2.4} />
          <span dir="auto" className={css.word}>{(done && name) || word}</span>
        </span>
      </li>
    );
  };

  return (
    <>
    <div ref={box} role="group" aria-label={labels.title} className={`${css.scene} ${className}`}>
      <div className={css.stage}>
        <div aria-hidden className={css.shadow} data-open={open} />
        <div dir="ltr" className={css.sway}>
          <div className={css.book} data-open={open}>
            <div aria-hidden className={css.back} />
            {/* The cover comes first, so the stamps are heard in their order: the country lies in it. */}
            <div className={css.cover}>
              <div className={css.front}><Cover /></div>
              <div className={css.inside}>
                <Paper side="left" />
                {/* After a reload only "Sent" is known: no empty places then. */}
                <ol className={css.stamps} hidden={sent && stage === 0}>{stamp(0)}</ol>
                {sent ? <p className={css.sent}><Check aria-hidden className={css.icon} strokeWidth={3.2} /><span dir="auto">{labels.sent}</span></p> : null}
              </div>
            </div>
            <div className={css.page}>
              <Paper side="right" />
              <ol className={css.stamps} hidden={sent && stage === 0}>{stamp(1)}{stamp(2)}</ol>
            </div>
          </div>
        </div>
      </div>
      {/* The group already has the title as its name. */}
      <p className={css.under}><span aria-hidden className={css.title}>{labels.title}</span> <span className={css.example}>{labels.example}</span></p>
    </div>

      <div aria-hidden className={css.slim} data-on={following || undefined}>
        <span className={css.stub}><svg viewBox="36 36 260 260" className={css.mark} fill="url(#ds-pp-gold)"><use href="#ds-pp-fl" x="166" y="166" /></svg></span>
        {steps.map(({ word, Icon }, i) => {
          const name = [country, kind, null][i];
          return (
            <span key={i} className={css.chip} data-done={stage > i || undefined} data-named={name ? true : undefined}>
              <Icon className={css.icon} strokeWidth={2.4} />
              <span key={name ?? ''} dir="auto" className={css.short}>{name || word}</span>
            </span>
          );
        })}
      </div>
    </>
  );
}
