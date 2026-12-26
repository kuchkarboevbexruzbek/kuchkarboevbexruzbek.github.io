// The world is written in Uzbek; show it in English unless the portfolio's UZ toggle is chosen.
(() => {
  let choice = null;
  try { choice = localStorage.getItem('portfolio-language'); } catch {}
  if (choice === 'uz') return;

  const text = {
    'Bexruzbek Kuchkarboev — interaktiv 3D portfolio': 'Bexruzbek Kuchkarboev — interactive 3D portfolio',
    'Bexruzbek Kuchkarboevning interaktiv portfoliosi: mashina haydash, 3D loyihalar, musiqa va sertifikatlar.': 'Bexruzbek Kuchkarboev’s interactive portfolio: driving, 3D projects, music and certificates.',
    'Bandargoh': 'Harbour', 'BANDARGOH': 'HARBOUR', 'Bandargoh poygasi': 'Harbour race', 'Bandargoh halqasi': 'Harbour loop',
    'Vaqtli poyga': 'Time trial', 'Poygani boshlash': 'Start race', 'Qayta poyga': 'Race again', 'Bekor qilish': 'Cancel',
    'Marra!': 'Finish!', 'Startga tayyorlaning': 'Get ready', 'Teskari yo‘nalish': 'Wrong way',
    'Tezlik': 'Speed', 'km/soat': 'km/h',
    'To‘g‘ri yuring': 'Go straight', 'Orqaga buriling': 'Turn around', 'Chapga buriling': 'Turn left', 'O‘ngga buriling': 'Turn right',
    'Bexruzbek olami': 'Bexruzbek’s world', 'Xush kelibsiz!': 'Welcome!', 'Men': 'I’m',
    'va raqamli ijodkorman. Kod, dizayn va sun’iy intellekt bilan interaktiv saytlar va 3D hikoyalar yarataman.': 'and a digital creator. I build interactive websites and 3D stories with code, design and AI.',
    'Bu mening interaktiv portfoliom. Mashinani haydab, loyihalarim, xizmatlarim va tajribalarim bilan tanishing.': 'This is my interactive portfolio. Drive around to discover my projects, services and experiments.',
    'Loyihangizni Telegramda muhokama qilamiz →': 'Discuss your project on Telegram →',
    'Sertifikatlarni ko‘rish': 'View certificates', 'Bandargoh trassasiga borish': 'Go to the harbour track',
    'V — orqa kamera va yonbosh ko‘rinishni almashtirish.': 'V — switch between rear camera and angled view.',
    'Kamera': 'Camera', 'Orqadan': 'Rear', 'Yonboshdan': 'Angled', 'Musiqa': 'Music', 'Musiqani tanlash': 'Choose music',
    'Sayohatni boshlang': 'Start the journey',
    'Natijalar shu brauzerda saqlanadi. Kuchkarboev — 26 soniya — sayt egasi kiritgan boshlang‘ich rekord.': 'Results are saved in this browser. Kuchkarboev — 26 seconds — is the starting record set by the site owner.',
    'Sayohatingiz uchun shu qurilmada xabar qoldiring.': 'Leave a message about your visit on this device.',
    '- Xabarlar faqat shu brauzerda ko‘rinadi': '- Messages are visible only in this browser',
    '- Ko‘pi bilan 30 ta xabar saqlanadi': '- Up to 30 messages are kept',
    '- Eski xabarlar yangilari bilan almashtiriladi': '- Old messages are replaced by new ones',
    '- Bayroqni tanlang': '- Choose a flag', '- Haqorat yozmang': '- No insults', '- Xabar uzunligi: 30 ta belgigacha': '- Message length: up to 30 characters',
    'Lokal xabarlar yoqilgan. Xabar saqlanadi va shu joyda ko‘rinadi; boshqa tashrif buyuruvchilarga yuborilmaydi.': 'Local messages are on. A message is saved and shown here; it is not sent to other visitors.',
    'Loyiha haqida': 'About the project', 'Texnologiyalar': 'Technology',
    'Three.js va TSL — 3D tasvir hamda effektlar; Rapier — fizika; Howler.js — ovoz.': 'Three.js and TSL — 3D rendering and effects; Rapier — physics; Howler.js — sound.',
    'Fon musiqalari sayt egasi taqdim etgan fayllardan tuzilgan. Musiqani sozlamalarda tanlashingiz mumkin.': 'Background music comes from files provided by the site owner. You can choose a track in the options.',
    'Ismingiz': 'Your name', 'Yopish': 'Close', 'Sertifikatlar': 'Certificates',
    'Bexruzbek Kuchkarboev · Oquv sertifikatlari': 'Bexruzbek Kuchkarboev · Training certificates',
    'Bexruzbek Kuchkarboev — Certified Cyber Security Analyst sertifikati': 'Bexruzbek Kuchkarboev — Certified Cyber Security Analyst certificate',
    'Bexruzbek Kuchkarboev — Certified Blue Team Fundamentals sertifikati': 'Bexruzbek Kuchkarboev — Certified Blue Team Fundamentals certificate',
    'Bexruzbek Kuchkarboev — AI Creation First Steps Higgsfield Academy sertifikati': 'Bexruzbek Kuchkarboev — AI Creation First Steps certificate from Higgsfield Academy',
    'Higgsfield sertifikatini tasdiqlash →': 'Verify the Higgsfield certificate →',
    'Rasmni bosib, to‘liq hajmda ko‘ring.': 'Click an image to see it full size.',
    'Aloqa': 'Contact', 'G‘oyangiz haqida yozing — interaktiv sayt, portfolio yoki 3D hikoyani birga yaratamiz.': 'Tell me your idea — let’s build an interactive site, portfolio or 3D story together.',
    'Telegramni ochish': 'Open Telegram', 'Shaxsiy xabar': 'Direct message', 'Loyiha bo‘yicha bevosita Telegram orqali bog‘laning.': 'Contact me on Telegram about your project.',
    'Yozish': 'Write', 'Bandargoh poygasining startiga borish': 'Go to the harbour race start',
    'ENTER — XARITANI OCHISH': 'ENTER — OPEN MAP', 'LOKAL REKORDLAR': 'LOCAL RECORDS', 'LOKAL': 'LOCAL', 'Lokal': 'Local',
    'Davrni tanlang': 'Choose a period', 'BOSHLASH UCHUN': 'TO START',
    'Xabarlar va rekordlar shu brauzerda saqlanadi. Umumiy onlayn server ulanmagan.': 'Messages and records are saved in this browser. No shared online server is connected.',
    'Ko‘nikmalar': 'Skills', 'Loyihalar': 'Projects'
  };
  const patterns = [
    [/^Qirg‘oqqacha (\d+) m$/, 'Shore: $1 m'],
    [/^(\d+)% · 1 aylana$/, '$1% · 1 lap'],
    [/^1 aylana · (\d+) m$/, '1 lap · $1 m'],
    [/^Rekord (.+)$/, 'Best $1']
  ];
  window.portfolioText = value => {
    if (typeof value !== 'string') return value;
    const key = value.replace(/\s+/g, ' ').trim();
    if (Object.hasOwn(text, key)) return text[key];
    for (const [pattern, result] of patterns) if (pattern.test(key)) return key.replace(pattern, result);
    return value;
  };
  document.documentElement.lang = 'en';
  document.title = window.portfolioText(document.title);
  for (const meta of document.querySelectorAll('meta[content]')) meta.content = window.portfolioText(meta.content);
})();
