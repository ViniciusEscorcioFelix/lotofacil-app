import fs from 'node:fs';

const ARQUIVO = './public/historico.json';
const API_BASE = 'https://loteriascaixa-api.herokuapp.com/api/lotofacil';

async function atualizar() {
  const historico = JSON.parse(fs.readFileSync(ARQUIVO, 'utf-8'));
  const mapa = new Map(historico.map(c => [Number(c.contest_number), c]));
  const ultimoLocal = Math.max(...mapa.keys());

  console.log(`Último concurso local: ${ultimoLocal}`);

  const resp = await fetch(`${API_BASE}/latest`);
  if (!resp.ok) throw new Error(`Erro HTTP ao consultar latest: ${resp.status}`);
  const latest = await resp.json();
  const concursoRemoto = Number(latest.concurso);

  if (concursoRemoto <= ultimoLocal) {
    console.log('Base já está atualizada.');
    return;
  }

  for (let n = ultimoLocal + 1; n <= concursoRemoto; n++) {
    const r = await fetch(`${API_BASE}/${n}`);
    if (!r.ok) {
      console.warn(`Não foi possível baixar o concurso ${n}`);
      continue;
    }
    const item = await r.json();
    const [dia, mes, ano] = item.data.split('/');
    mapa.set(n, {
      contest_number: n,
      contest: 'LOTOFACIL',
      date: `${ano}-${mes}-${dia}`,
      drawn_values: item.dezenas.map(d => String(d).padStart(2, '0')).sort().join(',')
    });
    console.log(`Concurso ${n} adicionado.`);
  }

  const atualizado = Array.from(mapa.values()).sort((a, b) => b.contest_number - a.contest_number);
  fs.writeFileSync(ARQUIVO, JSON.stringify(atualizado, null, 2));
  console.log(`Total de concursos salvos: ${atualizado.length}`);
}

atualizar();
