const e = process.env;
// grupo fixo = todos os jogos da liga entram; grupo null = só jogos do Brasil/Itália (seleções)
export const LEAGUES = [
  { key: 'superliga', nome: 'Superliga Feminina', grupo: 'Brasil', flag: '🇧🇷', id: e.LEAGUE_SUPERLIGA, season: e.SEASON_SUPERLIGA || '2026', tv: 'sportv2 / ge tv (Grupo Globo)' },
  { key: 'lva1', nome: 'Serie A1 · Itália', grupo: 'Itália', flag: '🇮🇹', id: e.LEAGUE_LVA1, season: e.SEASON_LVA1 || '2026', tv: 'DAZN (Itália)' },
  { key: 'vnl', nome: 'VNL feminina 2027', grupo: null, id: e.LEAGUE_VNL, season: e.SEASON_VNL || '2027', tv: 'sportv2 · VBTV', janela: ['2027-05-25', '2027-07-30'], estreia: '2 de junho de 2027' },
  { key: 'copa', nome: 'Copa do Mundo feminina 2027', grupo: null, id: e.LEAGUE_COPA, season: e.SEASON_COPA || '2027', tv: 'VBTV · canal a confirmar', janela: ['2027-08-15', '2027-09-10'], estreia: '20 de agosto de 2027' },
];
export const grupoDe = (a, b) => /bra[sz]il/i.test(a + b) ? 'Brasil' : /ital/i.test(a + b) ? 'Itália' : null;
