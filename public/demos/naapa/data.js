/* Demo data and business rules. Everything here is invented. */
const iso = d => d.toISOString().slice(0, 10);
const localToday = () => { const n = new Date(); return iso(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))); };
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5);

/* Measurements. Limits are samples: an experienced tailor must set the real ones. All in inches. */
const M = {
  bust: { n: 'Bust', hi: 'छाती', gu: 'છાતી', kind: 'girth', y: 120, w: 49, min: 26, max: 60, ease: 2, how: 'Wrap the tape around the fullest part. Keep it level at the back.', howHi: 'सबसे चौड़े हिस्से पर टेप लपेटें। पीछे से टेप सीधा रखें।', howGu: 'સૌથી પહોળા ભાગ પર ટેપ વીંટો. પાછળથી ટેપ સીધી રાખો.', miss: 'The tape often slips down at the back. Ask someone to check it.' },
  underbust: { n: 'Under bust', hi: 'छाती के नीचे', gu: 'છાતીની નીચે', kind: 'girth', y: 142, w: 42, min: 22, max: 54, ease: 1, how: 'Wrap the tape just below the bust, where a bra band sits.', howHi: 'छाती के ठीक नीचे टेप लपेटें।', howGu: 'છાતીની બરાબર નીચે ટેપ વીંટો.', miss: 'Breathe out normally. Do not hold your breath.' },
  waist: { n: 'Waist', hi: 'कमर', gu: 'કમર', kind: 'girth', y: 170, w: 37, min: 20, max: 60, ease: 1, how: 'Measure where you will wear the skirt or trousers, not where your jeans sit.', howHi: 'जहाँ लहंगा या पजामा बाँधेंगे, वहाँ नापें।', howGu: 'જ્યાં ચણિયો કે પાયજામો બાંધશો ત્યાં માપો.', miss: 'Do not pull the tape tight. One finger should fit under it.' },
  hip: { n: 'Hip', hi: 'कूल्हा', gu: 'નિતંબ', kind: 'girth', y: 214, w: 50, min: 28, max: 64, ease: 2, how: 'Stand with feet together. Measure around the fullest part.', howHi: 'पैर मिलाकर खड़े हों। सबसे चौड़े हिस्से पर नापें।', howGu: 'પગ ભેગા રાખીને ઊભા રહો. સૌથી પહોળા ભાગ પર માપો.', miss: 'Empty your pockets first.' },
  shoulder: { n: 'Shoulder', hi: 'कंधा', gu: 'ખભો', kind: 'line', p: [78, 72, 162, 72], min: 11, max: 24, ease: 0, how: 'Measure across the back, from one shoulder bone to the other.', howHi: 'पीठ पर एक कंधे की हड्डी से दूसरी तक नापें।', howGu: 'પીઠ પર એક ખભાના હાડકાથી બીજા સુધી માપો.', miss: 'This one needs a second person.' },
  armhole: { n: 'Armhole', hi: 'मुड्ढा', gu: 'મૂંઢો', kind: 'ring', c: [76, 92, 13, 22], min: 11, max: 28, ease: 1, how: 'Go around the arm where it joins the body.', howHi: 'जहाँ बाँह शरीर से जुड़ती है, वहाँ गोल नापें।', howGu: 'જ્યાં હાથ શરીર સાથે જોડાય છે ત્યાં ગોળ માપો.', miss: 'Relax your arm by your side after placing the tape.' },
  sleeve: { n: 'Sleeve length', hi: 'आस्तीन की लंबाई', gu: 'બાંયની લંબાઈ', kind: 'line', p: [78, 74, 46, 196], min: 3, max: 28, ease: 0, how: 'Measure from the shoulder bone to where you want the sleeve to end.', howHi: 'कंधे की हड्डी से वहाँ तक नापें जहाँ आस्तीन ख़त्म होनी चाहिए।', howGu: 'ખભાના હાડકાથી બાંય પૂરી થાય ત્યાં સુધી માપો.', miss: 'Bend your elbow slightly for a long sleeve.' },
  bicep: { n: 'Upper arm', hi: 'बाजू', gu: 'બાવડું', kind: 'ring', c: [65, 122, 14, 6], min: 7, max: 24, ease: 1, how: 'Measure around the fullest part of your upper arm.', howHi: 'बाजू के सबसे चौड़े हिस्से पर नापें।', howGu: 'બાવડાના સૌથી પહોળા ભાગ પર માપો.', miss: 'Keep the arm relaxed, not flexed.' },
  blouseLen: { n: 'Blouse length', hi: 'ब्लाउज़ की लंबाई', gu: 'બ્લાઉઝની લંબાઈ', kind: 'line', p: [104, 62, 104, 156], min: 9, max: 24, ease: 0, how: 'From the top of the shoulder, over the bust, to where the blouse should end.', howHi: 'कंधे के ऊपर से छाती पर होते हुए ब्लाउज़ के अंत तक।', howGu: 'ખભાની ઉપરથી છાતી પર થઈને બ્લાઉઝના છેડા સુધી.', miss: 'Decide how much waist you want to show first.' },
  neckDepth: { n: 'Front neck depth', hi: 'आगे के गले की गहराई', gu: 'આગળના ગળાની ઊંડાઈ', kind: 'line', p: [120, 58, 120, 104], min: 2, max: 12, ease: 0, how: 'From the base of the neck down to where the neckline should sit.', howHi: 'गले के नीचे से वहाँ तक जहाँ गला चाहिए।', howGu: 'ગળાના મૂળથી ગળું જોઈએ ત્યાં સુધી.', miss: 'Stand in front of a mirror to choose the depth.' },
  skirtLen: { n: 'Skirt length', hi: 'लहंगे की लंबाई', gu: 'ચણિયાની લંબાઈ', kind: 'line', p: [160, 170, 172, 340], min: 28, max: 50, ease: 0, how: 'Wear the shoes you will wear at the event. Measure from the waist to the floor.', howHi: 'कार्यक्रम वाले जूते पहनकर कमर से ज़मीन तक नापें।', howGu: 'પ્રસંગે પહેરવાના ચંપલ પહેરીને કમરથી જમીન સુધી માપો.', miss: 'Measuring barefoot makes the skirt too short.' },
  chest: { n: 'Chest', hi: 'सीना', gu: 'છાતી', kind: 'girth', y: 120, w: 49, min: 28, max: 62, ease: 4, how: 'Wrap the tape under the arms, around the fullest part of the chest.', howHi: 'बगल के नीचे से सीने के सबसे चौड़े हिस्से पर नापें।', howGu: 'બગલ નીચેથી છાતીના સૌથી પહોળા ભાગ પર માપો.', miss: 'Keep your arms down once the tape is in place.' },
  neck: { n: 'Neck', hi: 'गर्दन', gu: 'ગરદન', kind: 'girth', y: 52, w: 14, min: 11, max: 22, ease: 0.5, how: 'Measure around the base of the neck, where a collar sits.', howHi: 'गर्दन के नीचे, जहाँ कॉलर आता है, वहाँ नापें।', howGu: 'ગરદનના મૂળમાં, જ્યાં કોલર આવે ત્યાં માપો.', miss: 'Leave room for one finger.' },
  length: { n: 'Garment length', hi: 'कपड़े की लंबाई', gu: 'કપડાની લંબાઈ', kind: 'line', p: [146, 66, 150, 290], min: 24, max: 62, ease: 0, how: 'From the top of the shoulder down to where the garment should end.', howHi: 'कंधे के ऊपर से जहाँ कपड़ा ख़त्म होना चाहिए वहाँ तक।', howGu: 'ખભાની ઉપરથી કપડું પૂરું થાય ત્યાં સુધી.', miss: 'Stand straight and look ahead, not down at the tape.' },
  trouserLen: { n: 'Trouser length', hi: 'पजामे की लंबाई', gu: 'પાયજામાની લંબાઈ', kind: 'line', p: [160, 170, 158, 338], min: 28, max: 48, ease: 0, how: 'From the waist to the ankle bone, along the outside of the leg.', howHi: 'कमर से टखने तक, पैर के बाहर की ओर से नापें।', howGu: 'કમરથી ઘૂંટી સુધી, પગની બહારની બાજુએ માપો.', miss: 'Measure over thin clothing.' }
};
const KEY_MEASURES = ['bust', 'chest', 'waist', 'skirtLen', 'length'];

