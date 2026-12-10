// Blog articles in et, with plain ru/en translations (Neeme, 2026-12-10). Each answers one real search question in plain
// words; facts are general and checkable, no prices or legal amounts that change. Neeme should read them before launch.
import type { Lang } from './i18n';

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  intro: string;
  sections: { h: string; p: string[]; list?: string[] }[];
};

const ET: Article[] = [
  {
    slug: 'kasutatud-auto-saksamaalt',
    title: 'Kasutatud auto Saksamaalt: miks see on hea valik ja mida kontrollida',
    description: 'Miks Saksamaalt toodud kasutatud autod on hinnatud, mida näitab hooldusraamat ja ülevaatuste ajalugu ning millele enne ostu tähelepanu pöörata.',
    date: '2026-12-04',
    minutes: 4,
    intro:
      'Paljud Eesti autoostjad otsivad kasutatud autot just Saksamaalt. Põhjus pole ainult valikus: Saksa autoturul on autode hooldamine ja kontrollimine hästi korraldatud, mistõttu on sealt toodud auto ajalugu sageli paremini teada.',
    sections: [
      {
        h: 'Miks Saksamaalt toodud autosid hinnatakse',
        p: [
          'Saksamaal peab sõiduauto läbima korralise tehnoülevaatuse (Hauptuntersuchung) esimest korda kolm aastat pärast esmast registreerimist ja seejärel iga kahe aasta tagant. Ülevaatuse aruannetes on kirjas ka läbisõit, nii et läbisõidu muutumist aja jooksul saab jälgida.',
          'Paljud omanikud lasevad autot hooldada esinduses või sertifitseeritud töökojas ja hoiavad hooldusraamatu (Serviceheft) korras. Hästi peetud hooldusraamat on üks parimaid märke, et autot on hoitud.',
        ],
      },
      {
        h: 'Mida enne ostu kontrollida',
        p: ['Ka Saksamaalt toodud auto puhul tasub kõik ise üle vaadata. Need on kõige olulisemad asjad:'],
        list: [
          'Hooldusraamat ja arved: kas hooldused on tehtud õigel ajal ja kas läbisõit kasvab loogiliselt.',
          'Läbisõidu ajalugu: kas ülevaatuste ja hoolduste läbisõidud klapivad omavahel.',
          'Eelmiste omanike arv: see on kirjas auto registreerimisdokumendis.',
          'Õnnetusjäljed: värvikihi paksus, paneelide vahed ja keevitusjäljed näitavad, kas autot on parandatud.',
          'VIN-kood: kas see klapib dokumentide, hooldusraamatu ja autoga.',
        ],
      },
      {
        h: 'Kuidas Nemm Autokeskus autod valib',
        p: [
          'Neeme Pastikul on Saksamaal pikaajalised partnerid, sealhulgas Nürnbergis. Ta valib autod ise ja vaatab need enne ostu üle, et Tartusse jõuaksid ainult sellised autod, mille taga ta saab oma nimega seista.',
          'Kui tahad mõnda autot lähemalt näha, tule Võru tn 173 müügiplatsile või helista numbril +372 501 7223.',
        ],
      },
    ],
  },
  {
    slug: 'auto-vahetus-kuidas-kaib',
    title: 'Auto vahetus: kuidas oma vana auto uue vastu vahetada',
    description: 'Kuidas käib auto vahetus autoplatsil: mida on vaja saata, kuidas vahetusauto väärtus selgub ja kuidas saada oma autole parem hind.',
    date: '2026-12-04',
    minutes: 3,
    intro:
      'Auto vahetus tähendab, et annad oma praeguse auto müüjale ja selle väärtus arvestatakse uue auto hinnast maha. Nii ei pea sa oma autot ise kuulutama, ostjatega suhtlema ega proovisõite korraldama.',
    sections: [
      {
        h: 'Kuidas vahetus Nemm Autokeskuses käib',
        p: ['Kogu protsess on lihtne ja algab ühest vormist:'],
        list: [
          'Saada oma nimi, telefon, e-post ja auto numbrimärk. Fotod võid lisada, kui tahad.',
          'Neeme vaatab auto andmed numbrimärgi järgi üle ja helistab sulle.',
          'Tule autoga Võru tn 173 platsile, kus auto vaadatakse koos üle ja lepitakse hind kokku.',
          'Vahetuse väärtus läheb uue auto hinnast maha ning mõlemad omanikuvahetused vormistatakse korraga.',
        ],
      },
      {
        h: 'Mis mõjutab vahetusauto väärtust',
        p: [
          'Kõige rohkem mõjutavad hinda auto vanus, läbisõit, üldine seisukord ja hooldusajalugu. Kui hooldused on tõendatud ja auto on korras, on ka pakkumine parem.',
        ],
      },
      {
        h: 'Kuidas saada oma autole parem pakkumine',
        list: [
          'Võta kaasa hooldusraamat ja hooldusarved.',
          'Too mõlemad võtmed ja kõik auto dokumendid.',
          'Puhasta auto seest ja väljast: esmamulje loeb.',
          'Ütle ausalt, kui autol on teadaolevaid vigu. Siis ei tule hiljem üllatusi kummalegi.',
        ],
        p: [],
      },
    ],
  },
  {
    slug: 'kasutatud-auto-ostmine',
    title: 'Kasutatud auto ostmine: mida enne ostu kontrollida',
    description: 'Praktiline kontrollnimekiri kasutatud auto ostjale: andmed Transpordiameti registrist, proovisõit, sõltumatu diagnostika, dokumendid ja omanikuvahetus.',
    date: '2026-12-04',
    minutes: 4,
    intro:
      'Kasutatud auto ost on suur otsus. Hea uudis on see, et enamiku riskidest saab enne ostu välja selgitada. Siin on nimekiri asjadest, mida soovitame alati kontrollida.',
    sections: [
      {
        h: 'Enne kohale tulekut',
        list: [
          'Vaata auto andmeid Transpordiameti e-teeninduses: seal on näha tehnoülevaatuste ajalugu koos läbisõiduga ja see, kas autol on registris piiranguid.',
          'Võrdle kuulutuse andmeid registri andmetega: mark, mudel, aasta ja mootor peavad klappima.',
          'Küsi müüjalt hooldusajalugu ja seda, mitu omanikku autol on olnud.',
        ],
        p: [],
      },
      {
        h: 'Platsil ja proovisõidul',
        list: [
          'Käivita mootor külmalt ja kuula, kas see töötab ühtlaselt.',
          'Sõida erineval kiirusel ja proovi pidureid: auto ei tohi tõmmata kõrvale ega vibreerida.',
          'Kontrolli, kas kõik tuled, aknad, kliimaseade ja elektroonika töötavad.',
          'Vaata rehvide kulumist: ebaühtlane kulumine võib viidata sildade seadistuse probleemile.',
          'Vaata üle põhi ja keretalad roostejälgede suhtes.',
        ],
        p: [],
      },
      {
        h: 'Sõltumatu kontroll',
        p: [
          'Kui kahtled, vii auto enne ostu diagnostikasse või ülevaatusele. Korralik müüja ei pane seda pahaks. Üks meie klient kirjutas Google’is, et käis ostetava autoga läbi nii diagnostiku juurest kui ülevaatusel ja pool aastat hiljem polnud peidetud vigu ilmnenud.',
        ],
      },
      {
        h: 'Tehing ja omanikuvahetus',
        p: [
          'Sõlmi alati kirjalik ostu-müügileping. Omanikuvahetus registreeritakse Transpordiametis, kas e-teeninduses või büroos. Nemm Autokeskuses tehakse leping ja omanikuvahetus koos ostjaga ühe korraga ära.',
        ],
      },
    ],
  },
];

