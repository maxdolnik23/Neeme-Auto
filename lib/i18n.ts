// Three languages, one URL scheme: Estonian at the root (/autod), Russian and English under /ru and /en.
// Slugs stay Estonian in every language so one car or article has one slug.
export const LANGS = ['et', 'ru', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

/** '/autod' -> '/ru/autod' for Russian, unchanged for Estonian. */
export const href = (lang: Lang, p = '/') => (lang === 'et' ? p : `/${lang}${p === '/' ? '' : p}`);
export const OG_LOCALE: Record<Lang, string> = { et: 'et_EE', ru: 'ru_RU', en: 'en_GB' };
export const DATE_LOCALE: Record<Lang, string> = { et: 'et-EE', ru: 'ru-RU', en: 'en-GB' };

/** canonical + hreflang for one page path ('/' or '/autod'). Pass `only` when the page exists in fewer languages. */
export function alternates(lang: Lang, p: string, only: readonly Lang[] = LANGS) {
  return {
    canonical: href(lang, p),
    languages: {
      ...Object.fromEntries(only.map((l) => [l, href(l, p)])),
      ...(only.includes('et') && { 'x-default': href('et', p) }),
    },
  };
}

// Car values are entered in Estonian in the admin (and on the portals). These are their translations.
const VALUES: Record<string, { ru: string; en: string }> = {
  bensiin: { ru: 'бензин', en: 'petrol' },
  diisel: { ru: 'дизель', en: 'diesel' },
  hübriid: { ru: 'гибрид', en: 'hybrid' },
  pistikhübriid: { ru: 'плагин-гибрид', en: 'plug-in hybrid' },
  elekter: { ru: 'электро', en: 'electric' },
  'bensiin + CNG': { ru: 'бензин + CNG', en: 'petrol + CNG' },
  'bensiin + LPG': { ru: 'бензин + LPG', en: 'petrol + LPG' },
  automaat: { ru: 'автомат', en: 'automatic' },
  manuaal: { ru: 'механика', en: 'manual' },
  esivedu: { ru: 'передний привод', en: 'front-wheel drive' },
  tagavedu: { ru: 'задний привод', en: 'rear-wheel drive' },
  nelikvedu: { ru: 'полный привод', en: 'all-wheel drive' },
  luukpära: { ru: 'хэтчбек', en: 'hatchback' },
  universaal: { ru: 'универсал', en: 'estate' },
  sedaan: { ru: 'седан', en: 'saloon' },
  maastur: { ru: 'внедорожник', en: 'SUV' },
  mahtuniversaal: { ru: 'минивэн', en: 'MPV' },
  kupee: { ru: 'купе', en: 'coupé' },
  kabriolett: { ru: 'кабриолет', en: 'convertible' },
  kaubik: { ru: 'фургон', en: 'van' },
  must: { ru: 'чёрный', en: 'black' },
  valge: { ru: 'белый', en: 'white' },
  hall: { ru: 'серый', en: 'grey' },
  hõbedane: { ru: 'серебристый', en: 'silver' },
  sinine: { ru: 'синий', en: 'blue' },
  punane: { ru: 'красный', en: 'red' },
  roheline: { ru: 'зелёный', en: 'green' },
  pruun: { ru: 'коричневый', en: 'brown' },
  beež: { ru: 'бежевый', en: 'beige' },
};
export const tv = (lang: Lang, v: string) => (lang === 'et' ? v : VALUES[v]?.[lang] ?? v);

const et = {
  skip: 'Liigu sisu juurde',
  nav: { home: 'Avaleht', cars: 'Autod', trade: 'Auto vahetus', partners: 'Partnerid', about: 'Meist', blog: 'Blogi', contact: 'Kontakt', call: 'Helista', menu: 'Menüü', lang: 'Keel', main: 'Peamenüü', homeAria: 'Nemm Autokeskus, avaleht' },
  meta: {
    tagline: 'Kasutatud autode müük Tartus',
    homeTitle: 'Nemm Autokeskus | Kasutatud autod Tartus alates 2001',
    homeDesc: 'Kasutatud autod Tartus, Võru tn 173. Üle 25 aasta kogemust, autod valitud käsitsi ja suur osa Saksamaalt. Auto vahetus, proovisõit ja isiklik teenindus.',
    carsTitle: 'Kasutatud autod müügis Tartus',
    carsDesc: 'Kõik Nemm Autokeskuse autod müügis: fotod, andmed, hind. Tule vaatama Võru tn 173, Tartu, või küsi pakkumist otse auto lehelt.',
    tradeTitle: 'Auto vahetus Tartus: too oma auto vahetusse',
    tradeDesc: 'Vaheta oma auto Nemm Autokeskuses Tartus. Saada nimi, telefon ja auto numbrimärk, lisa soovi korral fotod. Neeme vaatab auto üle ja võtab ühendust.',
    partnersTitle: 'Koostööpartnerid: GS Motors, Crossar ja BLRT Refonda',
    partnersDesc: 'Nemm Autokeskus teeb Tartus Võru tn 173 müügiplatsil koostööd GS Motorsi ja Crossariga, romusõidukite äraveoks BLRT Refondaga. Kontaktid ja kodulehed.',
    aboutTitle: 'Meist: üle 25 aasta autode müüki Tartus',
    aboutDesc: 'Nemm Auto ja Nemm Autokeskus: kasutatud autod Tartus alates 2001. aastast. Neeme Pastik valib autod ise, paljud neist Saksamaalt. Loe meie lugu ja arvustusi.',
    contactTitle: 'Kontakt: Võru tn 173, Tartu',
    contactDesc: 'Nemm Autokeskus, Võru tn 173, 50115 Tartu. Telefon +372 501 7223, nemm@nemm.ee. E–R 9–17, L 9–15. Kirjuta WhatsAppi või tule platsile.',
    blogTitle: 'Blogi: nõuanded kasutatud auto ostjale',
    blogDesc: 'Praktilised nõuanded kasutatud auto ostmiseks ja vahetamiseks: mida kontrollida, miks Saksamaalt toodud autod ja kuidas auto vahetus käib.',
    notFound: 'Lehte ei leitud',
  },
  hero: {
    h1: 'Kasutatud autod,',
    h1s: 'Nemm Autokeskusest',
    sub: 'Tartu autoaed, kus iga auto on hoolikalt valitud. 25 aastat kogemust kasutatud autode müügis.',
    cta: 'Autod müügis',
    cta2: 'Sõidukite vahetus',
    film: { play: 'Esita video', pause: 'Peata video', note: 'Video on tehisaruga viimistletud' },
    open: { open: (h: string) => `Täna avatud kuni ${h}`, today: (h: string) => `Avame täna kell ${h}`, tomorrow: (h: string) => `Avame homme kell ${h}`, monday: (h: string) => `Avame esmaspäeval kell ${h}` },
    head: 'Kvaliteetsed ja hoitud kasutatud autod,', headS: 'istu sisse…',
    feats: [
      ['25+ aastat Tartus', 'Tartu autoturul alates 2001. aastast. Kasutatud autode müügis üle 30 aasta. Üks pikaajaliseima kogemusega autopoode Tartus.'],
      ['Saksamaalt Eestisse', 'Autod toome pikaajalistelt partneritelt Saksamaalt. Sõidukid on hoitud ja hooldatud Saksa kvaliteedi kohaselt.'],
      ['Käsitsi valitud', 'Iga sõiduk läbib põhjaliku taustakontrolli, pidades silmas ennekõike tulevast ostjat. Sinu kogemus on kasutatud autode müügis olulisim.'],
      ['Tule proovisõidule', 'Fotod ja andmed on kuulutusel. Võta ühendust ja vaata auto oma pilguga üle. Oleme valmis aitama ja küsimustele ausalt vastama.'],
      ['Personaalne lähenemine algusest peale', 'Räägid algusest lõpuni ühe inimesega. Abivalmis teenindus ja kogemusrikas nõu. Professionaalse suhtumisega autopood Tartus.'],
    ] as [string, string][],
  },
  home: {
    carsH: 'Autod müügis',
    carsHint: 'Klõpsa kuulutus lahti',
    allCars: 'Kõik autod',
    deH: 'Nürnbergist', deHs: 'Tartu autoturule.',
    deP: [
      'Saksamaa autokultuuris on alati olnud oluline roll hoolivusel, korrektsusel ja kvaliteedil. Paljude omanike jaoks on auto palju enamat kui lihtsalt sõiduvahend. Selle eest hoolitsetakse, hooldusajalugu hoitakse korras ning auto seisukorral on pidevalt silm peal.',
      'Üle 30 aasta kogemust autoturul on andnud meile midagi, mida ei saa lihtsalt osta. Selleks on pikaajalised isiklikud suhted ja usaldusväärsed koostööpartnerid. Nürnbergis on meil aastate jooksul kujunenud tugevad sidemed inimestega, kes jagavad meie arusaama kvaliteedist. Need on aastate jooksul üles ehitatud suhted, mille väärtus seisneb vastastikuses usalduses.',
      'Nemm Autokeskuses algab kasutatud auto müük juba ammu enne seda, kui sõiduk meie platsile jõuab. Valime iga auto ise, hindame selle tausta, kontrollime hooldusajalugu, läbisõidu loogikat ja tehnilist seisukorda ning pöörame tähelepanu ka pisematelegi detailidele. Meie eesmärk ei ole leida odavat autot, millelt võimalikult kiiresti kasumit teenida. Meie eesmärk on leida auto, mille kvaliteedi eest julgeme vastutada.',
      'Kasutatud autode turul on kahjuks olukordi, kus olulised puudused jäetakse ostjale rääkimata või auto tegelikku ajalugu ilustatakse. Meie jaoks on ausus ja maine olulisemad kui ükskõik milline tehing. Usume, et parim müügimees on hea toode ise, kui auto on kvaliteetne, räägib see enda eest.',
      'Just seetõttu oleme iga autoaias müügis oleva auto käsitsi välja valinud, kasutades oma aastakümnete pikkust kogemust ja teadmisi sellest, mida ühelt healt autolt otsida. Tahame, et Tartus kasutatud autot ostes oleks sul kindlus, et sinu valik on tehtud läbimõeldult ning sõiduk on valmis teenima sind veel pikki aastaid.',
      'Oluline on, et sa jääksid oma ostuga rahule ka aastaid hiljem.',
    ],
    deFrom: 'Nürnberg', deTo: 'Tartu', deMap: 'Kaart: autod jõuavad Nürnbergist Tartusse',
    // The two figures Neeme chose. Sources checked 2026-12-11: KBA press release 09/2026 (stock on 1 Jan 2026) and ADAC's press release of 23 Apr 2026.
    stats: [
      { n: '10,9', unit: 'aastat', h: 'Saksamaa sõiduautode keskmine vanus', p: 'Saksamaa sõiduautode keskmine vanus 1. jaanuaril 2026. See näitab suurt ja väljakujunenud autode järel- ning kasutatud autode turgu.', src: 'Allikas: Kraftfahrt-Bundesamt (Saksamaa mootorsõidukiamet), seis 1.01.2026.' },
      { n: '3,1%', unit: '', h: '10-aastaste autode rikke tõenäosus', p: 'ADAC-i 2026. aasta statistika järgi oli kümneaastaste autode rikke tõenäosus 2025. aastal 3,1%, võrreldes 6,5%-ga 2015. aastal.', src: 'Allikas: ADAC Pannenstatistik 2026.' },
    ],
    howH: 'Kasutatud auto ost, kolm lihtsat sammu',
    steps: [
      ['Vali auto', 'Tutvu meie müügis olevate kasutatud sõidukitega. Igalt kuulutuselt leiad fotod, tehnilised andmed ja hinna. Kui mõni auto pakub huvi, küsi lisainfot, helista või kirjuta meile WhatsAppis.'],
      ['Tule vaatama', 'Ootame sind Nemm Autokeskuse Tartu autoaeda aadressil Võru tn 173. Saad autoga lähemalt tutvuda, küsimusi küsida ja teha proovisõidu, et veenduda oma valikus.'],
      ['Vormista tehing', 'Vormistame ostu-müügilepingu ja korraldame omanikuvahetuse Transpordiametis. Aitame kogu protsessi läbi teha, et saaksid oma uue auto muretult kasutusele võtta.'],
    ] as [string, string][],
    faqH: 'Korduma kippuvad küsimused', faqHs: 'kasutatud autode ostmise kohta',
    faq: [
      ['Kus asub Nemm Autokeskus ja kus saab autosid vaadata?', 'Kõik meie müügis olevad kasutatud autod asuvad Nemm Autokeskuse autopoes aadressil Võru tn 173, 50115 Tartu. Oleme avatud E–R kell 09:00–17:00 ja L kell 09:00–15:00. Soovitame enne tulekut helistada numbril +372 501 7223, et saaksime soovitud sõiduki sinu külastuseks valmis panna.'],
      ['Kas saan vana kasutatud auto vahetada?', 'Nemm Autokeskuses on võimalik oma praegune auto uue ostu osana vahetusse anda. Saada meile oma auto registreerimisnumber koos nime, telefoninumbri ja e-posti aadressiga. Soovi korral lisa ka fotod. Vaatame auto andmed üle ja võtame sinuga ühendust, et arutada vahetuse võimalusi.'],
      ['Kas kasutatud autot saab osta liisinguga?', 'Jah, auto soetamiseks on võimalik uurida liisinguvõimalusi panga kaudu. Vajadusel aitame sul sobiva lahenduse osas nõu pidada ja täpsemad võimalused läbi rääkida. Liisingu tingimused ja finantseerimisotsuse teeb pank. Helista numbril +372 501 7223, et arutada oma võimalusi.'],
      ['Kas saan tulla autot vaatama ka väljaspool lahtiolekuaegu?', 'Kui tavapärased lahtiolekuajad sulle ei sobi, võta ühendust ja küsi võimalust leppida kokku külastusaeg väljaspool tavapärast tööaega. Püüame leida aja, mis sobib mõlemale.'],
      ['Kuidas proovisõitu broneerida?', 'Vajuta auto lehel „Küsi pakkumist“ või „Helista“, või kirjuta WhatsAppi. Lepime sinuga aja kokku.'],
    ] as [string, string][],
  },
  trade: {
    h: 'Soovid oma vana auto', hs: 'vahetada?',
    p: 'Lisa enda kontaktandmed ja sõiduki registreerimismärk (numbrimärk). Võtame sinuga ühendust.',
    pageP: 'Kõige lihtsam viis oma vana auto uue vastu vahetada. Piisab auto numbrimärgist: selle järgi vaatab Neeme auto andmed ise üle ja helistab sulle pakkumisega.',
    points: ['Piisab numbrimärgist', 'Vaatame auto üle ja helistame', 'Vahetuse väärtus läheb uue auto hinnast maha'],
    name: 'Nimi', phone: 'Telefon', email: 'E-post', plate: 'Auto numbrimärk', platePh: 'nt 123 ABC',
    photos: 'Fotod (soovi korral)', photosHint: 'Kuni 8 fotot, igaüks kuni 8 MB',
    message: 'Lisainfo (soovi korral)',
    send: 'Saada', sending: 'Saadan…',
    okH: 'Aitäh, kätte saadud.', okP: 'Neeme vaatab auto numbrimärgi järgi üle ja võtab sinuga ühendust.',
    err: 'Saatmine ei õnnestunud. Proovi uuesti või helista +372 501 7223.',
  },
  car: {
    sold: 'Müüdud', call: 'Helista', offer: 'Küsi pakkumist', whatsapp: 'WhatsApp', mail: 'Kirjuta meile',
    vatIn: 'Hind sisaldab käibemaksu', vatShort: 'sh käibemaks', inside: 'Istu sisse ↓',
    wa: (name: string) => `Tere! Olen huvitatud autost ${name}. Millal saaksin seda vaatama tulla?`,
    year: 'Aasta', mileage: 'Läbisõit', fuel: 'Kütus', gearbox: 'Käigukast', drive: 'Vedu', power: 'Võimsus', engine: 'Mootor', body: 'Keretüüp', color: 'Värv',
    firstReg: 'Esmane registreerimine', inspection: 'Ülevaatus kehtib', regNr: 'Reg. number', vin: 'VIN', price: 'Hind',
    desc: 'Kirjeldus', equipment: 'Varustus', inEt: '',
    data: 'Andmed', photos: 'Kõik fotod', photo: 'foto', updated: 'Uuendatud', seeAlso: 'Vaata', seeAlsoS: 'ka.', crumbs: 'Asukoht',
    offerH: 'Küsi', offerHs: 'pakkumist.', offerP: 'Kirjuta meile. Vastame ja helistame tagasi.',
    sideH: 'On huvi või soovid rohkem teada?', sideP: 'Helista Neemele, kirjuta WhatsAppi või e-postile või küsi pakkumist. Auto on näha Võru tn 173, Tartu.',
    saveContact: 'Salvesta Neeme kontakt telefoni',
    summary: (o: { name: string; year: number; sold: boolean; price: string; km: string; fuel: string; gearbox: string; drive: string; kw: number }) =>
      `${o.name} (${o.year}) on ${o.sold ? 'müüdud' : `müügis Tartus hinnaga ${o.price}`}. Läbisõit ${o.km}, kütus ${o.fuel}, ${o.gearbox}käigukast, ${o.drive}, võimsus ${o.kw} kW.`,
    tourH: 'Istu sisse', tourIntro: 'Keri aeglaselt. Liigud läbi salongi nii, nagu istuksid ise autos.', tourSkip: 'Jäta vahele', tourLabel: 'Salongituur',
  },
  form: {
    name: 'Nimi', email: 'E-post', phone: 'Telefon (soovi korral)', car: 'Auto', general: 'Üldine küsimus', message: 'Sõnum',
    send: 'Saada päring', sending: 'Saadan…', okH: 'Aitäh, kirjas.', okP: 'Kinnitus on teel sinu e-postile. Neeme võtab sinuga ühendust.',
    err: 'Saatmine ei õnnestunud. Proovi uuesti.',
  },
  cars: {
    h: 'Autod', hs: 'müügis',
    all: 'Kõik', sortLabel: 'Järjesta', sorts: { new: 'Viimati lisatud', cheap: 'Odavamad enne', dear: 'Kallimad enne', km: 'Väiksem läbisõit', year: 'Uuemad enne' },
    empty: 'Hetkel pole selliseid autosid müügis. Helista ja Neeme annab teada, kui tuleb.',
    auto24H: 'Kõik kuulutused auto24-s', auto24P: 'Uued autod jõuavad siia otse Neeme auto24 kuulutustest.',
  },
  partners: {
    h: 'Rohkem autosid', hs: 'ühest kohast.',
    p: 'Nemm Autokeskus, GS Motors ja Crossar müüvad autosid samal müügiplatsil Võru tn 173 Tartus, nii näed ühe käiguga rohkem autosid. Kui sobivat autot Nemm Autokeskuse firma sõidukite hulgas ei ole, siis leiad selle sageli meie platsil olevate firmade GS Motors ja Crossar OÜ sõidukite valiku hulgast. Vana auto romuks andmiseks on meie partner BLRT Refonda.',
    texts: {
      'gs-motors': 'Nemm Autokeskus teeb koostööd GS Motorsiga, et pakkuda sulle Tartus veel laiemat valikut kontrollitud kasutatud autosid.',
      crossar: 'Crossar OÜ on meie naaber ja koostööpartner Võru tn 173 müügiplatsil. Crossarilt saad lisaks kasutatud autodele ka liisingu, autode ostu ja vahetuse ning suve- ja talverehvid.',
      refonda: 'BLRT Refonda Baltic OÜ on meie koostööpartner, kes ostab vanametalli, sealhulgas autoromusid ja nende osi. Kui vana auto pole enam sõidukorras, võta ühendust ja Refonda korraldab romusõiduki äraveo.',
    } as Record<string, string>,
    phone: 'Telefon', email: 'E-post', address: 'Aadress', site: 'Koduleht', visit: 'Ava koduleht',
  },
  about: {
    h: 'Nemm Autokeskusest',
    story: [
      {
        p: [
          'Üle 30 aasta autoturul tegutsenud Neeme Pastik on näinud, kuidas automüük on aastate jooksul muutunud, kuid üks põhimõte on jäänud samaks: hea äri algab heast tootest ja usaldusest.',
          'Kasutatud sõiduautosid, maastureid ja mototehnikat oleme Tartus pakkunud alates 2001. aastast: algul Nemm Auto OÜ nime all ja alates 2008. aastast Nemm Autokeskus OÜ-na. Selle aja jooksul on kujunenud välja pikaajalised kliendisuhted, usaldusväärsed koostööpartnerid ja maine, mille hoidmine on iga tehingu puhul oluline.',
          'Meie jaoks ei ole kasutatud autode müük lihtsalt autode ostmine ja edasimüümine. See on teadmised, mida otsida, oskus märgata detaile ja julgus jätta ostmata auto, mis ei vasta meie ootustele.',
          'Aastakümnete jooksul on kujunenud pikaajalised isiklikud suhted Saksamaa koostööpartneritega, sealhulgas Nürnbergis. Need suhted põhinevad vastastikusel usaldusel ja ühisel arusaamal sellest, milline peab olema üks korralik kasutatud auto, mida edasi müüa. Kõik Nemm Autokeskuse autod jõuavadki Tartusse just nende kontaktide kaudu.',
          'Iga auto valib Neeme ise. Kui auto ei vasta meie standarditele, ei jõua see ka meie müügiplatsile.',
        ],
      },
      {
        h: 'Maine on väärt rohkem kui ükski tehing',
        p: [
          'Kasutatud autode turul on usaldus üks olulisemaid faktoreid. Ostja peab saama teada, mida ta ostab, milline on auto tegelik seisukord ja millele ta oma raha kulutab.',
          'Meie jaoks ei ole vastuvõetav oluliste puuduste varjamine ega auto tegeliku ajaloo ilustamine. Usume, et pikaajaline hea maine on väärt rohkem kui ühe auto pealt teenitud suurem kasum.',
          'Meie parim müügimees on kvaliteetne auto ise. Seepärast keskendume sellele, et iga müüki jõudev sõiduk oleks hoolikalt valitud ja et klient saaks teha oma otsuse ausa ning selge info põhjal.',
        ],
      },
      {
        h: 'Personaalne ja abivalmis teenindus',
        p: [
          'Suhtled algusest lõpuni Neemega. Sa ei ole lihtsalt järjekordne klient suure automüügi platsi nimekirjas, vaid sinu küsimustele vastab inimene, kes tunneb autosid, valib need ise ja vastutab oma nimega tehtud valikute eest. Tahame, et leiaksid sõiduki, mis vastab sinu vajadustele, teenib sind hästi ja millega jääd rahule ka kaua pärast ostu.',
          'Kui tuled meie müügiplatsile autot vaatama, anname sulle rahulikult aega oma silmaga autosid uurida ega suru peale müügijuttu. Oleme olemas, et vastata ausalt kõigile küsimustele, kui neid tekib.',
        ],
      },
    ] as { h?: string; p: string[] }[],
    role: 'Tegevjuht',
    factsH: 'Miks', factsHs: 'Nemm Autokeskus?',
    facts: [
      ['Üle 25 aasta kasutatud autode müüki Tartus', 'Tartu automüügi turul oleme tegutsenud alates 2001. aastast, algul Nemm Auto OÜ ja alates 2008. aastast Nemm Autokeskus OÜ nime all. Selle ajaga on kujunenud pikaajalised suhted ja hea maine, mille hoidmine on meile iga tehingu puhul oluline.'],
      ['Üle 30 aasta kogemust autoturul', 'Teame, mida sõidukite valimisel tähele panna. Iga detail loeb, kui eesmärk on pakkuda kvaliteetseid kasutatud autosid.'],
      ['Kvaliteetsed kasutatud autod', 'Meie pikaajalised ja usaldusväärsed koostöösuhted Saksamaal, sealhulgas Nürnbergis, annavad ligipääsu hoolikalt valitud sõidukitele. Iga auto läbib isikliku valiku ning ainult meie standarditele vastavad autod jõuavad Nemm Autokeskuse müügiplatsile Tartus.'],
      ['Personaalne automüük', 'Nemm Autokeskuses suhtled algusest lõpuni Neemega. Ei mingit müügiosakonda ega pealetükkivaid müügivõtteid. Olgu sinu sooviks kasutatud auto ostmine, vana auto vahetamine või sobiva sõiduki leidmine, saad sa alati personaalse ja ausa lähenemise.'],
    ] as [string, string][],
    lotAlt: 'Nemm Autokeskuse müügiplats Võru tn 173, Tartu',
    blogH: 'Loe', blogHs: 'meie blogisid', blogBtn: 'Blogid',
  },
  // `tr` names the language a review was translated from (shown when it differs from the page language).
  reviews: { h: 'Mida kliendid', hs: 'ütlevad.', write: 'Kirjuta arvustus', all: 'Kõik arvustused', tr: { et: '', ru: 'Tõlgitud vene keelest' } as Record<'et' | 'ru', string> },
  contact: {
    h: 'Tule', hs: 'platsi', p: 'Helista, kirjuta või tule kohale.',
    hours: 'Lahtiolekuajad', mf: 'E–R', sat: 'L', sun: 'P', closed: 'Suletud', address: 'Aadress', phone: 'Telefon', email: 'E-post',
    directions: 'Juhised Google Mapsis', wa: 'Tervist! Kuna saaksin platsile autosid vaatama tulla?', waBtn: 'Kirjuta WhatsAppi', formH: 'Kirjuta meile',
  },
  blog: { h: 'Nõuanded', hs: 'auto ostjale.', read: 'Loe edasi', min: 'min lugemist', back: 'Kõik artiklid', ctaQ: 'Küsimusi?', ctaA: 'Helista ja küsi üle.' },
  footer: { rights: 'Kõik õigused kaitstud.', nav: 'Jalus', reg: 'Registrikood' },
  notFound: { h: 'Seda lehte', hs: 'ei leitud.', p: 'Võib-olla on auto juba müüdud. Vaata, mis on praegu müügis.', cta: 'Vaata autosid' },
};

export type Dict = typeof et;

const ru: Dict = {
  skip: 'Перейти к содержанию',
  nav: { home: 'Главная', cars: 'Автомобили', trade: 'Обмен авто', partners: 'Партнёры', about: 'О нас', blog: 'Блог', contact: 'Контакты', call: 'Позвонить', menu: 'Меню', lang: 'Язык', main: 'Главное меню', homeAria: 'Nemm Autokeskus, главная' },
  meta: {
    tagline: 'Продажа подержанных автомобилей в Тарту',
    homeTitle: 'Nemm Autokeskus | Подержанные автомобили в Тарту с 2001 года',
    homeDesc: 'Подержанные автомобили в Тарту, Võru tn 173. Более 25 лет опыта, автомобили отобраны лично, многие из Германии. Обмен авто, тест-драйв и личный подход.',
    carsTitle: 'Подержанные автомобили в продаже в Тарту',
    carsDesc: 'Все автомобили Nemm Autokeskus в продаже: фото, данные, цена. Приезжайте на площадку Võru tn 173 в Тарту или запросите предложение прямо со страницы автомобиля.',
    tradeTitle: 'Обмен автомобиля в Тарту',
    tradeDesc: 'Обменяйте свой автомобиль в Nemm Autokeskus в Тарту. Отправьте имя, телефон и госномер, фото по желанию. Нееме проверит машину и свяжется с вами.',
    partnersTitle: 'Партнёры: GS Motors, Crossar и BLRT Refonda',
    partnersDesc: 'Nemm Autokeskus сотрудничает с GS Motors и Crossar на площадке Võru tn 173 в Тарту, а утилизацию авто проводит с BLRT Refonda. Контакты и сайты партнёров.',
    aboutTitle: 'О нас: более 25 лет продажи автомобилей в Тарту',
    aboutDesc: 'Nemm Auto и Nemm Autokeskus: подержанные автомобили в Тарту с 2001 года. Нееме Пастик лично отбирает машины, многие из Германии. Наша история и отзывы.',
    contactTitle: 'Контакты: Võru tn 173, Тарту',
    contactDesc: 'Nemm Autokeskus, Võru tn 173, 50115 Тарту. Телефон +372 501 7223, nemm@nemm.ee. Пн–Пт 9–17, Сб 9–15. Пишите в WhatsApp или приезжайте на площадку.',
    blogTitle: 'Блог: советы покупателю подержанного авто',
    blogDesc: 'Практические советы по покупке и обмену подержанного автомобиля: что проверить, почему стоит выбирать машины из Германии и как проходит обмен.',
    notFound: 'Страница не найдена',
  },
  hero: {
    h1: 'Подержанные автомобили',
    h1s: 'от Nemm Autokeskus',
    sub: 'Автоплощадка в Тарту, где каждый автомобиль тщательно отобран. 25 лет опыта в продаже подержанных автомобилей.',
    cta: 'Автомобили в продаже',
    cta2: 'Обмен автомобиля',
    film: { play: 'Включить видео', pause: 'Остановить видео', note: 'Видео обработано с помощью ИИ' },
    open: { open: (h) => `Сегодня открыто до ${h}`, today: (h) => `Откроемся сегодня в ${h}`, tomorrow: (h) => `Откроемся завтра в ${h}`, monday: (h) => `Откроемся в понедельник в ${h}` },
    head: 'Качественные и ухоженные подержанные автомобили,', headS: 'садитесь за руль…',
    feats: [
      ['25+ лет в Тарту', 'На авторынке Тарту с 2001 года. Более 30 лет в продаже подержанных автомобилей. Один из автосалонов Тарту с самым долгим опытом.'],
      ['Из Германии в Эстонию', 'Мы привозим автомобили от давних партнёров в Германии. Машины ухожены и обслужены по немецким стандартам качества.'],
      ['Отобраны вручную', 'Каждый автомобиль проходит тщательную проверку истории, и прежде всего мы думаем о будущем покупателе. В продаже подержанных автомобилей ваш опыт для нас важнее всего.'],
      ['Приезжайте на тест-драйв', 'Фото и данные есть в объявлении. Свяжитесь с нами и осмотрите автомобиль своими глазами. Мы готовы помочь и честно ответить на вопросы.'],
      ['Личный подход с самого начала', 'От начала до конца вы общаетесь с одним человеком. Отзывчивое обслуживание и опытный совет. Автосалон в Тарту с профессиональным подходом.'],
    ],
  },
  home: {
    carsH: 'Автомобили в продаже',
    carsHint: 'Нажмите, чтобы открыть объявление',
    allCars: 'Все автомобили',
    deH: 'Из Нюрнберга', deHs: 'на авторынок Тарту.',
    deP: [
      'В немецкой автомобильной культуре всегда важны забота, аккуратность и качество. Для многих владельцев автомобиль — это гораздо больше, чем просто средство передвижения. О нём заботятся, историю обслуживания ведут аккуратно, а за состоянием машины постоянно следят.',
      'Более 30 лет опыта на авторынке дали нам то, что нельзя просто купить: давние личные связи и надёжных партнёров. За эти годы в Нюрнберге у нас сложились прочные отношения с людьми, которые разделяют наше понимание качества. Эти отношения строились годами, и их ценность — во взаимном доверии.',
      'В Nemm Autokeskus продажа подержанного автомобиля начинается задолго до того, как он попадает на нашу площадку. Мы сами выбираем каждый автомобиль: оцениваем его историю, проверяем историю обслуживания, логику пробега и техническое состояние и обращаем внимание даже на мелкие детали. Наша цель — не найти дешёвую машину, чтобы как можно быстрее на ней заработать. Наша цель — найти автомобиль, за качество которого мы готовы отвечать.',
      'К сожалению, на рынке подержанных автомобилей бывает, что о серьёзных недостатках покупателю не говорят или приукрашивают реальную историю машины. Для нас честность и репутация важнее любой сделки. Мы верим, что лучший продавец — это сам хороший товар: если автомобиль качественный, он говорит сам за себя.',
      'Именно поэтому каждый автомобиль на нашей площадке отобран вручную, с опорой на десятилетия опыта и знание того, что искать в хорошей машине. Мы хотим, чтобы, покупая подержанный автомобиль в Тарту, вы были уверены: выбор сделан обдуманно, и машина прослужит вам ещё долгие годы.',
      'Нам важно, чтобы вы были довольны покупкой и годы спустя.',
    ],
    deFrom: 'Нюрнберг', deTo: 'Тарту', deMap: 'Карта: автомобили едут из Нюрнберга в Тарту',
    stats: [
      { n: '10,9', unit: 'лет', h: 'Средний возраст легковых автомобилей в Германии', p: 'Средний возраст легковых автомобилей в Германии на 1 января 2026 года. Это говорит о большом и сложившемся рынке обслуживания и подержанных автомобилей.', src: 'Источник: Kraftfahrt-Bundesamt (Федеральное ведомство автотранспорта Германии), на 1.01.2026.' },
      { n: '3,1%', unit: '', h: 'Вероятность поломки 10-летних автомобилей', p: 'По статистике ADAC 2026 года вероятность поломки десятилетних автомобилей в 2025 году составила 3,1% против 6,5% в 2015 году.', src: 'Источник: ADAC Pannenstatistik 2026.' },
    ],
    howH: 'Покупка подержанного автомобиля в три простых шага',
    steps: [
      ['Выберите автомобиль', 'Посмотрите подержанные автомобили, которые у нас в продаже. В каждом объявлении есть фото, технические данные и цена. Если автомобиль вас заинтересовал, запросите дополнительную информацию, позвоните или напишите нам в WhatsApp.'],
      ['Приезжайте посмотреть', 'Ждём вас на площадке Nemm Autokeskus в Тарту по адресу Võru tn 173. Вы сможете поближе познакомиться с автомобилем, задать вопросы и пройти тест-драйв, чтобы убедиться в своём выборе.'],
      ['Оформите сделку', 'Мы оформим договор купли-продажи и организуем смену владельца в Транспортном департаменте. Поможем пройти весь процесс, чтобы вы могли без забот начать пользоваться новым автомобилем.'],
    ],
    faqH: 'Частые вопросы', faqHs: 'о покупке подержанного автомобиля',
    faq: [
      ['Где находится Nemm Autokeskus и где можно посмотреть автомобили?', 'Все наши подержанные автомобили находятся в автосалоне Nemm Autokeskus по адресу Võru tn 173, 50115 Тарту. Мы открыты Пн–Пт с 09:00 до 17:00 и Сб с 09:00 до 15:00. Перед визитом советуем позвонить по номеру +372 501 7223, чтобы мы подготовили нужный автомобиль к вашему приезду.'],
      ['Можно ли обменять свой старый автомобиль?', 'В Nemm Autokeskus можно сдать свой нынешний автомобиль в обмен при покупке нового. Отправьте нам госномер автомобиля вместе с именем, номером телефона и адресом e-mail. По желанию добавьте фото. Мы проверим данные автомобиля и свяжемся с вами, чтобы обсудить варианты обмена.'],
      ['Можно ли купить подержанный автомобиль в лизинг?', 'Да, для покупки автомобиля можно узнать о вариантах лизинга через банк. При необходимости мы поможем советом с подходящим решением и обсудим конкретные возможности. Условия лизинга и решение о финансировании принимает банк. Позвоните по номеру +372 501 7223, чтобы обсудить ваши варианты.'],
      ['Можно ли приехать посмотреть автомобиль в нерабочее время?', 'Если обычные часы работы вам не подходят, свяжитесь с нами и спросите, можно ли договориться о визите вне обычного рабочего времени. Постараемся найти время, удобное для обоих.'],
      ['Как записаться на тест-драйв?', 'Нажмите на странице автомобиля «Запросить предложение» или «Позвонить», либо напишите в WhatsApp. Мы договоримся с вами о времени.'],
    ],
  },
  trade: {
    h: 'Хотите обменять', hs: 'свой старый автомобиль?',
    p: 'Укажите свои контактные данные и регистрационный номер автомобиля (госномер). Мы свяжемся с вами.',
    pageP: 'Самый простой способ обменять старый автомобиль на новый. Достаточно госномера: по нему Нееме сам проверит данные машины и позвонит вам с предложением.',
    points: ['Достаточно госномера', 'Мы проверим автомобиль и позвоним', 'Стоимость обмена вычитается из цены нового автомобиля'],
    name: 'Имя', phone: 'Телефон', email: 'E-mail', plate: 'Госномер автомобиля', platePh: 'напр. 123 ABC',
    photos: 'Фото (по желанию)', photosHint: 'До 8 фото, каждое до 8 МБ',
    message: 'Дополнительно (по желанию)',
    send: 'Отправить', sending: 'Отправляю…',
    okH: 'Спасибо, получено.', okP: 'Нееме проверит автомобиль по госномеру и свяжется с вами.',
    err: 'Не удалось отправить. Попробуйте ещё раз или позвоните +372 501 7223.',
  },
  car: {
    sold: 'Продан', call: 'Позвонить', offer: 'Запросить предложение', whatsapp: 'WhatsApp', mail: 'Написать нам',
    vatIn: 'Цена включает НДС', vatShort: 'с НДС', inside: 'Сесть внутрь ↓',
    wa: (name: string) => `Здравствуйте! Меня интересует ${name}. Когда можно приехать посмотреть?`,
    year: 'Год', mileage: 'Пробег', fuel: 'Топливо', gearbox: 'КПП', drive: 'Привод', power: 'Мощность', engine: 'Двигатель', body: 'Кузов', color: 'Цвет',
    firstReg: 'Первая регистрация', inspection: 'Техосмотр до', regNr: 'Рег. номер', vin: 'VIN', price: 'Цена',
    desc: 'Описание', equipment: 'Оснащение', inEt: 'на эстонском',
    data: 'Данные', photos: 'Все фото', photo: 'фото', updated: 'Обновлено', seeAlso: 'Смотрите', seeAlsoS: 'также.', crumbs: 'Навигация',
    offerH: 'Запросить', offerHs: 'предложение.', offerP: 'Напишите нам. Мы ответим и перезвоним.',
    sideH: 'Интересно или хотите узнать больше?', sideP: 'Позвоните Нееме, напишите в WhatsApp или на e-mail или запросите предложение. Автомобиль можно посмотреть на Võru tn 173, Тарту.',
    saveContact: 'Сохранить контакт Нееме в телефон',
    summary: (o) =>
      `${o.name} (${o.year}) ${o.sold ? 'продан' : `в продаже в Тарту по цене ${o.price}`}. Пробег ${o.km}, топливо: ${o.fuel}, КПП: ${o.gearbox}, ${o.drive}, мощность ${o.kw} кВт.`,
    tourH: 'Сядьте внутрь', tourIntro: 'Прокручивайте медленно. Вы пройдёте по салону, как будто сидите в машине.', tourSkip: 'Пропустить', tourLabel: 'Тур по салону',
  },
  form: {
    name: 'Имя', email: 'E-mail', phone: 'Телефон (по желанию)', car: 'Автомобиль', general: 'Общий вопрос', message: 'Сообщение',
    send: 'Отправить запрос', sending: 'Отправляю…', okH: 'Спасибо, записали.', okP: 'Подтверждение отправлено на ваш e-mail. Нееме свяжется с вами.',
    err: 'Не удалось отправить. Попробуйте ещё раз.',
  },
  cars: {
    h: 'Автомобили', hs: 'в продаже',
    all: 'Все', sortLabel: 'Сортировка', sorts: { new: 'Недавно добавленные', cheap: 'Сначала дешевле', dear: 'Сначала дороже', km: 'Меньший пробег', year: 'Сначала новее' },
    empty: 'Сейчас таких автомобилей нет. Позвоните, и Нееме сообщит, когда появятся.',
    auto24H: 'Все объявления на auto24', auto24P: 'Новые автомобили попадают сюда прямо из объявлений Нееме на auto24.',
  },
  partners: {
    h: 'Больше автомобилей', hs: 'в одном месте.',
    p: 'Nemm Autokeskus, GS Motors и Crossar продают автомобили на одной площадке Võru tn 173 в Тарту, так что за один визит вы увидите больше машин. Если подходящего автомобиля нет среди машин Nemm Autokeskus, его часто можно найти в выборе компаний GS Motors и Crossar OÜ, которые находятся на нашей площадке. Старую машину на утилизацию принимает наш партнёр BLRT Refonda.',
    texts: {
      'gs-motors': 'Nemm Autokeskus сотрудничает с GS Motors, чтобы предложить вам в Тарту ещё более широкий выбор проверенных подержанных автомобилей.',
      crossar: 'Crossar OÜ — наш сосед и партнёр на площадке Võru tn 173. Кроме подержанных автомобилей, Crossar предлагает лизинг, выкуп и обмен авто, летние и зимние шины.',
      refonda: 'BLRT Refonda Baltic OÜ — наш партнёр, который покупает металлолом, включая автомобили на утилизацию и их детали. Если старая машина больше не на ходу, свяжитесь с Refonda, и они организуют её вывоз.',
    },
    phone: 'Телефон', email: 'E-mail', address: 'Адрес', site: 'Сайт', visit: 'Открыть сайт',
  },
  about: {
    h: 'О Nemm Autokeskus',
    story: [
      {
        p: [
          'Нееме Пастик, работающий на авторынке более 30 лет, видел, как за эти годы менялась продажа автомобилей, но один принцип остался прежним: хороший бизнес начинается с хорошего товара и доверия.',
          'Подержанные легковые автомобили, внедорожники и мототехнику мы предлагаем в Тарту с 2001 года: сначала как Nemm Auto OÜ, а с 2008 года — как Nemm Autokeskus OÜ. За это время сложились долгие отношения с клиентами, надёжные партнёры и репутация, которую важно беречь в каждой сделке.',
          'Для нас продажа подержанных автомобилей — это не просто покупка и перепродажа машин. Это знание того, что искать, умение замечать детали и смелость не покупать автомобиль, который не отвечает нашим ожиданиям.',
          'За десятилетия сложились долгие личные отношения с партнёрами в Германии, в том числе в Нюрнберге. Эти отношения основаны на взаимном доверии и общем понимании того, каким должен быть достойный подержанный автомобиль для перепродажи. Именно через эти контакты все автомобили Nemm Autokeskus и попадают в Тарту.',
          'Каждый автомобиль Нееме выбирает сам. Если машина не соответствует нашим стандартам, она не попадёт и на нашу площадку.',
        ],
      },
      {
        h: 'Репутация стоит больше любой сделки',
        p: [
          'На рынке подержанных автомобилей доверие — один из важнейших факторов. Покупатель должен знать, что он покупает, каково реальное состояние автомобиля и на что он тратит свои деньги.',
          'Для нас неприемлемо скрывать серьёзные недостатки или приукрашивать реальную историю автомобиля. Мы верим, что хорошая репутация на долгие годы стоит больше, чем лишняя прибыль с одной машины.',
          'Наш лучший продавец — сам качественный автомобиль. Поэтому мы следим за тем, чтобы каждая машина в продаже была тщательно отобрана, а клиент мог принять решение на основе честной и понятной информации.',
        ],
      },
      {
        h: 'Личное и отзывчивое обслуживание',
        p: [
          'От начала до конца вы общаетесь с Нееме. Вы не просто очередной клиент в списке большой автоплощадки: на ваши вопросы отвечает человек, который знает автомобили, сам их выбирает и отвечает за свой выбор своим именем. Мы хотим, чтобы вы нашли автомобиль, который подходит вам, хорошо служит и радует ещё долго после покупки.',
          'Когда вы приезжаете на нашу площадку посмотреть автомобиль, мы даём вам спокойно осмотреть машины своими глазами и не навязываем продажу. Мы рядом, чтобы честно ответить на любые вопросы, если они появятся.',
        ],
      },
    ],
    role: 'Руководитель',
    factsH: 'Почему', factsHs: 'Nemm Autokeskus?',
    facts: [
      ['Более 25 лет продаём подержанные автомобили в Тарту', 'Мы работаем на авторынке Тарту с 2001 года: сначала как Nemm Auto OÜ, с 2008 года — как Nemm Autokeskus OÜ. За это время сложились долгие отношения и хорошая репутация, которую нам важно сохранять в каждой сделке.'],
      ['Более 30 лет опыта на авторынке', 'Мы знаем, на что обращать внимание при выборе автомобилей. Каждая деталь важна, когда цель — предлагать качественные подержанные автомобили.'],
      ['Качественные подержанные автомобили', 'Наши давние и надёжные партнёрские связи в Германии, в том числе в Нюрнберге, дают доступ к тщательно отобранным автомобилям. Каждую машину выбирают лично, и только автомобили, отвечающие нашим стандартам, попадают на площадку Nemm Autokeskus в Тарту.'],
      ['Личный подход к продаже', 'В Nemm Autokeskus вы от начала до конца общаетесь с Нееме. Никакого отдела продаж и навязчивых приёмов. Хотите ли вы купить подержанный автомобиль, обменять старый или найти подходящую машину, вас всегда ждёт личный и честный подход.'],
    ],
    lotAlt: 'Площадка Nemm Autokeskus, Võru tn 173, Тарту',
    blogH: 'Читайте', blogHs: 'наш блог', blogBtn: 'Блог',
  },
  reviews: { h: 'Что говорят', hs: 'клиенты.', write: 'Написать отзыв', all: 'Все отзывы', tr: { et: 'Перевод с эстонского', ru: '' } },
  contact: {
    h: 'Приезжайте', hs: 'на площадку', p: 'Позвоните, напишите или приезжайте.',
    hours: 'Часы работы', mf: 'Пн–Пт', sat: 'Сб', sun: 'Вс', closed: 'Закрыто', address: 'Адрес', phone: 'Телефон', email: 'E-mail',
    directions: 'Маршрут в Google Maps', wa: 'Здравствуйте! Когда можно приехать на площадку посмотреть автомобили?', waBtn: 'Написать в WhatsApp', formH: 'Напишите нам',
  },
  blog: { h: 'Советы', hs: 'покупателю.', read: 'Читать', min: 'мин чтения', back: 'Все статьи', ctaQ: 'Есть вопросы?', ctaA: 'Позвоните и уточните.' },
  footer: { rights: 'Все права защищены.', nav: 'Подвал', reg: 'Рег. код' },
  notFound: { h: 'Страница', hs: 'не найдена.', p: 'Возможно, автомобиль уже продан. Посмотрите, что сейчас в продаже.', cta: 'Смотреть автомобили' },
};

const en: Dict = {
  skip: 'Skip to content',
  nav: { home: 'Home', cars: 'Cars', trade: 'Trade-in', partners: 'Partners', about: 'About', blog: 'Blog', contact: 'Contact', call: 'Call', menu: 'Menu', lang: 'Language', main: 'Main menu', homeAria: 'Nemm Autokeskus, home' },
  meta: {
    tagline: 'Used car sales in Tartu',
    homeTitle: 'Nemm Autokeskus | Used cars in Tartu since 2001',
    homeDesc: 'Used cars in Tartu, Estonia, at Võru tn 173. Over 25 years of experience, every car hand-picked, many from Germany. Trade-in, test drives and personal service.',
    carsTitle: 'Used cars for sale in Tartu',
    carsDesc: 'Every Nemm Autokeskus car for sale: photos, details and price. Visit the lot at Võru tn 173, Tartu, or ask for an offer straight from the car page.',
    tradeTitle: 'Car trade-in in Tartu',
    tradeDesc: 'Trade in your car at Nemm Autokeskus in Tartu. Send your name, phone and licence plate, add photos if you like. Neeme checks the car and gets back to you.',
    partnersTitle: 'Partners: GS Motors, Crossar and BLRT Refonda',
    partnersDesc: 'Nemm Autokeskus works with GS Motors and Crossar on the shared lot at Võru tn 173, Tartu, and with BLRT Refonda for scrapping old cars. Contacts and websites.',
    aboutTitle: 'About: over 25 years selling cars in Tartu',
    aboutDesc: 'Nemm Auto and Nemm Autokeskus: used cars in Tartu since 2001. Neeme Pastik picks every car himself, many from Germany. Read our story and reviews.',
    contactTitle: 'Contact: Võru tn 173, Tartu',
    contactDesc: 'Nemm Autokeskus, Võru tn 173, 50115 Tartu, Estonia. Phone +372 501 7223, nemm@nemm.ee. Mon–Fri 9–17, Sat 9–15. Message us on WhatsApp or visit the lot.',
    blogTitle: 'Blog: advice for used-car buyers',
    blogDesc: 'Practical advice on buying and trading in a used car: what to check, why cars from Germany, and how a trade-in works.',
    notFound: 'Page not found',
  },
  hero: {
    h1: 'Used cars',
    h1s: 'from Nemm Autokeskus',
    sub: 'A Tartu car lot where every car is carefully chosen. 25 years of experience in selling used cars.',
    cta: 'Cars for sale',
    cta2: 'Car trade-in',
    film: { play: 'Play video', pause: 'Pause video', note: 'Video enhanced with AI' },
    open: { open: (h) => `Open today until ${h}`, today: (h) => `Opens today at ${h}`, tomorrow: (h) => `Opens tomorrow at ${h}`, monday: (h) => `Opens Monday at ${h}` },
    head: 'Quality, well-\u2060kept used cars,', headS: 'step inside…',
    feats: [
      ['25+ years in Tartu', 'On the Tartu car market since 2001. Over 30 years in used car sales. One of the longest-established car dealers in Tartu.'],
      ['From Germany to Estonia', 'We bring our cars from long-standing partners in Germany. They have been kept and serviced to German standards.'],
      ['Hand-picked', 'Every car goes through a thorough background check, with the future buyer in mind first. In used car sales, your experience matters most.'],
      ['Come for a test drive', 'Photos and details are in the listing. Get in touch and see the car with your own eyes. We are ready to help and to answer your questions honestly.'],
      ['A personal approach from the start', 'You deal with one person from start to finish. Helpful service and experienced advice. A car dealer in Tartu with a professional attitude.'],
    ],
  },
  home: {
    carsH: 'Cars for sale',
    carsHint: 'Click a car to open the listing',
    allCars: 'All cars',
    deH: 'From Nuremberg', deHs: 'to the Tartu car market.',
    deP: [
      'Care, precision and quality have always played an important role in German car culture. For many owners, a car is much more than a way to get around. It is looked after, its service history is kept in order and its condition is watched closely.',
      'Over 30 years in the car market have given us something you cannot simply buy: long-standing personal relationships and reliable partners. Over the years we have built strong ties in Nuremberg with people who share our idea of quality. These relationships took years to build, and their value lies in mutual trust.',
      'At Nemm Autokeskus, selling a used car starts long before it reaches our lot. We choose every car ourselves: we look into its background, check the service history, whether the mileage adds up and its technical condition, and pay attention to even the smallest details. Our goal is not to find a cheap car to turn a quick profit on. Our goal is to find a car whose quality we are prepared to stand behind.',
      'Unfortunately, the used car market has its cases where serious faults are kept from the buyer or a car’s real history is made to look better. For us, honesty and reputation matter more than any single deal. We believe the best salesman is a good product itself: if a car is good, it speaks for itself.',
      'That is why every car on our lot has been hand-picked, drawing on decades of experience and knowing what to look for in a good car. When you buy a used car in Tartu, we want you to be sure that your choice was well thought through and that the car is ready to serve you for many years to come.',
      'What matters is that you are still happy with your purchase years later.',
    ],
    deFrom: 'Nuremberg', deTo: 'Tartu', deMap: 'Map: the cars travel from Nuremberg to Tartu',
    stats: [
      { n: '10.9', unit: 'years', h: 'Average age of passenger cars in Germany', p: 'The average age of passenger cars in Germany on 1 January 2026. It shows a large, established aftermarket and used car market.', src: 'Source: Kraftfahrt-Bundesamt (German Federal Motor Transport Authority), as of 1 Jan 2026.' },
      { n: '3.1%', unit: '', h: 'Breakdown probability of 10-year-old cars', p: 'According to ADAC’s 2026 statistics, ten-year-old cars had a 3.1% probability of breaking down in 2025, compared with 6.5% in 2015.', src: 'Source: ADAC Pannenstatistik 2026.' },
    ],
    howH: 'Buying a used car in three simple steps',
    steps: [
      ['Choose a car', 'Browse the used cars we have for sale. Every listing has photos, technical details and the price. If a car catches your eye, ask for more information, call or message us on WhatsApp.'],
      ['Come and see it', 'We look forward to seeing you at the Nemm Autokeskus lot in Tartu, Võru tn 173. You can take a closer look at the car, ask questions and take a test drive to be sure of your choice.'],
      ['Close the deal', 'We draw up the sales contract and arrange the change of owner at the Transport Administration. We help you through the whole process so you can start using your new car without any worries.'],
    ],
    faqH: 'Frequently asked questions', faqHs: 'about buying a used car',
    faq: [
      ['Where is Nemm Autokeskus and where can I see the cars?', 'All the used cars we have for sale are at the Nemm Autokeskus car lot at Võru tn 173, 50115 Tartu. We are open Mon–Fri 09:00–17:00 and Sat 09:00–15:00. We recommend calling +372 501 7223 before you come, so we can get the car you want ready for your visit.'],
      ['Can I trade in my old car?', 'At Nemm Autokeskus you can trade in your current car as part of buying a new one. Send us your car’s registration number along with your name, phone number and email address. Add photos if you like. We will look at the car’s details and get in touch to discuss your trade-in options.'],
      ['Can I buy a used car with leasing?', 'Yes, you can look into leasing options through a bank to buy the car. If you need, we can advise you on a suitable solution and go through the options in more detail. The leasing terms and the financing decision are made by the bank. Call +372 501 7223 to discuss your options.'],
      ['Can I come and see a car outside opening hours?', 'If our usual opening hours don’t suit you, get in touch and ask about arranging a visit outside normal working hours. We will try to find a time that works for both of us.'],
      ['How do I book a test drive?', 'Press “Ask for an offer” or “Call” on the car page, or message us on WhatsApp. We will agree a time with you.'],
    ],
  },
  trade: {
    h: 'Want to trade in', hs: 'your old car?',
    p: 'Add your contact details and the car’s registration plate (licence plate number). We will get in touch.',
    pageP: 'The easiest way to swap your old car for a newer one. The licence plate is enough: Neeme looks up the car’s details himself and calls you with an offer.',
    points: ['The licence plate is enough', 'We check the car and call you', 'The trade-in value comes off the price of your next car'],
    name: 'Name', phone: 'Phone', email: 'Email', plate: 'Licence plate', platePh: 'e.g. 123 ABC',
    photos: 'Photos (optional)', photosHint: 'Up to 8 photos, 8 MB each',
    message: 'Anything else (optional)',
    send: 'Send', sending: 'Sending…',
    okH: 'Thank you, received.', okP: 'Neeme will check the car by its plate and get in touch.',
    err: 'Sending failed. Try again or call +372 501 7223.',
  },
  car: {
    sold: 'Sold', call: 'Call', offer: 'Ask for an offer', whatsapp: 'WhatsApp', mail: 'Email us',
    vatIn: 'Price includes VAT', vatShort: 'incl. VAT', inside: 'Sit inside ↓',
    wa: (name: string) => `Hi! I’m interested in the ${name}. When could I come and see it?`,
    year: 'Year', mileage: 'Mileage', fuel: 'Fuel', gearbox: 'Gearbox', drive: 'Drive', power: 'Power', engine: 'Engine', body: 'Body type', color: 'Colour',
    firstReg: 'First registration', inspection: 'Inspection valid until', regNr: 'Reg. number', vin: 'VIN', price: 'Price',
    desc: 'Description', equipment: 'Equipment', inEt: 'in Estonian',
    data: 'Details', photos: 'All photos', photo: 'photo', updated: 'Updated', seeAlso: 'See', seeAlsoS: 'also.', crumbs: 'Breadcrumb',
    offerH: 'Ask for', offerHs: 'an offer.', offerP: 'Write to us. We will reply and call you back.',
    sideH: 'Interested or want to know more?', sideP: 'Call Neeme, message on WhatsApp, email us or ask for an offer. The car can be seen at Võru tn 173, Tartu.',
    saveContact: 'Save Neeme’s contact to your phone',
    summary: (o) =>
      `The ${o.name} (${o.year}) is ${o.sold ? 'sold' : `for sale in Tartu at ${o.price}`}. Mileage ${o.km}, ${o.fuel}, ${o.gearbox} gearbox, ${o.drive}, ${o.kw} kW.`,
    tourH: 'Sit inside', tourIntro: 'Scroll slowly. You move through the cabin as if you were sitting in the car.', tourSkip: 'Skip', tourLabel: 'Interior tour',
  },
  form: {
    name: 'Name', email: 'Email', phone: 'Phone (optional)', car: 'Car', general: 'General question', message: 'Message',
    send: 'Send enquiry', sending: 'Sending…', okH: 'Thank you, noted.', okP: 'A confirmation is on its way to your email. Neeme will get in touch.',
    err: 'Sending failed. Please try again.',
  },
  cars: {
    h: 'Cars', hs: 'for sale',
    all: 'All', sortLabel: 'Sort', sorts: { new: 'Recently added', cheap: 'Lowest price', dear: 'Highest price', km: 'Lowest mileage', year: 'Newest first' },
    empty: 'No cars like that right now. Call and Neeme will let you know when one arrives.',
    auto24H: 'All listings on auto24', auto24P: 'New cars arrive here straight from Neeme’s auto24 listings.',
  },
  partners: {
    h: 'More cars', hs: 'in one place.',
    p: 'Nemm Autokeskus, GS Motors and Crossar sell cars on the same lot at Võru tn 173, Tartu, so one visit shows you more cars. If the right car isn’t among Nemm Autokeskus’s own cars, you will often find it in the range of GS Motors and Crossar OÜ, the companies on our lot. For scrapping an old car, our partner is BLRT Refonda.',
    texts: {
      'gs-motors': 'Nemm Autokeskus works with GS Motors to offer you an even wider choice of checked used cars in Tartu.',
      crossar: 'Crossar OÜ is our neighbour and partner on the Võru tn 173 lot. Besides used cars, Crossar offers leasing, car buying and trade-in, and summer and winter tyres.',
      refonda: 'BLRT Refonda Baltic OÜ is our partner that buys scrap metal, including end-of-life vehicles and their parts. If an old car no longer runs, contact Refonda and they will arrange the collection.',
    },
    phone: 'Phone', email: 'Email', address: 'Address', site: 'Website', visit: 'Open website',
  },
  about: {
    h: 'About Nemm Autokeskus',
    story: [
      {
        p: [
          'Neeme Pastik has worked in the car market for over 30 years. He has seen car sales change a lot over that time, but one principle has stayed the same: good business starts with a good product and trust.',
          'We have offered used cars, SUVs and motorcycles in Tartu since 2001: first as Nemm Auto OÜ, and since 2008 as Nemm Autokeskus OÜ. Over that time we have built long-term customer relationships, reliable partners and a reputation worth protecting in every deal.',
          'For us, selling used cars is not simply buying cars and selling them on. It is knowing what to look for, the skill to notice details and the courage not to buy a car that doesn’t meet our expectations.',
          'Over the decades, long-standing personal relationships have grown with partners in Germany, including in Nuremberg. They are based on mutual trust and a shared understanding of what a decent used car worth selling on should be. It is through these contacts that every Nemm Autokeskus car reaches Tartu.',
          'Neeme chooses every car himself. If a car doesn’t meet our standards, it doesn’t make it onto our lot.',
        ],
      },
      {
        h: 'A good name is worth more than any deal',
        p: [
          'Trust is one of the most important factors in the used car market. Buyers need to know what they are buying, what the car’s real condition is and what they are spending their money on.',
          'Hiding serious faults or dressing up a car’s real history is not acceptable to us. We believe a good reputation over the long run is worth more than a bigger profit on any one car.',
          'Our best salesman is a good car itself. That is why we make sure every car that goes on sale is carefully chosen, and that you can decide based on honest, clear information.',
        ],
      },
      {
        h: 'Personal, helpful service',
        p: [
          'You deal with Neeme from start to finish. You are not just another customer on a big car lot’s list: your questions are answered by someone who knows cars, chooses them himself and puts his own name behind every choice. We want you to find a car that meets your needs, serves you well and that you are still happy with long after you buy it.',
          'When you come to our lot to look at a car, we give you time to look the cars over at your own pace and never push a sales pitch on you. We are there to answer every question honestly, whenever one comes up.',
        ],
      },
    ],
    role: 'Managing Director',
    factsH: 'Why', factsHs: 'Nemm Autokeskus?',
    facts: [
      ['Over 25 years selling used cars in Tartu', 'We have been on the Tartu car market since 2001, first as Nemm Auto OÜ and since 2008 as Nemm Autokeskus OÜ. Over that time we have built long-term relationships and a good name, and keeping it matters to us in every deal.'],
      ['Over 30 years in the car market', 'We know what to look for when choosing cars. Every detail counts when the goal is to offer quality used cars.'],
      ['Quality used cars', 'Our long-standing, trusted partnerships in Germany, including in Nuremberg, give us access to carefully chosen cars. Every car is picked personally, and only cars that meet our standards reach the Nemm Autokeskus lot in Tartu.'],
      ['Personal car sales', 'At Nemm Autokeskus you deal with Neeme from start to finish. No sales department and no pushy sales tactics. Whether you want to buy a used car, trade in your old one or find the right car, you always get a personal, honest approach.'],
    ],
    lotAlt: 'The Nemm Autokeskus lot at Võru tn 173, Tartu',
    blogH: 'Read', blogHs: 'our blog', blogBtn: 'Blog',
  },
  reviews: { h: 'What customers', hs: 'say.', write: 'Write a review', all: 'All reviews', tr: { et: 'Translated from Estonian', ru: 'Translated from Russian' } },
  contact: {
    h: 'Come to', hs: 'the lot', p: 'Call, write or drop by.',
    hours: 'Opening hours', mf: 'Mon–Fri', sat: 'Sat', sun: 'Sun', closed: 'Closed', address: 'Address', phone: 'Phone', email: 'Email',
    directions: 'Directions in Google Maps', wa: 'Hello! When could I come to the lot to look at cars?', waBtn: 'Message on WhatsApp', formH: 'Write to us',
  },
  blog: { h: 'Advice', hs: 'for car buyers.', read: 'Read', min: 'min read', back: 'All articles', ctaQ: 'Questions?', ctaA: 'Call and ask us.' },
  footer: { rights: 'All rights reserved.', nav: 'Footer', reg: 'Reg. code' },
  notFound: { h: 'Page', hs: 'not found.', p: 'The car may already be sold. See what is for sale now.', cta: 'See the cars' },
};

export const DICT: Record<Lang, Dict> = { et, ru, en };
export const t = (lang: Lang) => DICT[lang];