const TEMPLATES = {
  lehenga: { metres: 9, n: 'Lehenga set', art: 'lehenga', price: 1450, measures: ['bust', 'underbust', 'waist', 'hip', 'shoulder', 'armhole', 'sleeve', 'bicep', 'blouseLen', 'neckDepth', 'skirtLen'], steps: [['Fabric', 'dhruv', 2], ['Dyeing', 'zari', 2], ['Embroidery', 'salim', 7], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 4], ['Finishing', 'jignesh', 2]] },
  blouse: { metres: 1.5, n: 'Sari blouse', art: 'blouse', price: 180, measures: ['bust', 'underbust', 'waist', 'shoulder', 'armhole', 'sleeve', 'bicep', 'blouseLen', 'neckDepth'], steps: [['Fabric', 'dhruv', 1], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 2], ['Finishing', 'jignesh', 1]] },
  anarkali: { metres: 7, n: 'Anarkali', art: 'anarkali', price: 620, measures: ['bust', 'waist', 'hip', 'shoulder', 'armhole', 'sleeve', 'bicep', 'neckDepth', 'length'], steps: [['Fabric', 'dhruv', 2], ['Embroidery', 'salim', 4], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 3], ['Finishing', 'jignesh', 1]] },
  salwar: { metres: 5, n: 'Salwar suit', art: 'salwar', price: 340, measures: ['bust', 'waist', 'hip', 'shoulder', 'armhole', 'sleeve', 'neckDepth', 'length', 'trouserLen'], steps: [['Fabric', 'dhruv', 1], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 3], ['Finishing', 'jignesh', 1]] },
  kurta: { metres: 3, n: 'Kurta', art: 'kurta', price: 220, measures: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'neck', 'length'], steps: [['Fabric', 'dhruv', 1], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 2], ['Finishing', 'jignesh', 1]] },
  sherwani: { metres: 5, n: 'Sherwani', art: 'sherwani', price: 980, measures: ['chest', 'waist', 'hip', 'shoulder', 'armhole', 'sleeve', 'neck', 'length', 'trouserLen'], steps: [['Fabric', 'dhruv', 2], ['Embroidery', 'salim', 5], ['Cutting', 'iqbal', 1], ['Stitching', 'rekha', 4], ['Finishing', 'jignesh', 2]] },
  dupatta: { metres: 2.5, n: 'Dupatta', art: 'dupatta', price: 140, measures: [], steps: [['Fabric', 'dhruv', 1], ['Embroidery', 'salim', 2], ['Finishing', 'jignesh', 1]] }
};
const OPTIONS = {
  Fabric: ['Raw silk', 'Georgette', 'Velvet', 'Organza', 'Chanderi', 'Cotton silk'],
  Neckline: ['Sweetheart', 'Round', 'V-neck', 'Boat', 'High collar'],
  Sleeve: ['Short', 'Elbow', 'Three-quarter', 'Full', 'Sleeveless'],
  Embroidery: ['Zardozi', 'Gota patti', 'Mirror work', 'Resham thread', 'None'],
  Closure: ['Back hooks', 'Side zip', 'Back tie', 'Front buttons'],
  Lining: ['Cotton', 'Satin', 'Crepe']
};
const COLOURS = { Madder: '#a63a32', Rani: '#b52a63', Turmeric: '#d99a1c', Leaf: '#3a7a52', Indigo: '#33448c', Peacock: '#17707a', Wine: '#6d2140', Blush: '#d9a3a0', Ivory: '#e9e2d0', Gold: '#c39a3f', Sky: '#7fa7c9', Charcoal: '#3d4252' };
const STATUSES = ['Draft', 'Quote sent', 'Waiting for measurements', 'Boutique review', 'Waiting for approval', 'Waiting for deposit', 'Ready to start', 'In production', 'Final check', 'Ready to ship', 'Shipped', 'Delivered', 'Closed'];

