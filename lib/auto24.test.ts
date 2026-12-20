// A cut-down copy of what auto24 sends (2026-12-20). If this passes but the site falls back to one car, auto24 changed its page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCar, parseList } from './auto24.ts';
import { carText } from './car.ts';
import { carName, warranty } from './polish.ts';

const row = (id: string, make: string, model: string) => `<tr class="vehicles_list_row0"><td><a href="https://www.auto24.ee/api/KEY/details/${id}?language=EST"><img src="x.jpg" /></a></td>
  <td><span class="-make">${make}</span> <span class="-model">${model}</span> <span class="-engine">2.0 TDI</span> <span class="-kw">90 kW</span></td></tr>`;
const list = `<table class="vehicles_list">${row('a1', 'Volkswagen', 'Caddy MAXI')}<tr><td class="arriving_vehicles">Saabuvad sõidukid</td></tr>${row('b2', 'Volvo', 'XC60 Momentum 2019')}</table>`;
const field = (k: string, v: string) => `<tr><td class="name" valign="top">${k}:</td>\n<td class="value">${v}</td></tr>`;
const page = (kind: string) => `<table class="vehicle_details">${[
  field('Liik', kind), field('Keretüüp', 'universaal'), field('Esmane reg.', '12/2018'), field('Värvus', 'hall met.'),
  field('Odomeetri näit', '214&nbsp;000 km<p style="margin: 0px;">hooldusraamat</p>'), field('Hind', '17&nbsp;999&nbsp;EUR<br /><small class="km">sisaldab KM 24%</small>'),
  field('Eksporthind', '14515'), field('Vedav sild', 'esivedu'), field('Käigukast', 'manuaal 6-KÄIKU'), field('Kütus', 'diisel'),
  field('Varustus', 'istmete materjal: nahk, valuveljed (18&quot;, VOLVO orig.), ABS pidurid, 2 orig. võtit puldiga!, 220v 300watt, Garanteerime,et sõiduk läbib ülevaatuse.Autol üks omanik.'),
  field('Muu', '<br>Eestis arvel, ülevaatus kuni <b>03.2027</b><br>Toodud riigist: <b>Saksamaa</b><br>Sõiduki asukoht: <b>Tartu</b>, Eesti<br>Garantii kehtib kuni Ainult sildihinna korral 2 kuud või 3000km mootorile ja käigukastille.<br>Väga heas korras.<br>Nr.: GG 20'),
].join('')}</table><td class="images"><div class="vehicleImageDiv0"><a  href="https://img/big/7.jpg" onclick=""><img src="https://img/small/7.jpg" /></a></div>`;

test('auto24: the list gives each car once and knows which are still on their way', () => {
  assert.deepEqual(parseList(list).map((r) => [r.make, r.model, r.powerKw, r.arriving]), [['Volkswagen', 'Caddy MAXI', 90, false], ['Volvo', 'XC60 Momentum 2019', 90, true]]);
  assert.throws(() => parseList('<h1>Just a moment...</h1>')); // a block page must not look like an empty lot
});

test('auto24: an advert becomes a car page', () => {
  const c = parseCar(page('maastur'), parseList(list)[1]);
  assert.equal(c.slug, 'volvo-xc60-momentum-2018-214000-km');
  assert.deepEqual([c.model, c.variant, c.color], ['XC60', 'Momentum', 'hall metallik']);
  assert.deepEqual([c.price, c.vatIncluded, c.mileage, c.year, c.firstReg, c.gearbox, c.body, c.inspectionUntil, c.exportPrice], [17999, true, 214000, 2018, '2018-12', 'manuaal', 'maastur', '03.2027', 14515]);
  assert.deepEqual(c.equipment, ['Istmete materjal: nahk', 'Valuveljed (18", VOLVO orig.)', 'ABS pidurid', '2 orig. võtit puldiga', '220v 300watt']);
  assert.deepEqual([c.photos, c.thumbs], [['https://img/big/7.jpg'], ['https://img/small/7.jpg']]);
});

test('polish: the page reads like the BMW one, in three languages, and drops nothing he wrote', () => {
  const c = parseCar(page('maastur'), parseList(list)[1]);
  const [et, ru, en] = (['et', 'ru', 'en'] as const).map((l) => carText(c, l));
  assert.deepEqual(et.equipment.map((e) => e.text), ['Nahksisu', '220 V pistikupesa', '18" valuveljed', '2 originaalvõtit puldiga', 'ABS-pidurid']);
  assert.equal(et.allEquipment.length, 5);
  assert.equal(et.description, 'Toodud Saksamaalt, Eestis arvel. Väga heas korras. Garanteerime, et sõiduk läbib ülevaatuse. Autol üks omanik. Garantii 2 kuud või 3\u00a0000 km mootorile ja käigukastile, ainult sildihinna korral.');
  assert.equal(en.description, 'Brought from Germany, registered in Estonia. In very good condition. Warranty of 2 months or 3\u00a0000 km on the engine and gearbox, only when bought at the sticker price.');
  assert.ok(ru.description.startsWith('Привезён из Германии'));
  assert.equal(en.rest, 'Garanteerime, et sõiduk läbib ülevaatuse. Autol üks omanik.'); // no translation for these: shown in Estonian
});

test('polish: a warranty it does not fully understand stays exactly as typed', () => {
  assert.deepEqual(warranty('3 kuud mootorile, v.a. turbo'), { et: 'Garantii: 3 kuud mootorile, v.a. turbo.', ru: '', en: '' });
  assert.equal(warranty('Garantii 1 kuu mootorile ja automaatkastile').en, 'Warranty of 1 month on the engine and automatic gearbox.');
  assert.deepEqual([carName('H1 GRAND STAREX'), carName('RAV4')], [{ model: 'H1', variant: 'Grand Starex' }, { model: 'RAV4', variant: '' }]);
});
