// t = caption, s = what the voice says (respelled where the voice would misread it), m = speaker's pose,
// shot = camera, b = board [name, big, label]. o = listener's pose for the line.
export default [
  { by: 'ankit', o: 'rest', c: [
    { t: 'Kanak, ek question hai.', s: 'Kanak, ek question hai.', m: 'point', shot: 'wide', b: ['', 'Sachin or Virat?', "India's greatest batter"] },
    { t: "India ka greatest batter of all time kaun hai?", s: 'India kaa greatest batter of all time kaun hai?', m: 'ask', shot: 'ankit' },
    { t: 'Virat Kohli or Sachin Tendulkar?', s: 'Viraat Kohli, or Sachin Tendulkar?', m: 'explain' },
    { t: 'And no diplomatic answers!', m: 'proof', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'doubt', c: [
    { t: 'Obviously Sachin Tendulkar!', m: 'cheer', shot: 'kanak' },
    { t: 'Bhai, 34,357 international runs', s: 'Bhai, thirty four thousand, three hundred and fifty seven international runs,', m: 'explain', shot: 'wide', b: ['Sachin', '34,357', 'international runs'] },
    { t: 'and 100 international centuries.', s: 'and one hundred international centuries.', m: 'proof', b: ['Sachin', '100', 'international centuries'] },
    { t: 'Do you really need any more proof?', m: 'ask', shot: 'kanakTight' }] },
  { by: 'ankit', o: 'think', c: [
    { t: 'Stats toh dekho, Kanak!', s: 'Stats toh dekho, Kanak!', m: 'ask', shot: 'ankit' },
    { t: 'Virat has an international batting average of around 52.6,', s: 'Viraat has an international batting average of around fifty two point six,', m: 'explain', shot: 'wide', b: ['Batting average', '52.6 vs 48.5', 'Virat  |  Sachin'] },
    { t: "compared to Sachin's 48.5.", s: "compared to Sachin's forty eight point five.", m: 'doubt' },
    { t: 'And Virat has 57 ODI centuries,', s: 'And Viraat has fifty seven O D I centuries,', m: 'proof', b: ['ODI centuries', '57 vs 49', 'Virat  |  Sachin'] },
    { t: 'while Sachin had 49!', s: 'while Sachin had forty nine!', m: 'point', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'surprised', c: [
    { t: 'But wait!', m: 'stop', shot: 'kanakTight' },
    { t: 'Sachin played international cricket for 24 years!', s: 'Sachin played international cricket for twenty four years!', m: 'proof', shot: 'kanak' },
    { t: 'He scored 15,921 Test runs', s: 'He scored fifteen thousand, nine hundred and twenty one Test runs,', m: 'explain', shot: 'wide', b: ['Sachin', '15,921', 'Test runs'] },
    { t: 'and 51 Test centuries.', s: 'and fifty one Test centuries.', m: 'proof', b: ['Sachin', '51', 'Test centuries'] },
    { t: 'He dominated some of the greatest bowling attacks in cricket history.', m: 'controlPress', shot: 'kanak' }] },
  { by: 'ankit', o: 'think', c: [
    { t: 'Fair enough!', m: 'ask', shot: 'ankit' },
    { t: 'But Virat is arguably the greatest ODI chaser ever.', s: 'But Viraat is arguably the greatest O D I chaser ever.', m: 'proof' },
    { t: 'His ability to perform under pressure, especially while chasing,', m: 'controlPress', shot: 'ankitTight' },
    { t: 'is on another level.', m: 'cheer', shot: 'ankit' },
    { t: 'Remember his 82 against Pakistan in the 2022 T20 World Cup?', s: 'Remember his eighty two against Pakistan, in the twenty twenty two T twenty World Cup?', m: 'point', shot: 'wide', b: ['Virat vs Pakistan', '82*', 'T20 World Cup 2022'] }] },
  { by: 'kanak', o: 'rest', c: [
    { t: 'Absolutely!', m: 'cheer', shot: 'kanak' },
    { t: 'But Sachin carried the expectations of an entire nation.', m: 'controlPress' },
    { t: "And let's not forget, he won the 2011 World Cup", s: "And let's not forget, he won the twenty eleven World Cup,", m: 'proof', shot: 'wide', b: ['Sachin', '2011', 'World Cup winner'] },
    { t: 'after waiting 22 years!', s: 'after waiting twenty two years!', m: 'surprised', shot: 'kanakTight' }] },
  { by: 'ankit', o: 'rest', c: [
    { t: "So you're saying Sachin is the greatest", m: 'think', shot: 'ankit' }, { t: 'because of his legacy?', m: 'ask' }] },
  { by: 'kanak', o: 'rest', c: [
    { t: "And you're saying Virat is the greatest", s: "And you're saying Viraat is the greatest,", m: 'point', shot: 'kanak' }, { t: 'because of his consistency and modern-day dominance?', m: 'ask' }] },
  { by: 'ankit', o: 'rest', c: [{ t: 'Exactly!', m: 'cheer', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'rest', c: [{ t: "Okay, let's settle this in the comments!", m: 'comment', shot: 'kanak' }] },
  { by: 'both', c: [
    { t: "Who is India's greatest batter ever?", m: 'ask', shot: 'wide', b: ["India's greatest batter?", 'Sachin or Virat?', 'Comment your answer'] },
    { t: 'Sachin Tendulkar or Virat Kohli?', s: 'Sachin Tendulkar, or Viraat Kohli?', m: 'explain' },
    { t: 'Comment your answer!', m: 'comment' }, { t: 'And tell us WHY!', s: 'And tell us, why!', m: 'point' }] },
];