/* An order can hold several garments: the same step becomes one longer step, in workshop order */
const STEP_ORDER = ['Fabric', 'Dyeing', 'Embroidery', 'Cutting', 'Stitching', 'Finishing'];
const mergeSteps = (types, from = TEMPLATES) => { const out = []; types.forEach(t => from[t].steps.forEach(([n, w, d]) => { const x = out.find(s => s[0] === n); x ? x[2] += d : out.push([n, w, d]); })); const at = n => { const i = STEP_ORDER.indexOf(n); return i < 0 ? 4.5 : i; }; return types.length > 1 ? out.sort((a, b) => at(a[0]) - at(b[0])) : out; };
const mergeMeasures = (types, from = TEMPLATES) => [...new Set(types.flatMap(t => from[t].measures))];
const MSGS = {
  'Quote sent': 'Hi {name}, your quote for the {garment} is ready: {link}',
  'Waiting for measurements': 'Hi {name}, we need your measurements to start planning. It takes about 15 minutes and you will need a tape: {link}',
  'Waiting for approval': 'Hi {name}, your design, measurements and dates are ready to approve: {link}',
  'Waiting for deposit': 'Hi {name}, everything is approved. Your deposit of {amount} holds your place: {link}',
  'Ready to ship': 'Hi {name}, your {garment} is finished. We will ship it once the balance of {amount} is paid: {link}',
  Shipped: 'Hi {name}, your {garment} is on the way. Follow it here: {link}',
  Delivered: 'Hi {name}, how does it fit? Please tell us here: {link}'
};

