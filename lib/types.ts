export interface Audit {
  id: string;
  advisorName: string;
  date: string;
  score: number;
  criticalError: boolean;
  observations: string;
  ticketNumber?: string;
  errorType?: 'Proceso' | 'Herramientas' | 'Conocimiento' | 'Cumplimiento' | 'Ninguno';
}

export interface Advisor {
  id?: string;
  name: string;
  cedula?: string;
  tenure?: string;
  supervisor?: string;
  tmo?: number;
  tnps?: number;
  encuestas?: number;
  nps?: number;
  cumplimiento?: number;
}

export interface ProductivityHistory {
  fecha: string;
  mis: number;
  forms: number;
  objetivo: number;
  cumplimiento: number;
  horasLab: number;
  horasSop: number;
  cumplimientoAjustado: number;
}

export const INITIAL_ADVISORS = [
  "JUAN DAVID PEREZ MIRANDA",
  "ESNEIDER JOSE ARRIETA JIMENEZ",
  "YECENIA PATRICIA RAMIREZ DÍAZ",
  "LEIDI DAYANNA BARROSO ZAPATA",
  "EYBER ENRIQUE ARGUELLO DIAZ",
  "WILFRIDO JOSE RIOS GUARDO",
  "LINA VANESSA ORDOÑEZ POLO",
  "BRITNEY PATRICIA PADILLA GUILLIN",
  "STIVEN DAVID DORIA CONDE",
  "ANA MARIA JARAMILLO BALLESTEROS",
  "CRISTINA ISABEL HERRERA MIRANDA",
  "JENIFER JULIETH MURILLO CORDOBA",
  "BLEIDYS JUDITH DIAZ DE ÁVILA",
  "ANGELICA BEATRIZ RAMIREZ JARAMILLO",
  "ELISEO FERNANDO YANCY MARINO",
  "JEAN CARLOS CERVANTES CABARCAS",
  "LOHANA MARIA MEJIA ESTRADA",
  "DALIA MARCELA SILVERA ALMANZA"
];
