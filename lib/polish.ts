import type { Lang } from './i18n.ts';

/**
 * Rules that make an auto24 advert read like the hand-made BMW page. No AI and no outside service: every rule is below,
 * so it costs nothing per car. What no rule knows is shown exactly as Neeme typed it, never dropped.
 */
type Text = { et: string; ru: string; en: string };
export type Said = { text: string; lang: Lang };

/* ---------- names ---------- */
// "Mondeo TITANIUM" -> Mondeo + Titanium (grey in the heading). A name no rule knows stays in one piece.
const VARIANT = /^(.+?)\s+((?:maxi|long|extra-?lang|titanium|momentum|inscription|r-design|grand|clubman|sports? tourer|x-?drive|quattro|4matic|comfortline|highline|trendline|s-?line|elegance|ambiente|executive|business|n1)\b.*)$/i;
const calm = (w: string) => (/^x-?drive$/i.test(w) ? 'xDrive' : /^\p{Lu}{4,}$/u.test(w) ? w[0] + w.slice(1).toLowerCase() : w);
export function carName(raw: string) {
  const name = raw.split(/\s+/).map(calm).join(' ');
  const m = name.match(VARIANT);
  return m ? { model: m[1], variant: m[2] } : { model: name, variant: '' };
}

/* ---------- equipment ---------- */
type Rule = [RegExp, ...([string, string, string] | [(m: RegExpMatchArray) => Text])];
const tyres = (m: RegExpMatchArray): Text => {
  const brand = m[1].trim().split(/\s+/).map(calm).join(' '), w = /^talve/i.test(m[2]);
  const name = brand.replace(/\s*uueväärilised$/i, '');
  return { et: `${brand} ${w ? 'talverehvid' : 'suverehvid'}`, ru: `${w ? 'Зимние' : 'Летние'} шины ${name}`, en: `${name} ${w ? 'winter' : 'summer'} tyres` };
};
const inch = (m: RegExpMatchArray): Text => ({ et: `${m[1]}" valuveljed`, ru: `Литые диски ${m[1]}"`, en: `${m[1]}" alloy wheels` });
// In the order they are shown: comfort, driving aids, lights, the rest. Everything else stays under "Kogu varustus".
const PICKS: Rule[] = [
  [/^istmete materjal: nahk/i, 'Nahksisu', 'Кожаный салон', 'Leather interior'],
  [/^istmete materjal: poolnahk/i, 'Poolnahksisu', 'Комбинированный кожаный салон', 'Part-leather interior'],
  [/^istmete materjal: alcantara/i, 'Alcantara-sisu', 'Салон из алькантары', 'Alcantara interior'],
  [/kliimaautomaatik/i, 'Kliimaautomaatik', 'Климат-контроль', 'Automatic climate control'],
  [/^kliimaseade: konditsioneer/i, 'Konditsioneer', 'Кондиционер', 'Air conditioning'],
  [/eelsoojendus|seisusoojendus|webasto/i, 'Eelsoojendus', 'Предпусковой подогрев', 'Parking heater'],
  [/^navigatsiooniseade/i, 'Navigatsioon', 'Навигация', 'Navigation'],
  [/^info kuvamine esiklaasile|head[- ]?up/i, 'Head-up display', 'Проекционный дисплей (head-up)', 'Head-up display'],
  [/^digitaalne näidikutepaneel/i, 'Digitaalne näidikupaneel', 'Цифровая приборная панель', 'Digital instrument panel'],
  [/^apple carplay/i, 'Apple CarPlay', 'Apple CarPlay', 'Apple CarPlay'],
  [/^android auto/i, 'Android Auto', 'Android Auto', 'Android Auto'],
  [/^võtmeta avamine/i, 'Võtmeta avamine', 'Бесключевой доступ', 'Keyless entry'],
  [/^võtmeta käivitus/i, 'Võtmeta käivitus', 'Запуск без ключа', 'Keyless start'],
  [/^panoraamkatus/i, 'Panoraamkatus', 'Панорамная крыша', 'Panoramic roof'],
  [/^katuseluuk/i, 'Katuseluuk', 'Люк в крыше', 'Sunroof'],
  [/elektriliselt reguleeritavad istmed.*mälu/i, 'Elektriliselt reguleeritavad istmed mäluga', 'Электрорегулировка сидений с памятью', 'Electric seats with memory'],
  [/elektriliselt reguleeritavad istmed/i, 'Elektriliselt reguleeritavad istmed', 'Электрорегулировка сидений', 'Electric seats'],
  [/^ergo ?comfort juhiiste/i, 'Ergo Comfort juhiiste', 'Сиденье водителя Ergo Comfort', "Ergo Comfort driver's seat"],
  [/^4x istmesoojendused/i, '4 istmesoojendust', 'Подогрев четырёх сидений', 'Four heated seats'],
  [/istmesoojendus/i, 'Istmesoojendused', 'Подогрев сидений', 'Heated seats'],
  [/^soojendusega rool/i, 'Soojendusega rool', 'Подогрев руля', 'Heated steering wheel'],
  [/soojendusega esiklaas/i, 'Soojendusega esiklaas', 'Подогрев лобового стекла', 'Heated windscreen'],
  [/^parkimisandurid \(ees, taga/i, 'Parkimisandurid ees ja taga', 'Парктроники спереди и сзади', 'Front and rear parking sensors'],
  [/^parkimisandurid \(taga/i, 'Parkimisandurid taga', 'Парктроники сзади', 'Rear parking sensors'],
  [/^parkimisandurid/i, 'Parkimisandurid', 'Парктроники', 'Parking sensors'],
  [/^parkimiskaamera/i, 'Parkimiskaamera', 'Камера парковки', 'Parking camera'],
  [/^püsikiiruse hoidja \(eessõitja|distronic/i, 'Distantsi hoidev püsikiirusehoidja', 'Адаптивный круиз-контроль', 'Adaptive cruise control'],
  [/^püsikiiruse ?hoidja/i, 'Püsikiirusehoidja', 'Круиз-контроль', 'Cruise control'],
  [/^sõiduraja hoidmise/i, 'Sõiduraja hoidmise abisüsteem', 'Система удержания в полосе', 'Lane keeping assist'],
  [/^sõiduraja vahetamise/i, 'Sõiduraja vahetamise abisüsteem', 'Ассистент смены полосы', 'Lane change assist'],
  [/^pimenurga/i, 'Pimenurga hoiatus', 'Контроль слепых зон', 'Blind spot warning'],
  [/^kokkupõrget ennetav/i, 'Kokkupõrget ennetav pidurisüsteem', 'Система предотвращения столкновений', 'Collision prevention braking'],
  [/^liiklusmärkide/i, 'Liiklusmärkide tuvastus', 'Распознавание дорожных знаков', 'Traffic sign recognition'],
  [/^juhi väsimuse/i, 'Juhi väsimuse tuvastus', 'Контроль усталости водителя', 'Driver fatigue detection'],
  [/^kaugtulede/i, 'Kaugtulede assistent', 'Ассистент дальнего света', 'High beam assist'],
  [/^xenon/i, 'Xenon-esituled', 'Ксеноновые фары', 'Xenon headlights'],
  [/^led \(.*lähituled/i, 'LED-esituled', 'Светодиодные фары', 'LED headlights'],
  [/^kurvituled/i, 'Kurvituled', 'Поворотный свет', 'Cornering lights'],
  [/^diferentsiaali/i, 'Diferentsiaalilukk', 'Блокировка дифференциала', 'Differential lock'],
  [/^multifunktsionaalne rool/i, 'Multifunktsionaalne rool', 'Многофункциональный руль', 'Multifunction steering wheel'],
  [/käiguvahetus roolilt/i, 'Käiguvahetus roolilt', 'Переключение передач на руле', 'Gear shift on the steering wheel'],
  [/tumenevad peeglid/i, 'Automaatselt tumenevad peeglid', 'Автозатемняющиеся зеркала', 'Auto-dimming mirrors'],
  [/käed[- ]vabad/i, 'Käed-vabad süsteem', 'Система громкой связи', 'Hands-free system'],
  [/^stereo \(firma \((.+?)\)/i, (m) => ({ et: `${m[1]} helisüsteem`, ru: `Аудиосистема ${m[1]}`, en: `${m[1]} sound system` })],
  [/^subwoofer/i, 'Subwoofer', 'Сабвуфер', 'Subwoofer'],
  [/^220 ?v/i, '220 V pistikupesa', 'Розетка 220 В', '220 V socket'],
  [/katusereelingud/i, 'Katusereelingud', 'Рейлинги на крыше', 'Roof rails'],
  [/^veokonks \(.*teisaldatav/i, 'Teisaldatav veokonks', 'Съёмный фаркоп', 'Removable tow bar'],
  [/^veokonks \(.*elektriline/i, 'Elektriline veokonks', 'Электрический фаркоп', 'Electric tow bar'],
  [/^veokonks/i, 'Veokonks', 'Фаркоп', 'Tow bar'],
  [/^vahesein/i, 'Kaubaruumi vahesein', 'Перегородка грузового отсека', 'Cargo partition'],
  [/^kaubakinnituse/i, 'Kaubakinnituse konksud', 'Крюки для крепления груза', 'Cargo lashing hooks'],
  [/^valuveljed \((\d\d)\b/i, inch],
  [/^valuveljed/i, 'Valuveljed', 'Литые диски', 'Alloy wheels'],
  [/^autoga antakse kaasa \(talverehvid/i, 'Talverehvid kaasa', 'Зимние шины в комплекте', 'Winter tyres included'],
  [/^autoga antakse kaasa \(suverehvid/i, 'Suverehvid kaasa', 'Летние шины в комплекте', 'Summer tyres included'],
  [/^(\S.*?)\s+(talverehvid|suverehvid)/i, tyres],
  [/^isofix/i, 'ISOFIX', 'ISOFIX', 'ISOFIX'],
  [/^vihmasensor/i, 'Vihmasensor', 'Датчик дождя', 'Rain sensor'],
  [/^2 orig\.? võti/i, '2 originaalvõtit puldiga', '2 оригинальных ключа с пультом', '2 original keys with remote'],
  [/^2x võtmete arv/i, '2 võtit', '2 ключа', '2 keys'],
];
// Only for a plain van or an old car, so its list doesn't look empty.
const BASICS: Rule[] = [
  [/^kesklukustus/i, 'Kesklukustus', 'Центральный замок', 'Central locking'],
  [/elektrilised akende tõstukid/i, 'Elektrilised aknatõstukid', 'Электростеклоподъёмники', 'Electric windows'],
  [/^elektrilised välispeeglid/i, 'Elektrilised välispeeglid', 'Электрозеркала', 'Electric mirrors'],
  [/^roolivõimendi/i, 'Roolivõimendi', 'Усилитель руля', 'Power steering'],
  [/stabiilsuskontroll/i, 'Stabiilsuskontroll', 'Система стабилизации', 'Stability control'],
  [/^abs/i, 'ABS-pidurid', 'Тормоза с ABS', 'ABS brakes'],
  [/^turvapadi/i, 'Turvapadi', 'Подушка безопасности', 'Airbag'],
];
const RULES = [...PICKS, ...BASICS];
const ENOUGH = 8;
/** What a buyer looks for first. Each item is named once, by the first rule that knows it; what Neeme typed himself always shows. */
export function highlights(list: string[], typed: string[] = [], lang: Lang = 'et'): Said[] {
  const found: { i: number; t: Text }[] = [], own: Said[] = [];
  for (const item of list) {
    const i = RULES.findIndex(([re]) => re.test(item));
    if (i < 0) { if (typed.includes(item)) own.push({ text: item, lang: 'et' }); continue; }
    const [re, a, ru, en] = RULES[i] as [RegExp, string | ((m: RegExpMatchArray) => Text), string, string];
    const t = typeof a === 'string' ? { et: a, ru, en } : a(item.match(re)!);
    if (!found.some((f) => f.t.et === t.et)) found.push({ i, t });
  }
  const adaptive = found.some((f) => f.t.et.startsWith('Distantsi')); // then the plain cruise control says nothing new
  const best = found.sort((x, y) => x.i - y.i).filter((f) => !(adaptive && f.t.et === 'Püsikiirusehoidja'));
  const picked = best.filter((f) => f.i < PICKS.length).length;
  return [...best.slice(0, Math.max(picked, ENOUGH)).map((f) => ({ text: f.t[lang], lang })), ...own];
}

/* ---------- description ---------- */
const MONTHS: [string, string, string][] = [
  ['jaanuar', 'январь', 'January'], ['veebruar', 'февраль', 'February'], ['märts', 'март', 'March'], ['aprill', 'апрель', 'April'], ['mai', 'май', 'May'], ['juuni', 'июнь', 'June'],
  ['juuli', 'июль', 'July'], ['august', 'август', 'August'], ['september', 'сентябрь', 'September'], ['oktoober', 'октябрь', 'October'], ['november', 'ноябрь', 'November'], ['detsember', 'декабрь', 'December'],
];
// "Toodud Saksamaalt": Estonian ending, Russian genitive, English.
const FROM: Record<string, [string, string, string]> = {
  Saksamaa: ['Saksamaalt', 'Германии', 'Germany'], Itaalia: ['Itaaliast', 'Италии', 'Italy'], Rootsi: ['Rootsist', 'Швеции', 'Sweden'], Soome: ['Soomest', 'Финляндии', 'Finland'],
  Holland: ['Hollandist', 'Нидерландов', 'the Netherlands'], Belgia: ['Belgiast', 'Бельгии', 'Belgium'], Prantsusmaa: ['Prantsusmaalt', 'Франции', 'France'], Austria: ['Austriast', 'Австрии', 'Austria'],
  Taani: ['Taanist', 'Дании', 'Denmark'], Norra: ['Norrast', 'Норвегии', 'Norway'], Läti: ['Lätist', 'Латвии', 'Latvia'], Leedu: ['Leedust', 'Литвы', 'Lithuania'], Poola: ['Poolast', 'Польши', 'Poland'],
};
export function origin(country: string | undefined, registered: boolean): Text | undefined {
  const f = country && FROM[country];
  if (country && !f) return { et: `Toodud riigist: ${country}${registered ? ', Eestis arvel' : ''}.`, ru: '', en: '' };
  if (!f) return registered ? { et: 'Eestis arvel.', ru: 'На учёте в Эстонии.', en: 'Registered in Estonia.' } : undefined;
  return { et: `Toodud ${f[0]}${registered ? ', Eestis arvel' : ''}.`, ru: `Привезён из ${f[1]}${registered ? ', на учёте в Эстонии' : ''}.`, en: `Brought from ${f[2]}${registered ? ', registered in Estonia' : ''}.` };
}

/** The warranty is a promise, so it is only rebuilt when every word of it was understood. Otherwise it stays as typed. */
export function warranty(raw: string): Text {
  let rest = ` ${raw.toLowerCase()} `;
  const take = (re: RegExp) => { const m = rest.match(re); if (m) rest = rest.replace(re, ' '); return m; };
  const months = Number(take(/(\d+) ?kuu[d]?(?=\W)/)?.[1]), km = take(/(\d[\d  ]*?) ?km(?=\W)/)?.[1].replace(/\D/g, '');
  const engine = take(/mootorile/), box = take(/(automaat|käigu)kastill?e/)?.[1], tag = take(/ainult sildihinna korral/);
  const left = rest.replace(/garantii|auto(?=\s)|või|\bja\b|[.,:\s]/g, '');
  if (left || !engine || !box || !(months || km)) return { et: `Garantii: ${raw.replace(/^garantii:?\s*/i, '').replace(/\.?$/, '.')}`, ru: '', en: '' };
  const nb = km?.replace(/\B(?=(\d{3})+$)/g, '\u00a0'), or = (w: string, m: string, k: string) => [months ? m : '', km ? `${nb} ${k}` : ''].filter(Boolean).join(` ${w} `);
  const auto = box === 'automaat', ruM = months === 1 ? 'месяц' : months < 5 ? 'месяца' : 'месяцев';
  return {
    et: `Garantii ${or('või', `${months} ${months === 1 ? 'kuu' : 'kuud'}`, 'km')} mootorile ja ${auto ? 'automaat' : 'käigu'}kastile${tag ? ', ainult sildihinna korral' : ''}.`,
    ru: `Гарантия ${or('или', `${months} ${ruM}`, 'км')} на двигатель и ${auto ? 'автоматическую ' : ''}коробку передач${tag ? ', только при покупке по цене, указанной на ценнике' : ''}.`,
    en: `Warranty of ${or('or', `${months} ${months === 1 ? 'month' : 'months'}`, 'km')} on the engine and ${auto ? 'automatic ' : ''}gearbox${tag ? ', only when bought at the sticker price' : ''}.`,
  };
}

// Sentences Neeme uses again and again. $1, $2 are the numbers in them. A new one stays Estonian until it is added here.
const PHRASES: [RegExp, string, string][] = [
  [/väga heas korras( auto| sõiduk)?/, 'В очень хорошем состоянии', 'In very good condition'],
  [/heas korras( auto| sõiduk)?/, 'В хорошем состоянии', 'In good condition'],
  [/heas korras( auto| sõiduk)?, roostet ei ole/, 'В хорошем состоянии, ржавчины нет', 'In good condition, no rust'],
  [/roostet ei ole/, 'Ржавчины нет', 'No rust'],
  [/ühe omaniku auto/, 'Один владелец', 'One-owner car'],
  [/autol on olnud saksamaal üks omanik, mis on näha auto saksa tehnilises passis/, 'В Германии был один владелец, это видно в немецком техпаспорте', 'One owner in Germany, as shown in its German registration papers'],
  [/garanteerime, et sõiduk läbib eestis? tehnoülevaatuse/, 'Гарантируем, что автомобиль пройдёт техосмотр в Эстонии', 'We guarantee the car will pass its technical inspection in Estonia'],
  [/garanteerime, et sõiduk läbib tehnoülevaatuse/, 'Гарантируем, что автомобиль пройдёт техосмотр', 'We guarantee the car will pass its technical inspection'],
  [/saksa tehnoülevaatus kehtib: (\S+)/, 'Немецкий техосмотр действует до $1', 'German inspection valid until $1'],
  [/vahetatud (?:mootori )?hammasrihm koos veepumbaga/, 'Заменены ремень ГРМ и водяной насос', 'Timing belt and water pump replaced'],
  [/hammasrihm vahetatud|vahetatud hammasrihm/, 'Ремень ГРМ заменён', 'Timing belt replaced'],
  [/teostatud hammasrihma vahetus ja veermiku hooldus/, 'Заменён ремень ГРМ, обслужена ходовая часть', 'Timing belt replaced and suspension serviced'],
  [/teostatud eestis mootoriõli, õlifiltri, kütusefiltri, õhufiltri ja salongifiltri vahetus/, 'В Эстонии заменены моторное масло, масляный, топливный, воздушный и салонный фильтры', 'Engine oil and the oil, fuel, air and cabin filters changed in Estonia'],
  [/samuti ka veermiku kontroll ja hooldus/, 'Также проверена и обслужена ходовая часть', 'Suspension checked and serviced too'],
  [/vahetatud piduriklotsid, mootoriõli, filtrid ja ka automaatkastiõli/, 'Заменены тормозные колодки, моторное масло, фильтры и масло в автоматической коробке передач', 'Brake pads, engine oil, filters and automatic gearbox oil changed'],
  [/viimane mootoriõli vahetus ([\d.]+) ([\d\s]+) km peal/, 'Последняя замена моторного масла $1 при пробеге $2 км', 'Last engine oil change on $1 at $2 km'],
  [/arved olemas/, 'Счета есть', 'Invoices available'],
  [/arve olemas/, 'Счёт есть', 'Invoice available'],
  [/arved? vajadusel olemas/, 'Счёт при необходимости есть', 'Invoice available if needed'],
  [/hooldusraamat (?:algusest peale |lõpuni |regulaarselt )+täidetud/, 'Сервисная книжка полностью заполнена', 'Service book filled in throughout'],
  [/hooldusraamat (?:algusest peale |lõpuni |regulaarselt )+täidetud \S+ esinduses/, 'Сервисная книжка полностью заполнена у официального дилера', "Service book filled in throughout at the brand's dealer"],
  [/hooldusajalugu algusest lõpuni teostatud \S+ esinduses, mis on (?:ka tõestatav|kontrollitav) ja (?:paberkandjal autoga kaasas|autoga kaasas paberkandjal)/, 'Вся история обслуживания сделана у официального дилера, её можно проверить, бумаги прилагаются к автомобилю', "Full service history at the brand's dealer, which can be checked and comes with the car on paper"],
  [/läbisõit ja hooldusajalugu kontrollitav \S+ esinduses/, 'Пробег и историю обслуживания можно проверить у официального дилера', "Mileage and service history can be checked at the brand's dealer"],
  [/läbisõit kontrollitud transpordiameti poolt/, 'Пробег проверен Транспортным департаментом', 'Mileage checked by the Transport Administration'],
  [/registreerimistasu ja aastamaks tasutud/, 'Регистрационный сбор и годовой налог оплачены', 'Registration fee and yearly tax paid'],
  [/(?:omanikuvahetus auto ostmisel|auto ostmisel maksab omanikuvahetus) transpordiametis (\d+) eurot/, 'Смена владельца в Транспортном департаменте стоит $1 €', 'Changing the owner at the Transport Administration costs €$1'],
  [/autohind sisaldab registreerimistasu omanikuvahetusel transpordiametis/, 'Цена включает регистрационный сбор при смене владельца в Транспортном департаменте', 'The price includes the registration fee for changing the owner at the Transport Administration'],
  [/n1 versioon, aastamaks (\d+) eurot/, 'Версия N1, годовой налог $1 €', 'N1 version, yearly tax €$1'],
  [/saabub ([\d.]+)/, 'Прибывает $1', 'Arrives on $1'],
  [/lisad täiendamisel/, 'Список оснащения дополняется', 'Equipment list still being completed'],
  [/(\d{4})a\. keremudel, esmane registreerimine saksamaal ([\d.]+)a/, 'Кузов модели $1 года, первая регистрация в Германии $2', '$1 body model, first registered in Germany on $2'],
];
const WHEN = new RegExp(`^(${MONTHS.map((m) => m[0]).join('|')}) (\\d{4}) `);

/** Spacing and shouting only, his words stay: "SAKSA TEHNOÜLEVAATUS KEHTIB: MAI/2027a." -> "Saksa tehnoülevaatus kehtib: 05/2027." */
export const tidy = (s: string) =>
  s.replace(/\s+(?=[.,!])/g, '').replace(/([.,!])(?=\p{L})/gu, '$1 ').replace(/(\p{L}[.!])(?=\d)/gu, '$1 ')
    .replace(/(^|[.!]\s+)(\p{Lu}{3,}(?:\s+\p{Lu}{4,})+)/gu, (_, a, w) => a + w[0] + w.slice(1).toLowerCase())
    .replace(/(\p{L}+)\/(20\d\d)a?\b/gu, (all, m, y) => { const i = MONTHS.findIndex((x) => x[0] === m.toLowerCase()); return i < 0 ? all : `${String(i + 1).padStart(2, '0')}/${y}`; })
    .replace(/(\d\d\/20\d\d)a\b/g, '$1').replace(/(\d{1,3})(\d{3}) ?km\b/g, '$1\u00a0$2\u00a0km').replace(/(\d)km\b/g, '$1 km')
    .replace(/tehno-ülevaatus/gi, 'tehnoülevaatus').replace(/\beesti(s?)\b/g, 'Eesti$1').replace(/Garanteerime et/g, 'Garanteerime, et').replace(/\bVw\b/g, 'VW')
    .replace(/\s+/g, ' ').replace(/,$/, '').trim();

const sentences = (s: string) => s.split(/(?<=[\p{L}\d]{2}[.!])\s+(?=\p{Lu}|\d{4}a)/u).map((x) => x.trim()).filter(Boolean);
function say(s: string): Text {
  const bare = s.replace(/[.!]+$/, '').toLowerCase(), when = bare.match(WHEN), core = when ? bare.slice(when[0].length) : bare;
  const hit = PHRASES.find(([re]) => new RegExp(`^(?:${re.source})$`).test(core));
  if (!hit) return { et: s, ru: '', en: '' };
  const m = when && MONTHS.find((x) => x[0] === when[1])!, put = (t: string, i: 1 | 2) => `${core.replace(new RegExp(`^(?:${hit[0].source})$`), t)}${m ? ` (${m[i]} ${when![2]})` : ''}.`;
  return { et: s, ru: put(hit[1], 1), en: put(hit[2], 2) };
}

/** One paragraph, the BMW way: where it came from, what Neeme says about it, the warranty. `rest` is what has no translation yet. */
export function story(own: string[], from?: Text, promise?: Text) {
  const all = [from, ...own.flatMap((s) => sentences(tidy(s))).map((s) => say(/[.!?:]$/.test(s) ? s : `${s}.`)), promise].filter((x) => x !== undefined);
  const tr = (l: 'ru' | 'en') => ({ description: all.map((t) => t[l]).filter(Boolean).join(' '), rest: all.filter((t) => !t[l]).map((t) => t.et).join(' ') });
  return { description: all.map((t) => t.et).join(' '), ru: tr('ru'), en: tr('en') };
}