function seed() {
  const T0 = localToday(), D = n => addDays(T0, n);
  const people = (a, ...rest) => [{ id: 'p1', name: a, rel: 'Self' }, ...rest.map((r, i) => ({ id: 'p' + (i + 2), name: r[0], rel: r[1] }))];
  const customers = [
    ['priya', 'Priya Nair', 'Edison, New Jersey', '18 Maple Court, Edison, NJ 08817', 'New York', 'in', people('Priya Nair', ['Latha Nair', 'Mother'], ['Anu Nair', 'Sister'])],
    ['ananya', 'Ananya Reddy', 'Frisco, Texas', '402 Prairie Lane, Frisco, TX 75034', 'Chicago', 'in', people('Ananya Reddy')],
    ['simran', 'Simran Kaur', 'Fremont, California', '77 Mission Creek Rd, Fremont, CA 94539', 'Los Angeles', 'in', people('Simran Kaur', ['Jasleen Kaur', 'Sister'])],
    ['kavita', 'Kavita Shah', 'Naperville, Illinois', '9 River Oaks Dr, Naperville, IL 60540', 'Chicago', 'cm', people('Kavita Shah', ['Rina Shah', 'Daughter'])],
    ['neha', 'Neha Iyer', 'Bellevue, Washington', '215 Lakeview Ave, Bellevue, WA 98004', 'Los Angeles', 'in', people('Neha Iyer')],
    ['rohan', 'Rohan Mehta', 'Alpharetta, Georgia', '61 Windward Pkwy, Alpharetta, GA 30005', 'New York', 'in', people('Rohan Mehta', ['Arjun Mehta', 'Brother'])],
    ['aisha', 'Aisha Khan', 'Sugar Land, Texas', '1204 Bayou Bend, Sugar Land, TX 77478', 'Chicago', 'in', people('Aisha Khan')],
    ['tara', 'Tara Joshi', 'Quincy, Massachusetts', '33 Harbor St, Quincy, MA 02169', 'New York', 'in', people('Tara Joshi')],
    ['pooja', 'Pooja Menon', 'San Jose, California', '560 Almaden Blvd, San Jose, CA 95110', 'Los Angeles', 'in', people('Pooja Menon')],
    ['lakshmi', 'Lakshmi Rao', 'Cary, North Carolina', '8 Preston Village Way, Cary, NC 27519', 'New York', 'in', people('Lakshmi Rao')],
    ['divya', 'Divya Patel', 'Jersey City, New Jersey', '90 Newark Ave, Jersey City, NJ 07302', 'New York', 'in', people('Divya Patel')],
    ['farah', 'Farah Sheikh', 'Schaumburg, Illinois', '45 Higgins Rd, Schaumburg, IL 60173', 'Chicago', 'in', people('Farah Sheikh')],
    ['priya2', 'Priya N', 'Edison, NJ', '18 Maple Court, Edison, NJ 08817', 'New York', 'in', people('Priya N')],
    ['isha', 'Isha Verma', 'Plano, Texas', '712 Legacy Dr, Plano, TX 75023', 'Chicago', 'in', people('Isha Verma')]
  ].map(([id, name, city, address, tz, unit, ppl], i) => ({ id, name, city, address, tz, unit, people: ppl, lang: 'English', phone: '+1 555 01' + (10 + i), email: name.split(' ')[0].toLowerCase() + '@example.com', since: D(-300 + i * 17), notes: '' }));
  customers.find(c => c.id === 'priya2').phone = customers[0].phone;
  customers.find(c => c.id === 'kavita').credit = [{ at: D(-48), amount: 40, why: 'Sorry for the long sleeves' }];
  customers.find(c => c.id === 'tara').credit = [{ at: D(-30), amount: 60, why: 'Thank you for sending a friend' }];

  const W = { bust: 36, underbust: 31, waist: 30, hip: 39, shoulder: 14.5, armhole: 16.5, sleeve: 10, bicep: 11.5, blouseLen: 14.5, neckDepth: 7, skirtLen: 41, length: 52, trouserLen: 38, chest: 40, neck: 15.5 };
  const sets = {};
  const mkSet = (id, cust, person, type, status, over = {}, extra = {}) => {
    const u = customers.find(c => c.id === cust).unit, vals = {};
    TEMPLATES[type].measures.forEach(k => { const inch = over[k] ?? W[k]; vals[k] = { v: u === 'cm' ? Math.round(inch * 2.54 * 2) / 2 : inch, u }; });
    sets[id] = { id, cust, person, type, status, unit: u, basis: 'body', by: 'Family member', clothing: 'Thin top and leggings', shoes: '2 inch heel', note: '', date: D(-12), version: 1, vals, second: {}, replies: {}, ease: {}, ...extra };
    return id;
  };

  mkSet('m0', 'priya', 'p1', 'lehenga', 'confirmed', { waist: 29.5 }, { date: D(-210) });

  let changeNo = 1;
  const mk = (no, cust, person, type, c1, c2, status, o) => {
    const t = { ...TEMPLATES[type], steps: mergeSteps([type, ...(o.more || []).map(g => g.type)]) }, main = o.price || TEMPLATES[type].price, total = main + (o.more || []).reduce((a, g) => a + g.price, 0), id = 'N-' + no;
    const reached = STATUSES.indexOf(status), dep = Math.round(total * .5);
    const doneUpTo = o.done ?? (reached >= 8 ? 99 : 0);
    const steps = t.steps.map(([name, who, days], i) => ({ id: 's' + i, name, who, days: days + (o.extra && o.extra[i] || 0), status: i < doneUpTo ? 'done' : (i === doneUpTo && status === 'In production' ? (o.doing || 'doing') : 'todo'), note: '', photos: i < doneUpTo ? 1 : 0, actual: i < doneUpTo ? days + ((no + i) % 3 === 0 ? 1 : 0) : 0, ...(who === 'zari' && i < doneUpTo ? { sent: D(-(o.age || 20) + 14), promised: D(-(o.age || 20) + 17), returned: D(-(o.age || 20) + 17) } : {}) }));
    const O0 = { Fabric: 'Raw silk', Neckline: 'Sweetheart', Sleeve: 'Elbow', Embroidery: 'Zardozi', Closure: 'Back hooks', Lining: 'Cotton', ...(o.opts || {}) };
    const depPaid = reached >= 6, balPaid = reached >= 10 || o.balPaid;
    return {
      id, cust, person, status, event: o.event, eventDate: D(o.in), needed: D(o.in - (o.before || 3)), safety: o.safety ?? 14, shipDays: 6,
      created: D(-(o.age || 20)), currency: 'USD', rate: 88,
      garments: [{ type, c1, c2, opts: { Fabric: 'Raw silk', Neckline: 'Sweetheart', Sleeve: 'Elbow', Embroidery: 'Zardozi', Closure: 'Back hooks', Lining: 'Cotton', ...(o.opts || {}) }, price: main }, ...(o.more || [])],
      extras: [], discount: 0, delivery: 65,
      payments: [{ id: 'a', label: 'Deposit', amount: dep, due: reached < 5 ? D(10) : D(-(o.age || 20) + 12), paid: depPaid ? D(-(o.age || 20) + 11) : null, method: depPaid ? 'Card' : '' }, { id: 'b', label: 'Balance', amount: total + 65 - dep, due: D(o.in - 26), paid: balPaid ? D((o.shipped || -4) - 1) : null, method: balPaid ? 'Bank transfer' : '' }],
      refunds: [], costs: { Fabric: Math.round(total * .22 * 88), Labour: Math.round(total * .2 * 88), 'Outside work': Math.round(total * .09 * 88), Fees: Math.round(total * .035 * 88), Remakes: o.remake || 0 },
      duty: 'Customer pays', dutyEst: Math.round(total * .16), dutySource: 'Estimate from courier desk', hs: '', weight: 2.4,
      courier: reached >= 10 ? 'DHL Express' : '', tracking: reached >= 10 ? 'DEMO' + no + '7731' : '', shippedOn: reached >= 10 ? D(o.shipped || -4) : null, deliveredOn: reached >= 11 ? D((o.shipped || -4) + 6) : null,
      steps, set: o.set || null, versions: (o.versions || [{ v: 1, date: D(-(o.age || 20) + 2), note: 'First design', c1, c2, opts: {} }]).map(v => ({ ...v, opts: { ...O0, ...v.opts } })),
      refs: o.refs || [], validUntil: D(-(o.age || 20) + 21), terms: '', hold: null, lost: null,
      dispatch: reached >= 10 ? ['Finished garment', 'Inside the box'].map((note, i) => ({ art: [type, c1, c2, { ...O0, ...(i ? { Sleeve: 'Sleeveless' } : {}) }], note })).slice(0, 1) : [], proof: reached >= 11 ? { by: 'Customer', pics: [] } : null,
      comments: o.comments || [], approval: reached >= 5 ? { name: customers.find(c => c.id === cust).name, at: D(-(o.age || 20) + 9), set: o.set, version: (o.versions || [1]).length } : null,
      changes: (o.changes || []).map(c => ({ id: 'c' + changeNo++, ...c })), problems: o.problems || [], checks: {}, ship: {}, photosShared: true, onHold: false,
      history: [{ at: D(-(o.age || 20)), who: 'Meera Desai', text: 'Created the order' }, ...(o.history || []), ...(reached >= 11 ? [{ at: D((o.shipped || -4) + 6), who: 'Meera Desai', text: 'Marked as delivered' }] : [1, 2, 4, 5].includes(reached) ? [{ at: D(-3), who: 'Meera Desai', text: `Moved to ${status}` }] : [])], messages: o.messages || [], fit: o.fit || null
    };
  };

  const orders = [
    mk(1052, 'isha', 'p1', 'lehenga', 'Peacock', 'Gold', 'Quote sent', { opts: { Fabric: 'Organza', Neckline: 'V-neck', Sleeve: 'Short', Embroidery: 'Mirror work' }, event: 'Wedding', in: 118, age: 2, price: 1680 }),
    mk(1051, 'priya', 'p1', 'lehenga', 'Madder', 'Gold', 'Waiting for measurements', { event: 'Wedding', in: 96, age: 6, price: 1850, more: [{ type: 'blouse', c1: 'Gold', c2: 'Madder', opts: { Fabric: 'Chanderi', Neckline: 'Boat', Sleeve: 'Short', Embroidery: 'None', Closure: 'Back hooks', Lining: 'Cotton' }, price: 180 }], refs: [{ art: ['lehenga', 'Wine', 'Gold', { Sleeve: 'Full', Embroidery: 'Zardozi', Fabric: 'Velvet' }], note: 'Border like this' }, { art: ['blouse', 'Madder', 'Gold', { Sleeve: 'Elbow', Embroidery: 'Mirror work' }], note: 'This sleeve length' }], set: mkSet('m1', 'priya', 'p1', 'lehenga', 'requested', {}, { vals: {}, by: '', clothing: '', shoes: '', date: null }), comments: [{ id: 'k1', x: 30, y: 45, by: 'Priya Nair', text: 'Can the dupatta be a little lighter than the skirt?', done: false, replies: [{ by: 'Meera Desai', text: 'Yes. We will use organza for it.' }] }] }),
    mk(1050, 'kavita', 'p2', 'anarkali', 'Leaf', 'Gold', 'Boutique review', { opts: { Neckline: 'V-neck', Sleeve: 'Full', Embroidery: 'Gota patti' }, event: 'Engagement', in: 64, age: 9, price: 690, safety: 7, set: mkSet('m2', 'kavita', 'p2', 'anarkali', 'submitted', { waist: 41, hip: 38 }, { second: { bust: { v: 91.5, u: 'cm' }, waist: { v: 102, u: 'cm' }, length: { v: 132, u: 'cm' } }, replies: { waist: 'I measured twice. She is wearing it lower than usual.' }, date: D(-1), by: 'Family member' }) }),
    mk(1049, 'ananya', 'p1', 'lehenga', 'Rani', 'Turmeric', 'Waiting for approval', { opts: { Neckline: 'Sweetheart', Sleeve: 'Elbow', Embroidery: 'Mirror work', Fabric: 'Georgette' }, event: 'Sangeet', in: 84, age: 14, price: 1520, set: mkSet('m3', 'ananya', 'p1', 'lehenga', 'confirmed', { bust: 34, underbust: 29.5, waist: 28 }), versions: [{ v: 1, date: D(-12), note: 'First design', c1: 'Rani', c2: 'Gold', opts: { Sleeve: 'Full', Neckline: 'Round' } }, { v: 2, date: D(-8), note: 'Shorter sleeve and warmer dupatta', c1: 'Rani', c2: 'Turmeric', opts: { Sleeve: 'Elbow', Neckline: 'Sweetheart' } }], comments: [{ id: 'k2', x: 50, y: 22, by: 'Ananya Reddy', text: 'Love this neckline.', done: true, replies: [] }, { id: 'k3', x: 58, y: 86, by: 'Meera Desai', text: 'The gold border will be 3 inches wide.', done: false, replies: [] }] }),
    mk(1048, 'tara', 'p1', 'blouse', 'Wine', 'Gold', 'Waiting for deposit', { opts: { Neckline: 'Boat', Sleeve: 'Short', Fabric: 'Velvet' }, event: 'Reception', in: 52, age: 13, price: 210, safety: 5, set: mkSet('m4', 'tara', 'p1', 'blouse', 'confirmed') }),
    mk(1047, 'rohan', 'p1', 'sherwani', 'Ivory', 'Gold', 'Ready to start', { opts: { Neckline: 'High collar', Sleeve: 'Full', Embroidery: 'Resham thread', Closure: 'Front buttons' }, event: 'Wedding', in: 76, age: 18, price: 1120, set: mkSet('m5', 'rohan', 'p1', 'sherwani', 'confirmed', { waist: 34, hip: 40, shoulder: 18, armhole: 19, sleeve: 25, length: 42, trouserLen: 40 }), }),
    mk(1045, 'simran', 'p1', 'lehenga', 'Turmeric', 'Rani', 'In production', { opts: { Embroidery: 'Gota patti', Sleeve: 'Elbow' }, event: 'Wedding', in: 42, age: 34, price: 2100, done: 2, set: mkSet('m6', 'simran', 'p1', 'lehenga', 'confirmed', { bust: 38, underbust: 33, waist: 32, hip: 41, skirtLen: 42 }), changes: [{ text: 'Please add pockets to the skirt.', by: 'Simran Kaur', at: D(-1), status: 'requested', cost: 0, days: 0 }], history: [{ at: D(-24), who: 'Simran Kaur', text: 'Approved design version 1 and measurements' }, { at: D(-23), who: 'Simran Kaur', text: 'Paid the deposit' }] }),
    mk(1044, 'aisha', 'p1', 'anarkali', 'Peacock', 'Gold', 'In production', { opts: { Neckline: 'High collar', Sleeve: 'Full', Fabric: 'Georgette' }, event: 'Nikah', in: 27, age: 30, price: 740, done: 2, set: mkSet('m7', 'aisha', 'p1', 'anarkali', 'confirmed'), doing: 'todo', problems: [{ id: 'q1', step: 'Cutting', by: 'iqbal', text: 'Lining fabric is 1 metre short.', at: D(0), done: false }] }),
    mk(1043, 'pooja', 'p1', 'salwar', 'Sky', 'Ivory', 'In production', { opts: { Neckline: 'Round', Sleeve: 'Three-quarter', Embroidery: 'Resham thread', Fabric: 'Chanderi' }, event: 'Baby shower', in: 34, age: 22, price: 360, safety: 5, done: 1, set: mkSet('m8', 'pooja', 'p1', 'salwar', 'confirmed') }),
    mk(1041, 'lakshmi', 'p1', 'lehenga', 'Wine', 'Blush', 'Final check', { opts: { Fabric: 'Velvet', Sleeve: 'Full', Neckline: 'V-neck' }, event: 'Wedding', in: 41, age: 46, price: 1750, set: mkSet('m9', 'lakshmi', 'p1', 'lehenga', 'confirmed', { bust: 37, waist: 31 }) }),
    mk(1040, 'divya', 'p1', 'anarkali', 'Madder', 'Turmeric', 'Ready to ship', { opts: { Embroidery: 'Mirror work', Neckline: 'Round', Sleeve: 'Elbow' }, event: 'Mehndi', in: 28, age: 41, price: 640, set: mkSet('m10', 'divya', 'p1', 'anarkali', 'confirmed') }),
    mk(1038, 'farah', 'p1', 'lehenga', 'Indigo', 'Gold', 'Shipped', { opts: { Embroidery: 'Resham thread', Sleeve: 'Short' }, event: 'Wedding', in: 22, age: 60, price: 1590, set: mkSet('m11', 'farah', 'p1', 'lehenga', 'confirmed') }),
    mk(1035, 'neha', 'p1', 'lehenga', 'Leaf', 'Rani', 'Delivered', { opts: { Embroidery: 'Resham thread', Fabric: 'Chanderi' }, event: 'Wedding', in: 17, age: 70, price: 1480, shipped: -8, set: mkSet('m12', 'neha', 'p1', 'lehenga', 'confirmed', { bust: 35, waist: 29 }) }),
    mk(1031, 'kavita', 'p1', 'salwar', 'Rani', 'Gold', 'Closed', { opts: { Embroidery: 'Gota patti', Neckline: 'Boat' }, event: 'Diwali', in: -52, age: 118, price: 320, shipped: -70, remake: 2800, set: mkSet('m13', 'kavita', 'p1', 'salwar', 'confirmed', {}, { date: D(-112) }) }),
    mk(1028, 'rohan', 'p2', 'kurta', 'Charcoal', 'Gold', 'Closed', { opts: { Neckline: 'High collar', Sleeve: 'Full', Embroidery: 'None', Closure: 'Front buttons', Fabric: 'Cotton silk' }, event: 'Garba night', in: -78, age: 130, price: 240, shipped: -92, set: mkSet('m14', 'rohan', 'p2', 'kurta', 'confirmed', {}, { date: D(-125) }) })
  ];

  return {
    v: 10, today: T0, staff: 'owner', tailor: 'iqbal', cust: 'N-1051', lang: 'en', tlang: 'en', offline: false, queue: [], nextNo: 1053, plan: 'Boutique', setupDone: ['business', 'templates', 'team', 'order'], hideSetup: false,
    business: { name: 'Kesar & Daughters', city: 'Surat, Gujarat', address: '14 Ring Road Textile Lane, Surat 395002', currency: 'USD', safetyWedding: 14, safetyOther: 5, deposit: 50, returns: 'Custom garments cannot be returned. We cover one free alteration, up to $60, if the finished garment differs from the approved measurements.', photoDays: 90, managerProfit: false, twoStep: true },
    holidays: [{ d: D(16), n: 'Uttarayan' }, { d: D(28), n: 'Republic Day' }],
    team: [
      { id: 'meera', name: 'Meera Desai', role: 'Owner', skill: 'Design', hours: 8, email: 'meera@example.com', on: true },
      { id: 'dhruv', name: 'Dhruv Desai', role: 'Manager', skill: 'Fabric and orders', hours: 8, email: 'dhruv@example.com', on: true },
      { id: 'iqbal', name: 'Iqbal Shaikh', role: 'Tailor', skill: 'Cutting', hours: 8, email: 'iqbal@example.com', on: true },
      { id: 'rekha', name: 'Rekha Solanki', role: 'Tailor', skill: 'Stitching', hours: 7, email: 'rekha@example.com', on: true },
      { id: 'salim', name: 'Salim Ansari', role: 'Tailor', skill: 'Embroidery', hours: 8, email: 'salim@example.com', on: true },
      { id: 'jignesh', name: 'Jignesh Rana', role: 'Tailor', skill: 'Finishing', hours: 8, email: 'jignesh@example.com', on: true, leave: [{ id: 'l1', from: D(20), to: D(22), why: 'Family' }] },
      { id: 'zari', name: 'Rangrez Dye House', role: 'Outside', skill: 'Dyeing', hours: 0, email: 'orders@example.com', on: true }
    ].map(t => ({ ...t, full: t.hours })),
    stock: [
      ['Raw silk', 'Turmeric', 'Lakshmi Silks', 7, 5, 640], ['Raw silk', 'Ivory', 'Lakshmi Silks', 3, 4, 640, { m: 6, eta: D(5) }], ['Raw silk', 'Madder', 'Lakshmi Silks', 24, 8, 640], ['Georgette', 'Peacock', 'Surat Fabric House', 11, 5, 280],
      ['Chanderi', 'Sky', 'Mahesh Handlooms', 6, 4, 420], ['Velvet', 'Wine', 'Surat Fabric House', 8, 4, 560], ['Georgette', 'Rani', 'Surat Fabric House', 14, 5, 280], ['Raw silk', 'Leaf', 'Lakshmi Silks', 9, 5, 640]
    ].map(([fabric, colour, supplier, have, low, cost, way], i) => ({ id: 'f' + (i + 1), fabric, colour, supplier, have, low, cost, way: way || null, moves: [{ at: D(-12), m: have, text: 'Monthly count', who: 'Dhruv Desai' }] })),
    invites: [{ email: 'hetal@example.com', role: 'Tailor', at: D(-2) }],
    customers, sets, orders,
    enquiries: [
      { id: 'e1', name: 'Mira Kapoor', city: 'Austin, Texas', email: 'mira@example.com', event: 'Wedding', date: D(140), type: 'lehenga', budget: 2200, photos: [{ art: ['lehenga', 'Madder', 'Gold', { Sleeve: 'Three-quarter', Fabric: 'Velvet' }], note: 'Colour' }, { art: ['lehenga', 'Wine', 'Turmeric', { Embroidery: 'Mirror work' }], note: 'Mirror work on the hem' }], note: 'Wants deep red with old-gold work. Her sister may order too.', stage: 'New', at: D(0) },
      { id: 'e2', name: 'Sanjana Pillai', city: 'Tampa, Florida', email: 'sanjana@example.com', event: 'Reception', date: D(75), type: 'anarkali', budget: 700, note: 'Asked if emerald georgette is possible.', stage: 'New', at: D(-1) },
      { id: 'e3', name: 'Harpreet Gill', city: 'Yuba City, California', email: 'harpreet@example.com', event: 'Wedding', date: D(102), type: 'sherwani', budget: 1300, note: 'Groom and two brothers. Call after 8 pm Pacific.', stage: 'Talking', at: D(-4) },
      { id: 'e4', name: 'Isha Verma', city: 'Plano, Texas', email: 'isha@example.com', event: 'Wedding', date: D(118), type: 'lehenga', budget: 1700, note: 'Quote N-1052 sent.', stage: 'Quoted', at: D(-6) },
      { id: 'e5', name: 'Zoya Mirza', city: 'Queens, New York', email: 'zoya@example.com', event: 'Eid', date: D(80), type: 'salwar', budget: 300, note: 'Chose a local shop.', stage: 'Lost', reason: 'Price', at: D(-15) }
    ],
    alts: [
      { id: 'A-12', order: 'N-1031', where: 'Sleeve length', amount: '1 inch shorter', urgency: 'Normal', cause: 'Unclear approval', solution: 'Local alteration', cost: 2800, status: 'Done', at: D(-49), note: 'Customer used a tailor in Naperville.' },
      { id: 'A-13', order: 'N-1028', where: 'Neck', amount: '0.5 inch looser', urgency: 'Normal', cause: 'Measuring', solution: 'Partial refund', cost: 1300, status: 'Done', at: D(-74), note: '' }
    ],
    messages: [], msgs: { ...MSGS }, auto: { 'Waiting for measurements': 3, 'Waiting for approval': 2, 'Waiting for deposit': 3, Delivered: 2 },
    notes: [
      { id: 'n1', text: 'Rina Shah\u2019s measurements are ready to review', href: '#/b/measurements/m2', at: D(-1), read: false },
      { id: 'n2', text: 'Simran Kaur asked for a change to N-1045', href: '#/b/orders/N-1045/history', at: D(-1), read: false },
      { id: 'n3', text: 'Iqbal reported a problem on N-1044', href: '#/b/orders/N-1044/work', at: D(0), read: false },
      { id: 'n4', text: 'N-1035 was delivered to Neha Iyer', href: '#/b/orders/N-1035', at: D(-2), read: true }
    ],
    prefs: { late: ['email', 'app'], measure: ['app'], payment: ['email', 'app'], change: ['email', 'app'], delivered: ['app'] },
    templates: JSON.parse(JSON.stringify(TEMPLATES)), views: [{ n: 'Due in 45 days', q: '', st: 'soon' }]
  };
}