type Text = Pick<Article, 'title' | 'description' | 'intro' | 'sections'>;

// Same order and shape as ET (a test checks it); slug, date and reading time come from the Estonian article.
const RU: Text[] = [
  {
    title: 'Подержанный автомобиль из Германии: почему это хороший выбор и что проверить',
    description: 'Почему ценятся подержанные автомобили из Германии, что показывают сервисная книжка и история техосмотров и на что обратить внимание перед покупкой.',
    intro:
      'Многие покупатели в Эстонии ищут подержанный автомобиль именно из Германии. Дело не только в выборе: в Германии обслуживание и проверка автомобилей хорошо организованы, поэтому история машины оттуда часто известна лучше.',
    sections: [
      {
        h: 'Почему ценятся автомобили из Германии',
        p: [
          'В Германии легковой автомобиль должен впервые пройти очередной техосмотр (Hauptuntersuchung) через три года после первой регистрации, а затем проходить его каждые два года. В протоколах техосмотра указывается и пробег, поэтому изменение пробега со временем можно отследить.',
          'Многие владельцы обслуживают машину у официального дилера или в сертифицированной мастерской и аккуратно ведут сервисную книжку (Serviceheft). Хорошо заполненная сервисная книжка — один из лучших признаков того, что за машиной ухаживали.',
        ],
      },
      {
        h: 'Что проверить перед покупкой',
        p: ['Даже автомобиль из Германии стоит проверить самому. Вот самое важное:'],
        list: [
          'Сервисная книжка и счета: вовремя ли проводилось обслуживание и логично ли растёт пробег.',
          'История пробега: совпадают ли пробеги из техосмотров и обслуживаний.',
          'Число прежних владельцев: оно указано в регистрационном документе автомобиля.',
          'Следы аварий: толщина лакокрасочного покрытия, зазоры между панелями и следы сварки показывают, ремонтировали ли машину.',
          'VIN-код: совпадает ли он в документах, в сервисной книжке и на самой машине.',
        ],
      },
      {
        h: 'Как Nemm Autokeskus выбирает автомобили',
        p: [
          'У Нееме Пастика давние партнёры в Германии, в том числе в Нюрнберге. Он сам выбирает автомобили и осматривает их перед покупкой, чтобы в Тарту попадали только те машины, за которые он может поручиться своим именем.',
          'Если хотите посмотреть машину поближе, приезжайте на площадку по адресу Võru tn 173 или звоните по номеру +372 501 7223.',
        ],
      },
    ],
  },
  {
    title: 'Обмен автомобиля: как сдать старую машину в зачёт покупки',
    description: 'Как проходит обмен автомобиля на автоплощадке: что нужно отправить, как определяется стоимость сдаваемой машины и как получить за неё лучшую цену.',
    intro:
      'Обмен означает, что вы отдаёте свою нынешнюю машину продавцу, а её стоимость вычитается из цены новой. Так вам не нужно самому размещать объявление, общаться с покупателями и устраивать тест-драйвы.',
    sections: [
      {
        h: 'Как проходит обмен в Nemm Autokeskus',
        p: ['Весь процесс простой и начинается с одной формы:'],
        list: [
          'Отправьте своё имя, телефон, e-mail и госномер машины. Фото можно добавить, если хотите.',
          'Нееме проверит данные машины по госномеру и перезвонит вам.',
          'Приезжайте на машине на площадку Võru tn 173: там её вместе осмотрят и договорятся о цене.',
          'Стоимость обмена вычитается из цены новой машины, а обе смены владельца оформляются за один раз.',
        ],
      },
      {
        h: 'Что влияет на стоимость сдаваемой машины',
        p: [
          'Больше всего на цену влияют возраст машины, пробег, общее состояние и история обслуживания. Если обслуживание подтверждено документами и машина в порядке, предложение будет лучше.',
        ],
      },
      {
        h: 'Как получить лучшее предложение за свою машину',
        list: [
          'Возьмите с собой сервисную книжку и счета за обслуживание.',
          'Привезите оба ключа и все документы на машину.',
          'Почистите машину внутри и снаружи: первое впечатление важно.',
          'Честно скажите, если у машины есть известные неисправности. Тогда потом не будет сюрпризов ни для кого.',
        ],
        p: [],
      },
    ],
  },
  {
    title: 'Покупка подержанного автомобиля: что проверить перед покупкой',
    description: 'Практический чек-лист для покупателя подержанного автомобиля: данные из регистра Департамента транспорта, тест-драйв, независимая диагностика, документы и смена владельца.',
    intro:
      'Покупка подержанного автомобиля — серьёзное решение. Хорошая новость в том, что большинство рисков можно выяснить ещё до покупки. Вот список того, что мы советуем проверять всегда.',
    sections: [
      {
        h: 'Перед тем как приехать',
        list: [
          'Посмотрите данные машины в э-сервисе Департамента транспорта (Transpordiamet): там видна история техосмотров с пробегом и есть ли у машины ограничения в регистре.',
          'Сравните данные объявления с данными регистра: марка, модель, год и двигатель должны совпадать.',
          'Спросите у продавца историю обслуживания и сколько у машины было владельцев.',
        ],
        p: [],
      },
      {
        h: 'На площадке и во время тест-драйва',
        list: [
          'Заведите двигатель на холодную и послушайте, ровно ли он работает.',
          'Проедьте на разных скоростях и проверьте тормоза: машину не должно уводить в сторону, и не должно быть вибрации.',
          'Проверьте, работают ли все фары, стеклоподъёмники, кондиционер и электроника.',
          'Посмотрите на износ шин: неравномерный износ может указывать на проблему с развалом-схождением.',
          'Осмотрите днище и лонжероны на предмет ржавчины.',
        ],
        p: [],
      },
      {
        h: 'Независимая проверка',
        p: [
          'Если сомневаетесь, отвезите машину перед покупкой на диагностику или техосмотр. Порядочный продавец не будет против. В одном из отзывов наших клиентов в Google рассказывается, что машину перед покупкой проверили и у диагноста, и на техосмотре, и полгода спустя скрытых дефектов так и не обнаружилось.',
        ],
      },
      {
        h: 'Сделка и смена владельца',
        p: [
          'Всегда заключайте письменный договор купли-продажи. Смена владельца регистрируется в Департаменте транспорта — в э-сервисе или в бюро. В Nemm Autokeskus договор и смену владельца оформляют вместе с покупателем за один раз.',
        ],
      },
    ],
  },
];

