import { SCANNER_BIST_UNIQUE, SCANNER_US_UNIQUE } from '@/lib/scanner-universe';

/**
 * Core index: the symbol pages we ask Google to rank. Everything else in the
 * SEO universe still renders (noindex, follow) so links keep flowing, but a
 * young domain with ~1.2k near-identical templated URLs reads as thin content.
 *
 * Core = liquid scanner universe (≈ BIST100 / US megacaps) + tickers that
 * earned 10+ impressions in GSC (export 2026-11-28). Refresh from GSC monthly.
 */
const GSC_EARNED_BIST = [
  'A1YEN', 'ACSEL', 'ADESE', 'AGROT', 'AKBNK', 'AKFGY', 'AKGRT', 'ALARK',
  'ALCAR', 'ALKA', 'ALTNY', 'ALVES', 'ANGEN', 'ARASE', 'ARCLK', 'ARDYZ',
  'ARSAN', 'ASELS', 'ASTOR', 'ATAKP', 'ATATP', 'ATEKS', 'ATLAS', 'AYDEM',
  'AYGAZ', 'BAGFS', 'BALSU', 'BARMA', 'BASCM', 'BASGZ', 'BFREN', 'BIENY',
  'BIMAS', 'BJKAS', 'BMSCH', 'BORLS', 'BOSSA', 'BRISA', 'BRKSN', 'BRSAN',
  'BTCIM', 'BYDNR', 'CANTE', 'CASA', 'CCOLA', 'CEMAS', 'CEOEM', 'CGCAM',
  'CMBTN', 'CRDFA', 'CUSAN', 'CVKMD', 'DAGI', 'DAPGM', 'DERHL', 'DESPC',
  'DIRIT', 'DITAS', 'DOAS', 'DOBUR', 'DURDO', 'DYOBY', 'EDIP', 'EGEEN',
  'EGGUB', 'EGPRO', 'EKGYO', 'EKIZ', 'EMKEL', 'ENERY', 'ENKAI', 'EPLAS',
  'ERCB', 'EREGL', 'ESCOM', 'ESEN', 'ETILR', 'ETYAT', 'FLAP', 'FONET',
  'FORMT', 'FORTE', 'FRIGO', 'FROTO', 'GARAN', 'GARFA', 'GEDZA', 'GENTS',
  'GLBMD', 'GOKNR', 'GOLTS', 'GRSEL', 'GUBRF', 'GWIND', 'GZNMI', 'HATSN',
  'HDFGS', 'HEKTS', 'HOROZ', 'IEYHO', 'IHLGM', 'IHYAY', 'IMASM', 'INVEO',
  'INVES', 'ISFIN', 'ISKPL', 'ISYAT', 'IZENR', 'IZMDC', 'JANTS', 'KARSN',
  'KARTN', 'KATMR', 'KAYSE', 'KCHOL', 'KENT', 'KIMMR', 'KLMSN', 'KLRHO',
  'KMPUR', 'KONKA', 'KONTR', 'KOTON', 'KOZAL', 'KRDMB', 'KRDMD', 'KRGYO',
  'KRSTL', 'KRTEK', 'KTLEV', 'KUTPO', 'KZBGY', 'MAALT', 'MAKIM', 'MAKTK',
  'MANAS', 'MARBL', 'MARKA', 'MARTI', 'MAVI', 'MEPET', 'METUR', 'MIATK',
  'MIPAZ', 'MNDRS', 'MRGYO', 'MSGYO', 'NATEN', 'NIBAS', 'NTGAZ', 'ODAS',
  'ORCAY', 'ORGE', 'OSTIM', 'OYAYO', 'PAHOL', 'PASEU', 'PATEK', 'PCILT',
  'PETKM', 'PETUN', 'PKART', 'PRKME', 'PRZMA', 'RALYH', 'RODRG', 'SAHOL',
  'SAMAT', 'SANKO', 'SARKY', 'SASA', 'SAYAS', 'SEKTOR', 'SNICA', 'SNPAM',
  'SONME', 'SUWEN', 'TARKM', 'TATEN', 'TBORG', 'TCKRC', 'TKFEN', 'TKNSA',
  'TMPOL', 'TOASO', 'TSPOR', 'TUCLK', 'TUPRS', 'TUREX', 'ULAS', 'ULUSE',
  'ULUUN', 'UNYEC', 'USAK', 'VAKBN', 'VERTU', 'VERUS', 'XU030', 'YAPRK',
  'YATAS', 'YBTAS', 'YEOTK', 'YKSLN', 'YONGA', 'YUNSA', 'YYAPI',
];

const GSC_EARNED_US = [
  'AAL', 'ABNB', 'ADBE', 'AMD', 'AMZN', 'APH', 'APP', 'ARM', 'ASML', 'AVGO',
  'BABA', 'BE', 'BLK', 'BMY', 'BX', 'CAT', 'CEG', 'CHTR', 'COIN', 'CRM',
  'CSCO', 'CVX', 'DASH', 'DLR', 'EA', 'ELV', 'EQIX', 'ETN', 'EXC', 'FDX',
  'GD', 'GE', 'GEV', 'GFS', 'GOOG', 'GS', 'HIMS', 'HON', 'HOOD', 'HPQ', 'HUM',
  'IBM', 'INTC', 'INTU', 'JNJ', 'KHC', 'LCID', 'LI', 'LLY', 'LULU', 'MDB',
  'META', 'MRVL', 'MSFT', 'MSTR', 'MU', 'NFLX', 'NIO', 'NOC', 'NVDA', 'NVO',
  'OKTA', 'ORCL', 'PANW', 'PARA', 'PATH', 'PDD', 'PG', 'PLUG', 'PM', 'PSX',
  'PYPL', 'QCOM', 'RDDT', 'RIVN', 'RMBS', 'ROKU', 'ROST', 'RUN', 'SAP',
  'SBUX', 'SE', 'SEDG', 'SHOP', 'SMCI', 'SOFI', 'SONY', 'SPOT', 'SRE', 'SWKS',
  'TER', 'TGT', 'TJX', 'TSLA', 'UAL', 'UBER', 'UNH', 'V', 'VLO', 'VRT', 'VST',
  'XOM', 'XPEV', 'ZM', 'ZS',
];

/** Head of the US scanner list is ordered by size; keep the megacaps. */
const US_SCANNER_HEAD = 60;

const CORE_BIST = new Set([
  ...SCANNER_BIST_UNIQUE.map((s) => s.replace(/\.IS$/i, '').toUpperCase()),
  ...GSC_EARNED_BIST,
]);

const CORE_US = new Set([
  ...SCANNER_US_UNIQUE.slice(0, US_SCANNER_HEAD),
  ...GSC_EARNED_US,
]);

export function isCoreBistSymbol(symbol: string): boolean {
  return CORE_BIST.has(symbol.trim().toUpperCase().replace(/\.IS$/i, ''));
}

export function isCoreUsSymbol(symbol: string): boolean {
  return CORE_US.has(symbol.trim().toUpperCase());
}
