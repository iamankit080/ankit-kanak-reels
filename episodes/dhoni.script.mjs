// t = caption, s = spoken text in Devanagari so the English gets an Indian accent, m = speaker's move, r = listener's reaction, b = big screen
export const engine = 'kokoro';
export default [
  { by: 'ankit', o: 'rest', c: [
    { t: 'What if I tell you that MS Dhoni,', s: 'व्हॉट इफ आई टेल यू दैट एम एस धोनी,', m: 'point', shot: 'wide', b: ['IPL auction 2008', 'MS Dhoni', "wasn't CSK's first choice?"] },
    { t: 'the man who made CSK one of the most successful IPL franchises,', s: 'द मैन हू मेड सी एस के वन ऑफ द मोस्ट सक्सेसफुल आई पी एल फ्रैंचाइज़ीज़,', m: 'explain', shot: 'ankit' },
    { t: "wasn't even their first choice at the 2008 auction?", s: 'वॉज़ंट ईवन देयर फर्स्ट चॉइस ऐट द टू थाउज़ेंड एट ऑक्शन?', m: 'proof', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'rest', c: [
    { t: 'Wait, what?', s: 'वेट, व्हॉट?', m: 'surprised', shot: 'kanakTight' },
    { t: 'Then who was CSK planning to buy?', s: 'देन हू वॉज़ सी एस के प्लानिंग टू बाय?', m: 'shrug', shot: 'kanak' }] },
  { by: 'ankit', o: 'doubt', c: [
    { t: 'Virender Sehwag!', s: 'वीरेंद्र सहवाग!', m: 'bigHit', r: 'surprised', shot: 'wide', b: ["CSK's first idea", 'SEHWAG', 'before the 2008 auction'] },
    { t: 'Yes, CSK initially had Sehwag in mind.', s: 'यस, सी एस के इनिशियली हैड सहवाग इन माइंड।', m: 'explain', shot: 'ankit' },
    { t: "But V.B. Chandrasekhar, who was part of CSK's cricket management,", s: 'बट वी बी चंद्रशेखर, हू वॉज़ पार्ट ऑफ सी एस केज़ क्रिकेट मैनेजमेंट,', m: 'think', r: 'crossArms', shot: 'wide', b: ['The man behind the idea', 'V.B. Chandrasekhar', 'CSK cricket management'] },
    { t: 'suggested they go after Dhoni instead.', s: 'सजेस्टेड दे गो आफ्टर धोनी इंस्टेड।', m: 'proof', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'crossArms', c: [{ t: 'And did the management agree?', s: 'एंड डिड द मैनेजमेंट अग्री?', m: 'ask', shot: 'kanak' }] },
  { by: 'ankit', o: 'doubt', c: [
    { t: 'Initially, there were doubts.', s: 'इनिशियली, देयर वर डाउट्स।', m: 'shrug', shot: 'ankit' },
    { t: 'But eventually, owner N. Srinivasan gave the green signal:', s: 'बट इवेंचुअली, ओनर एन श्रीनिवासन गेव द ग्रीन सिग्नल,', m: 'thumbsUp', shot: 'wide', r: 'think', b: ['CSK owner', 'N. Srinivasan', 'gave the green signal'] },
    { t: '"Go get Dhoni!"', s: 'गो गेट धोनी!', m: 'point', r: 'grin', b: ['N. Srinivasan', '"Go get Dhoni!"', 'the green signal'] }] },
  { by: 'kanak', o: 'rest', c: [{ t: "But Dhoni wouldn't have come cheap, right?", s: 'बट धोनी वुडंट हैव कम चीप, राइट?', m: 'doubt', shot: 'kanak' }] },
  { by: 'ankit', o: 'doubt', c: [
    { t: 'Absolutely!', s: 'एब्सोल्यूटली!', m: 'cheer', shot: 'ankitTight' },
    { t: 'There was a bidding battle, particularly with Mumbai Indians.', s: 'देयर वॉज़ अ बिडिंग बैटल, पर्टिक्युलरली विद मुंबई इंडियंस।', m: 'explain', r: 'crossArms', shot: 'wide', b: ['Bidding battle', 'CSK vs MI', '2008 auction'] },
    { t: 'But CSK eventually secured Dhoni for 1.5 million dollars,', s: 'बट सी एस के इवेंचुअली सिक्योर्ड धोनी फॉर वन पॉइंट फाइव मिलियन डॉलर्स,', m: 'proof', b: ['Sold to CSK', '$1.5 million', 'MS Dhoni'] },
    { t: 'approximately ₹6 crore!', s: 'अप्रॉक्सिमेटली सिक्स करोड़ रुपीज़!', m: 'thumbsUp', r: 'clap', b: ['Sold to CSK', '₹6 crore', 'approximately'] }] },
  { by: 'kanak', o: 'surprised', c: [{ t: 'And that one decision changed everything!', s: 'एंड दैट वन डिसीज़न चेंज्ड एवरीथिंग!', m: 'proof', shot: 'kanakTight' }] },
  { by: 'ankit', o: 'rest', c: [
    { t: 'Exactly!', s: 'एग्ज़ैक्टली!', m: 'thumbsUp', shot: 'ankitTight' },
    { t: 'From reaching the final in their very first season', s: 'फ्रॉम रीचिंग द फाइनल इन देयर वेरी फर्स्ट सीज़न,', m: 'explain', r: 'grin', shot: 'wide', b: ['First season, 2008', 'Finalists', 'Chennai Super Kings'] },
    { t: 'to winning five IPL titles across 17 seasons,', s: 'टू विनिंग फाइव आई पी एल टाइटल्स अक्रॉस सेवनटीन सीज़न्स,', m: 'cheer', r: 'clap', b: ['Chennai Super Kings', '5 titles', 'in 17 seasons'] },
    { t: 'Dhoni became the identity of Chennai Super Kings.', s: 'धोनी बिकेम द आइडेंटिटी ऑफ चेन्नई सुपर किंग्स।', m: 'controlPress', shot: 'ankit' }] },
  { by: 'kanak', o: 'rest', c: [
    { t: 'Just imagine,', s: 'जस्ट इमैजिन,', m: 'think', shot: 'kanakTight' },
    { t: 'what if CSK had actually gone ahead with Sehwag instead?', s: 'व्हॉट इफ सी एस के हैड एक्चुअली गॉन अहेड विद सहवाग इंस्टेड?', m: 'shrug', r: 'think', shot: 'wide', b: ['What if?', 'CSK + SEHWAG', 'no Dhoni'] }] },
  { by: 'ankit', o: 'rest', c: [
    { t: 'Would we have witnessed the same CSK dynasty?', s: 'वुड वी हैव विटनेस्ड द सेम सी एस के डाइनेस्टी?', m: 'doubt', shot: 'ankit' },
    { t: 'What do you guys think?', s: 'व्हॉट डू यू गाइज़ थिंक?', m: 'comment', r: 'comment', f: 1, shot: 'wide', b: ['Dhoni or Sehwag?', 'What do you think?', 'Tell us in the comments'] }] },
];
