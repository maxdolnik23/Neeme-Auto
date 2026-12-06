// Blog articles (Estonian). Each answers one real search question in plain words; facts are general and checkable,
// no prices or legal amounts that change. Neeme should read them before launch and add his own experience.
export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  intro: string;
  sections: { h: string; p: string[]; list?: string[] }[];
};

export const ARTICLES: Article[] = [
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

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