/* ---------- state ---------- */
const KEY = 'naapa-demo';
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || S.v !== 10) S = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (e.name === 'QuotaExceededError') toast('This demo is out of space for pictures. New changes last until you close the tab.'); } };

const order = id => S.orders.find(o => o.id === id);
const customer = id => S.customers.find(c => c.id === id);
const member = id => S.team.find(t => t.id === id) || { name: 'Unassigned', skill: '' };
const personOf = o => customer(o.cust).people.find(p => p.id === o.person) || customer(o.cust).people[0];
const tpl = type => S.templates[type];
const setOf = o => o.set && S.sets[o.set];
const titleOf = o => o.garments.map(g => tpl(g.type).n).join(' and ');
const needs = s => s.keys || S.templates[s.type].measures;
const roomOf = (s, k) => s.ease[k] ?? (s.basis === 'garment' ? 0 : (s.base || {})[k] ?? M[k].ease);
/* Amounts are kept in dollars with the order's own rate; the customer sees the currency they were quoted in */
const cash = (o, n) => o.currency === 'INR' ? inr(n * o.rate) : usd(n);
/* Fabric is held for paid orders until cutting ends */
const isCut = o => { const s = o.steps.find(x => x.name === 'Cutting') || o.steps.filter(x => x.name !== 'Repair').pop(); return !s || s.status === 'done'; };
const fabricOf = o => o.garments.reduce((l, g) => { const x = l.find(n => n.fabric === g.opts.Fabric && n.colour === g.c1), m = tpl(g.type).metres || 0; if (x) x.m += m; else l.push({ fabric: g.opts.Fabric, colour: g.c1, m }); return l; }, []);
const stockOf = (fabric, colour) => S.stock.find(i => i.fabric === fabric && i.colour === colour);
const move = (i, m, text, who) => { i.have = Math.max(0, +(i.have + m).toFixed(1)); i.moves.push({ at: S.today, m, text, who }); };
const takeFabric = (o, who) => fabricOf(o).forEach(n => { const i = stockOf(n.fabric, n.colour); if (i) { const over = n.m > i.have; move(i, -n.m, `Cut for ${o.id}${over ? '. The count was too low, so count this roll again' : ''}`, who); } });
const totalOf = o => o.garments.reduce((a, g) => a + g.price, 0) + o.extras.reduce((a, e) => a + e.price, 0) - o.discount + o.delivery;
const paidOf = o => o.payments.filter(p => p.paid).reduce((a, p) => a + p.amount, 0) - o.refunds.reduce((a, r) => a + r.amount, 0);
const dueOf = o => o.payments.filter(p => !p.paid).reduce((a, p) => a + p.amount, 0);
const at = (o, ...st) => st.includes(o.status);
const stageNo = o => STATUSES.indexOf(o.status);

