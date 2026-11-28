import assets from '@/data/market-assets.json';

/**
 * Short Turkish company names for BIST titles. People search "ereğli hisse"
 * or "pasifik holding hedef fiyat", not the ticker, and Yahoo only returns
 * upper-case ASCII legal names. Seeded from GSC query/page data.
 */
const BIST_SHORT_NAMES: Record<string, string> = {
  A1YEN: 'A1 Yenilenebilir Enerji',
  ADESE: 'Adese Gayrimenkul',
  AEFES: 'Anadolu Efes',
  AGROT: 'Agrotech',
  AKBNK: 'Akbank',
  ALARK: 'Alarko Holding',
  ALTNY: 'Altınay Savunma',
  ANGEN: 'Anatolia Tanı',
  ARCLK: 'Arçelik',
  ARDYZ: 'ARD Bilişim',
  ASELS: 'Aselsan',
  ATATP: 'ATP Yazılım',
  AYGAZ: 'Aygaz',
  BIMAS: 'BİM',
  BIZIM: 'Bizim Toptan',
  BRISA: 'Brisa',
  BRYAT: 'Borusan Yatırım',
  CEOEM: 'CEO Event Medya',
  CLEBI: 'Çelebi',
  DOAS: 'Doğuş Otomotiv',
  DOGUB: 'Doğusan Boru',
  DYOBY: 'DYO Boya',
  EKGYO: 'Emlak Konut GYO',
  ENKAI: 'Enka İnşaat',
  EPLAS: 'Egeplast',
  EREGL: 'Ereğli Demir Çelik',
  FROTO: 'Ford Otosan',
  GARAN: 'Garanti BBVA',
  GUBRF: 'Gübre Fabrikaları',
  HEKTS: 'Hektaş',
  IHLGM: 'İhlas Gayrimenkul',
  ISCTR: 'İş Bankası',
  IZMDC: 'İzmir Demir Çelik',
  KATMR: 'Katmerciler',
  KCHOL: 'Koç Holding',
  KENT: 'Kent Gıda',
  KLRHO: 'Kiler Holding',
  KOZAL: 'Koza Altın',
  LIDER: 'Lider Faktoring',
  MAKTK: 'Makina Takım',
  METUR: 'Metemtur',
  MIATK: 'Mia Teknoloji',
  MNDRS: 'Menderes Tekstil',
  ODAS: 'Odaş Elektrik',
  ONRYT: 'Onur Yüksek Teknoloji',
  PAHOL: 'Pasifik Holding',
  PETKM: 'Petkim',
  PGSUS: 'Pegasus',
  SAHOL: 'Sabancı Holding',
  SARKY: 'Sarkuysan',
  SASA: 'SASA Polyester',
  SISE: 'Şişecam',
  TCELL: 'Turkcell',
  TGSAS: 'TGS Dış Ticaret',
  THYAO: 'Türk Hava Yolları',
  TMPOL: 'Temapol',
  TOASO: 'Tofaş',
  TTKOM: 'Türk Telekom',
  TUCLK: 'Tuğçelik',
  TUPRS: 'Tüpraş',
  ULUUN: 'Ulusoy Un',
  YKBNK: 'Yapı Kredi',
  YUNSA: 'Yünsa',
};

const CATALOG_NAMES = new Map(
  assets
    .filter((a) => a.category === 'bist' && a.name && a.name !== a.symbol)
    .map((a) => [a.symbol, a.name] as const)
);

/** Readable Turkish name for a BIST ticker, or null when we have none. */
export function bistShortName(symbol: string): string | null {
  const key = symbol.toUpperCase();
  return BIST_SHORT_NAMES[key] ?? CATALOG_NAMES.get(key) ?? null;
}
