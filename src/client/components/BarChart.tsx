import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip, type Plugin } from 'chart.js';
import { useEffect, useRef } from 'react';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);
Chart.defaults.font.family = 'system-ui, sans-serif';

const ALTURA_POR_BARRA = 46;
const formatar = (valor: number) => valor.toLocaleString('pt-BR');

/** Escreve o valor ao lado de cada barra. */
const valoresNasBarras: Plugin<'bar'> = {
  id: 'valoresNasBarras',
  afterDatasetsDraw(grafico) {
    const { ctx, data } = grafico;
    ctx.save();
    ctx.font = `600 14px ${Chart.defaults.font.family}`;
    ctx.fillStyle = '#191919';
    ctx.textBaseline = 'middle';
    grafico.getDatasetMeta(0).data.forEach((barra, i) => ctx.fillText(formatar(Number(data.datasets[0]?.data[i])), barra.x + 8, barra.y));
    ctx.restore();
  },
};

interface Props {
  titulo: string;
  rotulos: string[];
  valores: number[];
}

/** Barras horizontais a partir do zero, na ordem recebida. */
export function BarChart({ titulo, rotulos, valores }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const grafico = new Chart(canvas.current, {
      type: 'bar',
      data: { labels: rotulos, datasets: [{ data: valores, backgroundColor: '#257de0', borderRadius: 4, maxBarThickness: 20 }] },
      options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        animation: false,
        layout: { padding: { right: 64 } },
        plugins: { tooltip: { displayColors: false, callbacks: { label: ({ parsed }) => formatar(Number(parsed.x)) } } },
        scales: {
          x: { beginAtZero: true, display: false },
          y: { grid: { display: false }, border: { display: false }, ticks: { color: '#191919', font: { size: 14 } } },
        },
      },
      plugins: [valoresNasBarras],
    });
    return () => grafico.destroy();
  }, [rotulos, valores]);

  return (
    <>
      <div className="position-relative" style={{ height: rotulos.length * ALTURA_POR_BARRA }} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <table className="visually-hidden">
        <caption>{titulo}</caption>
        <tbody>
          {rotulos.map((rotulo, i) => (
            <tr key={rotulo}>
              <th scope="row">{rotulo}</th>
              <td>{formatar(valores[i] ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
