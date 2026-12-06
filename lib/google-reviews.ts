// Real Google reviews of Nemm Autokeskus OÜ (Google Business Profile, fetched 2026-12-04 via OpenSEO).
// Only reviews with text are quoted, word for word; `lang` is the language the reviewer wrote in.
// The profile's average is not shown on the site (3.7 from 60 reviews on that date).
export type Quote = { author: string; date: string; rating: number; lang: 'et' | 'ru'; text: string };

export const QUOTES: Quote[] = [
  {
    author: 'Hendrik Haljas', date: '2023-10-10', rating: 5, lang: 'et',
    text: 'Minul väga hea kogemus. Olin eelarvamusega autoaiast ostmise suhtes, aga auto meeldis. Käisin ostetava masinaga läbi nii diagnostiku juurest kui ÜV’l. Mõlemad kiitsid kauba heaks ja tegin kaupa. Nüüd, pool aastat hiljem – peidetud vigu ei ole ja tõesti olen saanud hästi säilinud auto.',
  },
  {
    author: 'gregor mkgregor', date: '2020-01-14', rating: 5, lang: 'ru',
    text: 'Очень советую! Приобрели автомобиль в отличном состоянии за хорошие деньги, обслуживание на высоком уровне, помогли с оформлением. Авто прошел техосмотр без проблем! Через неделю на этом авто проехали через всю Европу до Тарифы (Испания) без нареканий!',
  },
  { author: 'Marge Sau', date: '2018-11-02', rating: 5, lang: 'et', text: 'Soovitan! Väga meeldiv koostöö! Suur tänu!' },
  { author: 'Tiit Jõeloo', date: '2018-11-24', rating: 5, lang: 'et', text: 'Viisakas teenindus ja puhtad ruumid.' },
];
