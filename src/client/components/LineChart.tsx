import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { useEffect, useRef } from 'react';

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);
Chart.defaults.font.family = 'system-ui, sans-serif';

/** Raios ajustados para que as três formas pareçam ter o mesmo tamanho. */
const FORMAS = { circulo: { estilo: 'circle', raio: 6 }, quadrado: { estilo: 'rect', raio: 7 }, triangulo: { estilo: 'triangle', raio: 8 } } as const;
const PONTO = { estilo: 'circle', raio: 3 } as const;
const NEUTRA = '#b9bcc0';

export interface Serie {
  nome: string;
  /** Um valor por rótulo; o nulo interrompe a linha. */
  valores: (number | null)[];
  /** Sem destaque, a série fica em cinza, por baixo e fora da dica. */
  destaque?: { cor: string; marcador: keyof typeof FORMAS };
}

interface Props {
  /** Descrição lida pelos leitores de tela. */
  titulo: string;
  rotulos: string[];
  series: Serie[];
  /** Limites inteiros do eixo vertical, com uma marca por unidade. */
  eixo: { minimo: number; maximo: number; invertido?: boolean };
  formatar: (valor: number) => string;
}

export function LineChart({ titulo, rotulos, series, eixo: { minimo, maximo, invertido = false }, formatar }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const grafico = new Chart(canvas.current, {
      type: 'line',
      data: {
        labels: rotulos,
        datasets: series.map(({ nome, valores, destaque }) => {
          const cor = destaque?.cor ?? NEUTRA;
          const { estilo, raio } = destaque ? FORMAS[destaque.marcador] : PONTO;
          return {
            label: nome,
            data: valores,
            order: destaque ? 0 : 1,
            clip: false as const,
            borderColor: cor,
            borderWidth: destaque ? 3 : 1.5,
            pointStyle: estilo,
            pointRadius: raio,
            pointHoverRadius: raio,
            pointBackgroundColor: cor,
            pointBorderColor: '#fff',
            pointBorderWidth: destaque ? 1.5 : 0,
          };
        }),
      },
      options: {
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: {
            enabled: series.some((s) => s.destaque),
            usePointStyle: true,
            itemSort: (a, b) => (Number(a.parsed.y) - Number(b.parsed.y)) * (invertido ? 1 : -1),
            filter: ({ datasetIndex }) => series[datasetIndex]?.destaque !== undefined,
            callbacks: { label: ({ dataset, parsed }) => ` ${formatar(Number(parsed.y))} ${dataset.label}` },
          },
        },
        scales: {
          x: { offset: true, grid: { display: false }, ticks: { color: '#191919', font: { size: 13 } } },
          y: {
            min: minimo,
            max: maximo,
            reverse: invertido,
            border: { display: false },
            grid: { color: '#ececec' },
            ticks: { stepSize: 1, color: '#191919', font: { size: 13 }, callback: (valor) => formatar(Number(valor)) },
          },
        },
      },
    });
    return () => grafico.destroy();
  }, [rotulos, series, minimo, maximo, invertido, formatar]);

  return (
    <div className="position-relative" style={{ height: 60 + (maximo - minimo) * 26 }}>
      <canvas ref={canvas} role="img" aria-label={titulo} />
    </div>
  );
}
