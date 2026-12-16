export type TipoContextoCelula = 'agua' | 'calor';

export interface ContextoCelula {
  tipo: TipoContextoCelula;
  lugar: string;
  texto: string;
}

const LIMIAR_CALOR = 30.8;

const ACUDE_VELHO = new Set([
  1900, 1901, 1902,
  1929, 1930, 1931,
  1958, 1959, 1960,
]);

const ACUDE_BODOCONGO = new Set([
  1691, 1715, 1716, 1717,
  1739, 1740, 1741, 1767,
]);

const NOTA_VELHO: ContextoCelula = {
  tipo: 'agua',
  lugar: 'Açude Velho',
  texto:
    'A água esquenta e esfria mais devagar que o asfalto e o concreto do centro. O entorno imediato do açude tende a ficar mais ameno, e no fim da tarde o contraste com as quadras pode formar uma brisa fraca rumo às margens.',
};

const NOTA_BODOCONGO: ContextoCelula = {
  tipo: 'agua',
  lugar: 'Açude de Bodocongó',
  texto:
    'No oeste da cidade, a lâmina d\'água perde calor pela evaporação e permanece mais fresca que o solo seco ao redor. Esse contraste sustenta uma brisa rasa nas margens. O efeito fica neste trecho e não alcança a borda do município.',
};

const NOTA_CALOR: ContextoCelula = {
  tipo: 'calor',
  lugar: 'Possíveis causas',
  texto:
    'Pouca arborização, muito asfalto e telhados que absorvem sol o dia inteiro. Sem sombra, a superfície esquenta e devolve calor para a rua. Arborizar a célula estima até 3 °C a menos.',
};

export function contextoDaCelula(
  nome: string,
  temperatura: number
): ContextoCelula | null {
  const numero = Number(nome.match(/\d+/)?.[0]);

  if (ACUDE_VELHO.has(numero)) {
    return NOTA_VELHO;
  }

  if (ACUDE_BODOCONGO.has(numero)) {
    return NOTA_BODOCONGO;
  }

  if (temperatura >= LIMIAR_CALOR) {
    return NOTA_CALOR;
  }

  return null;
}
