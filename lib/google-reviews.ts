// Real Google reviews of Nemm Autokeskus OÜ (Google Business Profile, fetched 2026-12-04 via OpenSEO).
// Only reviews with text are quoted, word for word; `lang` is the language the reviewer wrote in.
// `tr` holds plain translations for the other site languages, shown with a "translated from" note (Neeme, 2026-12-10).
// The profile's average is not shown on the site (3.7 from 60 reviews on that date).
export type Quote = { author: string; date: string; rating: number; lang: 'et' | 'ru'; text: string; tr: Partial<Record<'et' | 'ru' | 'en', string>> };

export const QUOTES: Quote[] = [
  {
    author: 'Hendrik Haljas', date: '2023-10-10', rating: 5, lang: 'et',
    text: 'Minul väga hea kogemus. Olin eelarvamusega autoaiast ostmise suhtes, aga auto meeldis. Käisin ostetava masinaga läbi nii diagnostiku juurest kui ÜV’l. Mõlemad kiitsid kauba heaks ja tegin kaupa. Nüüd, pool aastat hiljem – peidetud vigu ei ole ja tõesti olen saanud hästi säilinud auto.',
    tr: {
      ru: 'У меня очень хороший опыт. Я относился с предубеждением к покупке на автоплощадке, но машина понравилась. Перед покупкой я проверил её и у диагноста, и на техосмотре. Оба одобрили, и я купил. Сейчас, полгода спустя, скрытых дефектов нет, и я действительно получил хорошо сохранившуюся машину.',
      en: 'A very good experience for me. I was prejudiced against buying from a car lot, but I liked the car. Before buying, I took it both to a diagnostics technician and to the inspection station. Both approved it, and I bought it. Now, half a year later, there are no hidden faults, and I really did get a well-kept car.',
    },
  },
  {
    author: 'gregor mkgregor', date: '2020-01-14', rating: 5, lang: 'ru',
    text: 'Очень советую! Приобрели автомобиль в отличном состоянии за хорошие деньги, обслуживание на высоком уровне, помогли с оформлением. Авто прошел техосмотр без проблем! Через неделю на этом авто проехали через всю Европу до Тарифы (Испания) без нареканий!',
    tr: {
      et: 'Soovitan väga! Ostsime suurepärases seisukorras auto mõistliku hinnaga, teenindus oli kõrgel tasemel ja aidati vormistamisega. Auto läbis tehnoülevaatuse probleemideta! Nädal hiljem sõitsime selle autoga läbi terve Euroopa Tarifani (Hispaania) ilma ühegi probleemita!',
      en: 'Highly recommend! We bought a car in excellent condition at a fair price, the service was first-rate, and they helped with the paperwork. The car passed its technical inspection without any problems! A week later we drove it across the whole of Europe to Tarifa (Spain) without a single complaint!',
    },
  },
  { author: 'Marge Sau', date: '2018-11-02', rating: 5, lang: 'et', text: 'Soovitan! Väga meeldiv koostöö! Suur tänu!',
    tr: { ru: 'Рекомендую! Очень приятное сотрудничество! Большое спасибо!', en: 'Recommended! Very pleasant to deal with! Many thanks!' } },
  { author: 'Tiit Jõeloo', date: '2018-11-24', rating: 5, lang: 'et', text: 'Viisakas teenindus ja puhtad ruumid.',
    tr: { ru: 'Вежливое обслуживание и чистые помещения.', en: 'Polite service and clean premises.' } },
];
