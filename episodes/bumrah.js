import { SCRIPT, SCRIPT_LEN, scriptAt } from '../src/poses.js';
// Per line: [start second within the line, shot]. Captions: [start second, text]
const CUTS = [
  { shots: [[0, 'wide'], [1.0, 'ankit']] },
  { shots: [[0, 'kanak'], [3.2, 'wide']], caps: [[0, 'Short run-up, odd action, and serious pace.'], [3.0, 'Batters get very little time.']] },
  { shots: [[0, 'ankit']] },
  { shots: [[0, 'kanak'], [2.3, 'kanakTight']], caps: [[0, 'No. His yorker is deadly,'], [2.2, 'and his slower ball fools people.']] },
  { shots: [[0, 'ankitTight']] },
  { shots: [[0, 'kanak'], [2.9, 'wide']], caps: [[0, 'In 2024 he took 71 wickets in Tests,'], [2.9, "and the ICC named him Men's Cricketer of the Year."]] },
  { shots: [[0, 'ankit']] },
  { shots: [[0, 'kanak']], caps: [[0, 'Control.'], [1.1, 'He can bowl fast and still hit his spot.']] },
];
const last = (list, t) => list.reduce((a, b) => (t >= b[0] ? b : a));
export const FRAMES = Math.round((SCRIPT_LEN + 0.6) * 30);
export function at(t) {
  const s = scriptAt(t), lt = t - SCRIPT.slice(0, s.index).reduce((n, l) => n + l.dur, 0), cut = CUTS[s.index];
  const [a, shot] = last(cut.shots, lt), [ct, text] = last(cut.caps || [[0, s.line.text]], lt), talk = (k) => ({ talk: s.talking === k ? 1 : 0 });
  return { states: s.states, talk: { ankit: talk('ankit'), kanak: talk('kanak') }, shot, push: lt - a, text, age: lt - ct, capY: shot === 'wide' ? 440 : 470 };
}
