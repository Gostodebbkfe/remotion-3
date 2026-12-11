export type Question = {
  /** *palavra* recebe destaque da cor de acento */
  prompt: string;
  /** rótulo curto para o gabarito final */
  short: string;
  options: string[];
  correct: number;
  /** resposta em texto, usada no selo e na narração */
  answer: string;
};

export const questions: Question[] = [
  {
    prompt: 'QUANTO É *2 + 2*?',
    short: '2 + 2',
    options: ['4', '5', '22'],
    correct: 0,
    answer: '4',
  },
  {
    prompt: 'QUAL ANIMAL FAZ *MIAU*?',
    short: 'Animal que mia',
    options: ['Cachorro', 'Gato', 'Galinha'],
    correct: 1,
    answer: 'Gato',
  },
  {
    prompt: 'QUANTOS LADOS TEM UM *TRIÂNGULO*?',
    short: 'Lados do triângulo',
    options: ['4', '5', '3'],
    correct: 2,
    answer: '3',
  },
  {
    prompt: 'QUAL É A *CAPITAL* DO BRASIL?',
    short: 'Capital do Brasil',
    options: ['São Paulo', 'Rio de Janeiro', 'Brasília'],
    correct: 2,
    answer: 'Brasília',
  },
];