/* ---------- planning rule: latest start = needed-by - safety - delivery - remaining work ---------- */
const isAway = (who, d) => { const t = member(who); return (t.leave || []).some(l => l.from <= d && l.to >= d) || !!t.off && new Date(d + 'T00:00:00Z').getUTCDay() === t.off; };
/* With a person, a working day is also one they are here for */
const isWork = (d, who) => new Date(d + 'T00:00:00Z').getUTCDay() !== 0 && !S.holidays.some(h => h.d === d) && !(who && isAway(who, d));
/* Step times assume the person's normal day. Shorter days stretch them. */
const stepDays = s => { const t = member(s.who); return t.hours && t.full ? Math.ceil(s.days * t.full / t.hours) : s.days; };
const nextWork = (d, who) => { while (!isWork(d, who)) d = addDays(d, 1); return d; };
const workEnd = (start, days, who) => { let d = nextWork(start, who), left = days - 1; while (left > 0) { d = nextWork(addDays(d, 1), who); left--; } return d; };
const workBetween = (a, b) => { if (a === b) return 0; const sign = a < b ? 1 : -1; let [x, y] = sign > 0 ? [a, b] : [b, a], n = 0; while (x < y) { x = addDays(x, 1); if (isWork(x)) n++; } return n * sign; };
const shipBy = o => addDays(o.needed, -(o.safety + o.shipDays));