const EN: Text[] = [
  {
    title: 'A used car from Germany: why it is a good choice and what to check',
    description: 'Why used cars from Germany are valued, what the service book and inspection history show, and what to look at before you buy.',
    intro:
      'Many car buyers in Estonia look for a used car from Germany in particular. It is not only about choice: in Germany, servicing and inspecting cars is well organised, so the history of a car from there is often better known.',
    sections: [
      {
        h: 'Why cars from Germany are valued',
        p: [
          'In Germany, a car must pass its first periodic roadworthiness test (Hauptuntersuchung) three years after first registration, and then every two years. The inspection reports also record the mileage, so you can follow how it changed over time.',
          'Many owners have the car serviced at a dealer or a certified garage and keep the service book (Serviceheft) up to date. A well-kept service book is one of the best signs that the car has been looked after.',
        ],
      },
      {
        h: 'What to check before you buy',
        p: ['Even with a car from Germany, it pays to check everything yourself. These are the most important things:'],
        list: [
          'Service book and invoices: was the car serviced on time, and does the mileage rise logically?',
          'Mileage history: do the readings from inspections and services match each other?',
          'Number of previous owners: it is listed in the car’s registration document.',
          'Signs of accidents: paint thickness, panel gaps and welding marks show whether the car has been repaired.',
          'VIN: does it match across the documents, the service book and the car itself?',
        ],
      },
      {
        h: 'How Nemm Autokeskus chooses its cars',
        p: [
          'Neeme Pastik has long-standing partners in Germany, including in Nuremberg. He chooses the cars himself and inspects them before buying, so that only cars he can put his name behind reach Tartu.',
          'If you want to see a car up close, come to the lot at Võru tn 173 or call +372 501 7223.',
        ],
      },
    ],
  },
  {
    title: 'Car trade-in: how to put your old car towards your next one',
    description: 'How a trade-in works at a car lot: what to send, how the value of your car is set, and how to get a better price for it.',
    intro:
      'A trade-in means you hand your current car to the dealer and its value is taken off the price of your next car. That way you don’t have to advertise your car, deal with buyers or arrange test drives yourself.',
    sections: [
      {
        h: 'How a trade-in works at Nemm Autokeskus',
        p: ['The whole process is simple and starts with one form:'],
        list: [
          'Send your name, phone, email and the car’s number plate. You can add photos if you like.',
          'Neeme looks up the car’s details by its number plate and calls you.',
          'Bring the car to the lot at Võru tn 173, where you look it over together and agree on a price.',
          'The trade-in value comes off the price of your next car, and both changes of ownership are registered at the same time.',
        ],
      },
      {
        h: 'What affects the value of your trade-in',
        p: [
          'The price depends most on the car’s age, mileage, general condition and service history. If the servicing is documented and the car is in good order, the offer is better too.',
        ],
      },
      {
        h: 'How to get a better offer for your car',
        list: [
          'Bring the service book and the service invoices.',
          'Bring both keys and all of the car’s documents.',
          'Clean the car inside and out: first impressions count.',
          'Say honestly if the car has any known faults. Then there are no surprises later for either side.',
        ],
        p: [],
      },
    ],
  },
  {
    title: 'Buying a used car: what to check before you buy',
    description: 'A practical checklist for used-car buyers: the Transport Administration register, the test drive, an independent check, the documents and the change of ownership.',
    intro:
      'Buying a used car is a big decision. The good news is that most of the risks can be found out before you buy. Here is a list of the things we always recommend checking.',
    sections: [
      {
        h: 'Before you come',
        list: [
          'Look up the car in the Estonian Transport Administration’s e-service: it shows the inspection history with the mileage, and whether the car has any restrictions in the register.',
          'Compare the listing with the register: make, model, year and engine must match.',
          'Ask the seller for the service history and how many owners the car has had.',
        ],
        p: [],
      },
      {
        h: 'At the lot and on the test drive',
        list: [
          'Start the engine from cold and listen to whether it runs smoothly.',
          'Drive at different speeds and test the brakes: the car must not pull to one side or vibrate.',
          'Check that all the lights, windows, air conditioning and electronics work.',
          'Look at the tyre wear: uneven wear can point to a problem with the wheel alignment.',
          'Check the underbody and chassis rails for rust.',
        ],
        p: [],
      },
      {
        h: 'An independent check',
        p: [
          'If in doubt, take the car to a diagnostics garage or an inspection station before you buy. A decent seller won’t mind. One of our customers wrote on Google that they took the car to both a diagnostics technician and an inspection before buying, and half a year later no hidden faults had come up.',
        ],
      },
      {
        h: 'The deal and the change of ownership',
        p: [
          'Always sign a written sales contract. The change of ownership is registered with the Transport Administration, either in its e-service or at an office. At Nemm Autokeskus, the contract and the change of ownership are done together with the buyer in one go.',
        ],
      },
    ],
  },
];

const BY_LANG: Record<Lang, Article[]> = {
  et: ET,
  ru: ET.map((a, i) => ({ ...a, ...RU[i] })),
  en: ET.map((a, i) => ({ ...a, ...EN[i] })),
};
export const articles = (lang: Lang) => BY_LANG[lang];
export const getArticle = (slug: string, lang: Lang) => BY_LANG[lang].find((a) => a.slug === slug);
