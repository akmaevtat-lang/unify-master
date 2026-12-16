export const auctionNames = {
  'ВА': 'Встречный аукцион',
  'ГА': 'Голландский аукцион'
};
export const sessions = [
  { id: '113694', auction: 'ВА', tax: 'Без НДС', product: 'Реактивное топливо', seller: 'ОАО «ТАИФ-НК»',
    delivery: '2026-05', lot: '100 т', security: '0 руб./т', hours: '12:00–17:00',
    offer: '***** руб./т (1 000 т)', demand: '***** руб./т (200 т)', sold: '0 т' },
  { id: '105617', auction: 'ГА', product: 'Азот', seller: 'ПАО «Казаньоргсинтез»',
    delivery: '2026-07', lot: '10 т', security: '0 руб./т', hours: '15:00–19:00', sold: '0 т' },
  { id: '105632', auction: 'ГА', product: 'Азот', seller: 'ПАО «Казаньоргсинтез»',
    delivery: '2026-07', lot: '10 т', security: '0 руб./т', hours: '14:00–19:00', sold: '0 т' },
  { id: '113711', auction: 'ГА', product: 'Полиэтилен', seller: 'ПАО «Казаньоргсинтез»',
    delivery: '2026-07', lot: '20 т', security: '0 руб./т', hours: '15:00–19:00',
    offer: '***** руб./т (60 т)', sold: '20 т' },
  { id: '113713', auction: 'ГА', product: 'Пропилен', seller: 'ПАО «Нижнекамскнефтехим»',
    delivery: '2026-08', lot: '20 т', security: '0 руб./т', hours: '15:00–19:00', sold: '0 т' },
  { id: '106887', auction: 'ВА', tax: 'Без НДС', product: 'Ацетон', seller: 'ПАО «Казаньоргсинтез»',
    delivery: '2026-06', lot: '1 т', security: '0 USD/т', hours: '09:00–17:00',
    offer: '***** USD/т (98 т)', demand: '***** USD/т (2 т)', sold: '0 т' }
];

export function deliveryLabel(month) {
  const [year, number] = month.split('-');
  return number + '.' + year;
}

export function auctionUrl(id) {
  return './auction.html?id=' + encodeURIComponent(id);
}