/* One person works on one job at a time; earlier deadlines go first. Outside suppliers can take several jobs. */
function schedule(list = S.orders) {
  const free = {}, plan = {};
  const active = list.filter(o => at(o, 'Ready to start', 'In production') && !o.onHold).sort((a, b) => shipBy(a) < shipBy(b) ? -1 : 1);
  const early = list.filter(o => stageNo(o) >= 0 && stageNo(o) < 6);
  const run = (o, begin, book) => {
    let cur = begin; const bars = [];
    o.steps.filter(s => s.status !== 'done').forEach(s => {
      let st = nextWork(cur, s.who);
      const outside = member(s.who).role === 'Outside';
      if (book && !outside && free[s.who] && free[s.who] > st && s.status !== 'doing') st = nextWork(free[s.who], s.who);
      const en = workEnd(st, stepDays(s), s.who);
      if (book && !outside) free[s.who] = addDays(en, 1);
      bars.push({ step: s, start: st, end: en }); cur = addDays(en, 1);
    });
    const finish = bars.length ? bars[bars.length - 1].end : begin;
    plan[o.id] = { bars, finish, shipBy: shipBy(o), slack: workBetween(finish, shipBy(o)) };
  };
  active.forEach(o => run(o, S.today, true));
  early.forEach(o => run(o, addDays(S.today, Math.max(1, (6 - stageNo(o)) * 2)), false));
  list.filter(o => at(o, 'Final check', 'Ready to ship')).forEach(o => { plan[o.id] = { bars: [], finish: S.today, shipBy: shipBy(o), slack: workBetween(S.today, shipBy(o)) }; });
  return plan;
}
const riskOf = (o, p = schedule()) => {
  if (stageNo(o) >= 10 || stageNo(o) < 0) return 'none';
  const x = p[o.id]; if (!x) return 'none';
  return x.slack <= 0 ? 'late' : x.slack < 3 ? 'risk' : 'ok';
};
const riskText = (o, p) => { const x = p[o.id], r = riskOf(o, p); if (r === 'none') return ''; const n = Math.abs(x.slack); return r === 'late' ? (x.slack === 0 ? 'No spare days left' : `${n} working day${n === 1 ? '' : 's'} late`) : `${n} spare working day${n === 1 ? '' : 's'}`; };

