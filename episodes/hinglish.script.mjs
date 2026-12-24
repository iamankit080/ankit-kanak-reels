// t = caption (Roman), s = spoken text, all in Devanagari so English words get an Indian accent
export const engine = 'kokoro';
export default [
  { by: 'ankit', o: 'rest', c: [
    { t: 'Kanak, ek baat bata.', s: 'कनक, एक बात बता।', m: 'point', shot: 'wide', b: ['', 'Sachin ya Virat?', "India's greatest batter"] },
    { t: 'India ka sabse bada batter kaun hai, Virat ya Sachin?', s: 'इंडिया का सबसे बड़ा बैटर कौन है, विराट या सचिन?', m: 'ask', shot: 'ankit' },
    { t: 'Aur haan, diplomatic answer nahi chalega!', s: 'और हाँ, डिप्लोमैटिक आंसर नहीं चलेगा!', m: 'proof', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'doubt', c: [
    { t: 'Arre, obviously Sachin!', s: 'अरे, ऑब्वियसली सचिन!', m: 'cheer', shot: 'kanak' },
    { t: 'Bhai, 34,357 international runs aur 100 centuries.', s: 'भाई, थर्टी फोर थाउज़ेंड, थ्री हंड्रेड फिफ्टी सेवन इंटरनेशनल रन्स, और हंड्रेड सेंचुरीज़!', m: 'proof', shot: 'wide', b: ['Sachin', '34,357', 'runs, 100 centuries'] },
    { t: 'Aur kya proof chahiye tujhe?', s: 'और क्या प्रूफ चाहिए तुझे?', m: 'ask', shot: 'kanakTight' }] },
  { by: 'ankit', o: 'think', c: [
    { t: 'Stats toh dekh, bhai!', s: 'स्टैट्स तो देख, भाई!', m: 'ask', shot: 'ankit' },
    { t: 'Virat ka average 52.9 hai, Sachin ka 48.5.', s: 'विराट का एवरेज फिफ्टी टू पॉइंट नाइन है, सचिन का फोर्टी एट पॉइंट फाइव।', m: 'explain', shot: 'wide', b: ['International average', '52.9 vs 48.5', 'Virat  |  Sachin'] },
    { t: 'Aur ODI mein Virat ki 57 centuries hain, Sachin ki 49!', s: 'और ओ डी आई में विराट की फिफ्टी सेवन सेंचुरीज़ हैं, सचिन की फोर्टी नाइन!', m: 'proof', b: ['ODI centuries', '57 vs 49', 'Virat  |  Sachin'] }] },
  { by: 'kanak', o: 'surprised', c: [
    { t: 'Ruk ja!', s: 'रुक जा!', m: 'stop', shot: 'kanakTight' },
    { t: 'Sachin ne 24 saal international cricket khela hai.', s: 'सचिन ने चौबीस साल इंटरनेशनल क्रिकेट खेला है।', m: 'explain', shot: 'kanak' },
    { t: '15,921 Test runs, 51 Test centuries.', s: 'फिफ्टीन थाउज़ेंड, नाइन हंड्रेड ट्वेंटी वन टेस्ट रन्स, फिफ्टी वन टेस्ट सेंचुरीज़!', m: 'proof', shot: 'wide', b: ['Sachin', '15,921', 'Test runs, 51 centuries'] },
    { t: 'Duniya ke best bowlers ko dhoya hai usne!', s: 'दुनिया के बेस्ट बोलर्स को धोया है उसने!', m: 'cheer', shot: 'kanak' }] },
  { by: 'ankit', o: 'think', c: [
    { t: 'Chal, maan liya.', s: 'चल, मान लिया।', m: 'ask', shot: 'ankit' },
    { t: 'Par chase mein Virat jaisa koi nahi!', s: 'पर चेज़ में विराट जैसा कोई नहीं!', m: 'proof', shot: 'ankitTight' },
    { t: '2022 World Cup mein Pakistan ke against woh 82 yaad hai na?', s: 'ट्वेंटी ट्वेंटी टू वर्ल्ड कप में पाकिस्तान के अगेंस्ट वो एटी टू याद है ना?', m: 'point', shot: 'wide', b: ['Virat vs Pakistan', '82*', 'T20 World Cup 2022'] }] },
  { by: 'kanak', o: 'rest', c: [
    { t: 'Bilkul yaad hai!', s: 'बिल्कुल याद है!', m: 'cheer', shot: 'kanak' },
    { t: 'Par Sachin ne poore desh ki ummeedein uthayi hain.', s: 'पर सचिन ने पूरे देश की उम्मीदें उठाई हैं।', m: 'controlPress' },
    { t: 'Aur 22 saal wait karke 2011 ka World Cup jeeta!', s: 'और बाईस साल वेट करके ट्वेंटी इलेवन का वर्ल्ड कप जीता!', m: 'proof', shot: 'wide', b: ['Sachin', '2011', 'World Cup winner'] }] },
  { by: 'ankit', o: 'rest', c: [{ t: 'Matlab tere liye Sachin greatest hai, uski legacy ki wajah se?', s: 'मतलब तेरे लिए सचिन ग्रेटेस्ट है, उसकी लेगसी की वजह से?', m: 'think', shot: 'ankit' }] },
  { by: 'kanak', o: 'rest', c: [{ t: 'Aur tere liye Virat, uski consistency ki wajah se?', s: 'और तेरे लिए विराट, उसकी कंसिस्टेंसी की वजह से?', m: 'point', shot: 'kanak' }] },
  { by: 'ankit', o: 'rest', c: [{ t: 'Exactly!', s: 'एग्ज़ैक्टली!', m: 'cheer', shot: 'ankitTight' }] },
  { by: 'kanak', o: 'rest', c: [{ t: 'Toh chal, comments mein decide karte hain!', s: 'तो चल, कमेंट्स में डिसाइड करते हैं!', m: 'comment', shot: 'kanak' }] },
  { by: 'both', c: [
    { t: 'Sachin ya Virat?', s: 'सचिन या विराट?', m: 'ask', shot: 'wide', b: ["India's greatest batter?", 'Sachin ya Virat?', 'Comment karo!'] },
    { t: 'Comment karo, aur batao kyun!', s: 'कमेंट करो, और बताओ क्यों!', m: 'comment' }] },
];