/* ---------- measurement checks ---------- */
const toIn = x => x == null ? null : (x.u === 'cm' ? x.v / 2.54 : x.v);
const show = (x, u) => { if (x == null) return '\u2013'; const i = toIn(x), n = u === 'cm' ? i * 2.54 : i; return (Math.round(n * (u === 'cm' ? 10 : 4)) / (u === 'cm' ? 10 : 4)) + (u === 'cm' ? ' cm' : ' in'); };
function checkOne(k, x, vals = {}) {
  const m = M[k], i = toIn(x);
  if (i == null || Number.isNaN(i)) return { level: 'stop', msg: 'Enter a number.' };
  if (i < m.min || i > m.max) {
    if (x.u === 'in' && x.v / 2.54 >= m.min && x.v / 2.54 <= m.max) return { level: 'stop', msg: `${x.v} inches is not possible here. Did you read the centimetre side of the tape?`, fix: { v: x.v, u: 'cm' } };
    if (x.u === 'cm' && x.v >= m.min && x.v <= m.max) return { level: 'stop', msg: `${x.v} cm is too small here. Did you read the inch side of the tape?`, fix: { v: x.v, u: 'in' } };
    return { level: 'stop', msg: 'This number is outside the range we can make. Please measure again.' };
  }
  const g = n => toIn(vals[n]);
  const ask = msg => ({ level: 'ask', msg });
  if (k === 'underbust' && g('bust') && i >= g('bust')) return ask('This is the same as or larger than the bust. Can you check both?');
  if (k === 'hip' && g('waist') && i < g('waist')) return ask('The hip is smaller than the waist. That can be right. Please check once.');
  if (k === 'waist' && g('hip') && i > g('hip')) return ask('The waist is larger than the hip. That can be right. Please check once.');
  if (k === 'waist' && (g('bust') || g('chest')) && i > (g('bust') || g('chest')) + 4) return ask('The waist is much larger than the bust or chest. Please check once.');
  if (k === 'bicep' && g('armhole') && i > g('armhole')) return ask('The upper arm is larger than the armhole. Please check both.');
  return null;
}
function flagsOf(set) {
  const out = {};
  Object.keys(set.vals).forEach(k => {
    const c = checkOne(k, set.vals[k], set.vals); if (c) out[k] = c;
    const s = set.second[k];
    if (s && Math.abs(toIn(s) - toIn(set.vals[k])) > .5) out[k] = { level: 'ask', msg: `The second reading was ${show(s, set.unit)}, not ${show(set.vals[k], set.unit)}.` };
  });
  return out;
}
const garmentSize = (set, k) => { const e = roomOf(set, k); return { v: Math.round((toIn(set.vals[k]) + e) * 4) / 4, u: 'in' }; };

/* ---------- order changes ---------- */
const log = (o, text, who = 'Meera Desai') => o.history.push({ at: S.today, who, text });
const notify = (text, href) => S.notes.unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 5), text, href, at: S.today, read: false });
function setStatus(o, st, who, text) { o.status = st; log(o, text || `Moved to ${st}`, who); }
function newSet(o) {
  const id = 'm' + (Object.keys(S.sets).length + 1) + '-' + o.id, types = o.garments.map(g => g.type);
  S.sets[id] = { id, cust: o.cust, person: o.person, type: o.garments[0].type, status: 'requested', unit: customer(o.cust).unit, basis: 'body', by: '', clothing: '', shoes: '', note: '', date: null, version: 1, vals: {}, second: {}, replies: {}, ease: {}, keys: mergeMeasures(types, S.templates), base: Object.assign({}, ...types.map(t => S.templates[t].ease || {})) };
  o.set = id;
}
