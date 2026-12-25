import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, Sparkles, Database, Upload, Download, Plus, CheckCircle2,
  Sliders, RefreshCw, Trash2, Lock, Ban, Award, Calendar, Hash, Layers
} from 'lucide-react';

const FALLBACK_DATA = [
  { contest_number: 3841, contest: 'LOTOFACIL', date: '2026-11-29', drawn_values: '03,04,05,08,10,12,13,14,16,17,18,21,22,23,25' },
  { contest_number: 3840, contest: 'LOTOFACIL', date: '2026-11-27', drawn_values: '01,02,05,06,07,08,09,12,13,14,15,17,18,23,25' },
  { contest_number: 3839, contest: 'LOTOFACIL', date: '2026-11-26', drawn_values: '01,03,04,05,07,08,09,10,12,14,15,18,19,21,24' },
  { contest_number: 3838, contest: 'LOTOFACIL', date: '2026-11-25', drawn_values: '01,02,05,07,08,10,11,12,13,15,16,17,20,23,25' },
  { contest_number: 3837, contest: 'LOTOFACIL', date: '2026-11-24', drawn_values: '03,04,05,07,08,10,11,14,16,17,20,22,23,24,25' },
  { contest_number: 3836, contest: 'LOTOFACIL', date: '2026-11-23', drawn_values: '02,03,05,07,09,12,15,16,17,19,20,21,22,23,24' },
  { contest_number: 3835, contest: 'LOTOFACIL', date: '2026-11-22', drawn_values: '02,03,04,05,09,10,12,13,15,16,17,18,19,21,22' },
  { contest_number: 3834, contest: 'LOTOFACIL', date: '2026-11-19', drawn_values: '02,03,04,06,07,09,11,13,15,17,20,21,22,24,25' },
  { contest_number: 3833, contest: 'LOTOFACIL', date: '2026-11-18', drawn_values: '02,03,04,07,08,11,13,15,16,17,18,19,20,22,24' },
  { contest_number: 3832, contest: 'LOTOFACIL', date: '2026-11-17', drawn_values: '01,03,05,07,10,11,12,13,14,16,17,18,19,20,23' },
  { contest_number: 3831, contest: 'LOTOFACIL', date: '2026-11-16', drawn_values: '02,04,05,06,09,10,11,13,15,16,17,21,23,24,25' },
  { contest_number: 3830, contest: 'LOTOFACIL', date: '2026-11-15', drawn_values: '01,03,04,09,12,13,14,16,17,18,21,22,23,24,25' },
  { contest_number: 3829, contest: 'LOTOFACIL', date: '2026-11-13', drawn_values: '01,02,04,06,09,10,13,15,16,18,19,20,22,23,24' },
  { contest_number: 3828, contest: 'LOTOFACIL', date: '2026-11-12', drawn_values: '03,05,07,08,11,13,14,15,18,19,20,21,22,23,25' },
  { contest_number: 3827, contest: 'LOTOFACIL', date: '2026-11-11', drawn_values: '01,02,04,05,06,10,11,13,15,16,18,20,21,22,23' },
];

const PRIMOS = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23]);
const MOLDURA = new Set([1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20, 21, 22, 23, 24, 25]);
const ALL_NUMBERS = Array.from({ length: 25 }, (_, i) => i + 1);

function parseNumbers(drawnValues) {
  if (Array.isArray(drawnValues)) return drawnValues.map(Number).sort((a, b) => a - b);
  return String(drawnValues)
    .split(',')
    .map(s => parseInt(s.trim(), 10))
    .filter(n => !isNaN(n) && n >= 1 && n <= 25)
    .sort((a, b) => a - b);
}

function formatNum(n) {
  return String(n).padStart(2, '0');
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [contests, setContests] = useState(() => {
    const saved = localStorage.getItem('lotofacil_contest_results');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return FALLBACK_DATA;
  });

  // Carrega historico.json publicado caso não exista override local mais recente
  useEffect(() => {
    fetch('./historico.json')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setContests(prev => {
            const map = new Map();
            [...data, ...prev].forEach(item => {
              if (item && item.contest_number) {
                map.set(Number(item.contest_number), {
                  contest_number: Number(item.contest_number),
                  contest: item.contest || 'LOTOFACIL',
                  date: item.date || '',
                  drawn_values: Array.isArray(item.drawn_values)
                    ? item.drawn_values.map(n => formatNum(n)).join(',')
                    : item.drawn_values,
                });
              }
            });
            return Array.from(map.values()).sort((a, b) => b.contest_number - a.contest_number);
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('lotofacil_contest_results', JSON.stringify(contests));
  }, [contests]);

  // Estados do Gerador
  const [fixedNums, setFixedNums] = useState([]);
  const [excludedNums, setExcludedNums] = useState([]);
  const [numGames, setNumGames] = useState(5);
  const [dezenasPorJogo, setDezenasPorJogo] = useState(15);
  const [minPares, setMinPares] = useState(6);
  const [maxPares, setMaxPares] = useState(9);
  const [minSoma, setMinSoma] = useState(170);
  const [maxSoma, setMaxSoma] = useState(220);
  const [minMoldura, setMinMoldura] = useState(8);
  const [maxMoldura, setMaxMoldura] = useState(11);
  const [minRepetidas, setMinRepetidas] = useState(7);
  const [maxRepetidas, setMaxRepetidas] = useState(10);
  const [useWeights, setUseWeights] = useState(true);
  const [generatedGames, setGeneratedGames] = useState([]);
  const [genMessage, setGenMessage] = useState('');

  // Estados da Base / Importação / Novo Concurso
  const [newNumber, setNewNumber] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newValues, setNewValues] = useState('');
  const [syncLoading, setSyncLoading] = useState(false);
  const [dbFeedback, setDbFeedback] = useState('');

  // Estatísticas calculadas sobre contest_results
  const stats = useMemo(() => {
    const sorted = [...contests].sort((a, b) => b.contest_number - a.contest_number);
    const total = sorted.length;
    const freq = {};
    const lastSeen = {};
    ALL_NUMBERS.forEach(n => {
      freq[n] = 0;
      lastSeen[n] = null;
    });

    let sumTotal = 0;
    let paresTotal = 0;
    let molduraTotal = 0;
    let primosTotal = 0;

    sorted.forEach((c, idx) => {
      const nums = parseNumbers(c.drawn_values);
      nums.forEach(n => {
        freq[n] = (freq[n] || 0) + 1;
        if (lastSeen[n] === null) lastSeen[n] = idx;
      });
      sumTotal += nums.reduce((acc, v) => acc + v, 0);
      paresTotal += nums.filter(v => v % 2 === 0).length;
      molduraTotal += nums.filter(v => MOLDURA.has(v)).length;
      primosTotal += nums.filter(v => PRIMOS.has(v)).length;
    });

    // Cálculo do Ciclo das Dezenas (de trás para frente até completar 1..25)
    const ascending = [...sorted].reverse();
    let cycleSet = new Set();
    let cycleStartContest = ascending[0]?.contest_number || 0;
    ascending.forEach(c => {
      if (cycleSet.size === 25) {
        cycleSet = new Set();
        cycleStartContest = c.contest_number;
      }
      parseNumbers(c.drawn_values).forEach(n => cycleSet.add(n));
    });
    const missingInCycle = cycleSet.size === 25 ? [] : ALL_NUMBERS.filter(n => !cycleSet.has(n));

    const numberStats = ALL_NUMBERS.map(n => ({
      number: n,
      count: freq[n],
      pct: total > 0 ? ((freq[n] / total) * 100).toFixed(1) : '0.0',
      delay: lastSeen[n] === null ? total : lastSeen[n],
      inCycle: cycleSet.has(n),
    }));

    return {
      sorted,
      total,
      latest: sorted[0] || null,
      numberStats,
      missingInCycle,
      cycleStartContest,
      avgSum: total > 0 ? Math.round(sumTotal / total) : 195,
      avgPares: total > 0 ? (paresTotal / total).toFixed(1) : '7.5',
      avgMoldura: total > 0 ? (molduraTotal / total).toFixed(1) : '9.6',
      avgPrimos: total > 0 ? (primosTotal / total).toFixed(1) : '5.4',
    };
  }, [contests]);

  const toggleGridNumber = (n) => {
    if (fixedNums.includes(n)) {
      setFixedNums(fixedNums.filter(x => x !== n));
      setExcludedNums([...excludedNums, n]);
    } else if (excludedNums.includes(n)) {
      setExcludedNums(excludedNums.filter(x => x !== n));
    } else {
      if (fixedNums.length < dezenasPorJogo - 1) {
        setFixedNums([...fixedNums, n]);
      } else {
        setExcludedNums([...excludedNums, n]);
      }
    }
  };

  const generateGames = () => {
    setGenMessage('');
    const available = ALL_NUMBERS.filter(n => !fixedNums.includes(n) && !excludedNums.includes(n));
    const needed = dezenasPorJogo - fixedNums.length;

    if (available.length < needed) {
      setGenMessage('Quantidade insuficiente de dezenas disponíveis após exclusões.');
      return;
    }

    const latestSet = new Set(stats.latest ? parseNumbers(stats.latest.drawn_values) : []);
    const weightMap = {};
    stats.numberStats.forEach(s => {
      let w = 10;
      if (useWeights) {
        w += s.count * 1.5;
        if (stats.missingInCycle.includes(s.number)) w += 12; // Bônus fechamento de ciclo
        if (s.delay >= 2) w += s.delay * 2;
      }
      weightMap[s.number] = w;
    });

    const results = [];
    const seenSignatures = new Set();
    let attempts = 0;
    const maxAttempts = 25000;

    while (results.length < numGames && attempts < maxAttempts) {
      attempts++;
      const chosen = [...fixedNums];
      const pool = [...available];

      while (chosen.length < dezenasPorJogo) {
        const totalWeight = pool.reduce((acc, n) => acc + weightMap[n], 0);
        let r = Math.random() * totalWeight;
        let pickedIdx = 0;
        for (let i = 0; i < pool.length; i++) {
          r -= weightMap[pool[i]];
          if (r <= 0) {
            pickedIdx = i;
            break;
          }
        }
        chosen.push(pool[pickedIdx]);
        pool.splice(pickedIdx, 1);
      }

      chosen.sort((a, b) => a - b);
      const sig = chosen.join(',');
      if (seenSignatures.has(sig)) continue;

      // Validação matemática
      const pares = chosen.filter(n => n % 2 === 0).length;
      const soma = chosen.reduce((a, b) => a + b, 0);
      const moldura = chosen.filter(n => MOLDURA.has(n)).length;
      const repetidas = latestSet.size > 0 ? chosen.filter(n => latestSet.has(n)).length : 8;

      if (dezenasPorJogo === 15) {
        if (pares < minPares || pares > maxPares) continue;
        if (soma < minSoma || soma > maxSoma) continue;
        if (moldura < minMoldura || moldura > maxMoldura) continue;
        if (latestSet.size > 0 && (repetidas < minRepetidas || repetidas > maxRepetidas)) continue;
      }

      seenSignatures.add(sig);

      // Conferência histórica (11 a 15 pontos)
      const hits = { 11: 0, 12: 0, 13: 0, 14: 0, 15: 0 };
      const chosenSet = new Set(chosen);
      stats.sorted.forEach(c => {
        const cNums = parseNumbers(c.drawn_values);
        let acertos = 0;
        cNums.forEach(n => {
          if (chosenSet.has(n)) acertos++;
        });
        if (acertos >= 11 && acertos <= 15) hits[acertos]++;
      });

      results.push({
        numbers: chosen,
        pares,
        impares: dezenasPorJogo - pares,
        soma,
        moldura,
        primos: chosen.filter(n => PRIMOS.has(n)).length,
        repetidas,
        hits,
      });
    }

    setGeneratedGames(results);
    if (results.length < numGames) {
      setGenMessage(`Foram gerados ${results.length} de ${numGames} jogos dentro dos filtros rigorosos definidos.`);
    }
  };

  // Sincronização direta via API aberta no navegador
  const handleSyncOnline = async () => {
    setSyncLoading(true);
    setDbFeedback('');
    try {
      const resp = await fetch('https://loteriascaixa-api.herokuapp.com/api/lotofacil/latest');
      if (!resp.ok) throw new Error('Falha na API');
      const latestData = await resp.json();
      const remoteNum = Number(latestData.concurso);
      const localMax = stats.latest ? stats.latest.contest_number : 0;

      if (remoteNum <= localMax) {
        setDbFeedback(`Sua base já está atualizada até o concurso ${localMax}.`);
        setSyncLoading(false);
        return;
      }

      const added = [];
      const start = Math.max(localMax + 1, remoteNum - 15);
      for (let n = start; n <= remoteNum; n++) {
        const r = await fetch(`https://loteriascaixa-api.herokuapp.com/api/lotofacil/${n}`);
        if (!r.ok) continue;
        const item = await r.json();
        const [d, m, y] = item.data.split('/');
        added.push({
          contest_number: Number(item.concurso),
          contest: 'LOTOFACIL',
          date: `${y}-${m}-${d}`,
          drawn_values: item.dezenas.map(x => String(x).padStart(2, '0')).sort().join(','),
        });
      }

      if (added.length > 0) {
        setContests(prev => {
          const map = new Map(prev.map(c => [c.contest_number, c]));
          added.forEach(a => map.set(a.contest_number, a));
          return Array.from(map.values()).sort((a, b) => b.contest_number - a.contest_number);
        });
        setDbFeedback(`${added.length} novo(s) concurso(s) baixado(s) com sucesso!`);
      }
    } catch (err) {
      setDbFeedback('Não foi possível conectar à API externa agora. Tente importar via CSV/JSON.');
    } finally {
      setSyncLoading(false);
    }
  };

  // Importação de arquivos JSON, CSV ou SQLite Dump
  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      const imported = [];

      try {
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          const list = Array.isArray(parsed) ? parsed : parsed.results || [];
          list.forEach(row => {
            if (row.contest_number && row.drawn_values) {
              imported.push({
                contest_number: Number(row.contest_number),
                contest: row.contest || 'LOTOFACIL',
                date: row.date || '',
                drawn_values: parseNumbers(row.drawn_values).map(formatNum).join(','),
              });
            }
          });
        } else if (file.name.endsWith('.sql')) {
          const regex = /\(\s*(\d+)\s*,\s*'LOTOFACIL'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/gi;
          let match;
          while ((match = regex.exec(content)) !== null) {
            imported.push({
              contest_number: Number(match[1]),
              contest: 'LOTOFACIL',
              date: match[2],
              drawn_values: parseNumbers(match[3]).map(formatNum).join(','),
            });
          }
        } else {
          // CSV
          const lines = content.split(/?
/).filter(Boolean);
          lines.forEach((line, i) => {
            if (i === 0 && line.toLowerCase().includes('contest_number')) return;
            const match = line.match(/^(\d+)[;,]([^;,]+)[;,]([^;,]+)[;,]"?([0-9,\s]+)"?/);
            if (match) {
              imported.push({
                contest_number: Number(match[1]),
                contest: match[2].replace(/"/g, '').trim() || 'LOTOFACIL',
                date: match[3].replace(/"/g, '').trim(),
                drawn_values: parseNumbers(match[4]).map(formatNum).join(','),
              });
            }
          });
        }

        if (imported.length > 0) {
          setContests(prev => {
            const map = new Map(prev.map(c => [c.contest_number, c]));
            imported.forEach(item => map.set(item.contest_number, item));
            return Array.from(map.values()).sort((a, b) => b.contest_number - a.contest_number);
          });
          setDbFeedback(`${imported.length} concursos importados para a base!`);
        } else {
          setDbFeedback('Nenhum registro válido encontrado no arquivo.');
        }
      } catch (err) {
        setDbFeedback('Erro ao ler o arquivo. Verifique o formato.');
      }
    };
    reader.readAsText(file);
  };

  // Exportar dados no formato exato da tabela contest_results
  const exportData = (format) => {
    let content = '';
    let filename = `contest_results_lotofacil.${format}`;
    let mime = 'text/plain;charset=utf-8';

    if (format === 'json') {
      content = JSON.stringify(stats.sorted, null, 2);
      mime = 'application/json';
    } else if (format === 'csv') {
      const header = 'contest_number,contest,date,drawn_values
';
      const rows = stats.sorted
        .map(c => `${c.contest_number},${c.contest},${c.date},"${c.drawn_values}"`)
        .join('
');
      content = header + rows;
      mime = 'text/csv';
    } else if (format === 'sql') {
      content = stats.sorted
        .map(
          c =>
            `INSERT OR REPLACE INTO contest_results (contest_number, contest, date, drawn_values) VALUES (${c.contest_number}, '${c.contest}', '${c.date}', '${c.drawn_values}');`
        )
        .join('
');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportGamesTxt = () => {
    if (generatedGames.length === 0) return;
    const text = generatedGames
      .map((g, i) => `Jogo ${String(i + 1).padStart(2, '0')}: ${g.numbers.map(formatNum).join(' ')}`)
      .join('
');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palpites_lotofacil.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    const nums = parseNumbers(newValues);
    if (!newNumber || !newDate || nums.length !== 15) {
      setDbFeedback('Informe o número do concurso, a data e exatamente 15 dezenas válidas (01 a 25).');
      return;
    }
    const entry = {
      contest_number: Number(newNumber),
      contest: 'LOTOFACIL',
      date: newDate,
      drawn_values: nums.map(formatNum).join(','),
    };
    setContests(prev => {
      const filtered = prev.filter(c => c.contest_number !== entry.contest_number);
      return [entry, ...filtered].sort((a, b) => b.contest_number - a.contest_number);
    });
    setNewNumber('');
    setNewDate('');
    setNewValues('');
    setDbFeedback(`Concurso ${entry.contest_number} salvo na tabela!`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-600 flex items-center justify-center font-bold text-lg shadow-lg shadow-fuchsia-600/20">
              LF
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">Lotofácil Analytics</h1>
              <p className="text-xs text-slate-400">
                Base <code className="text-fuchsia-400">contest_results</code> • {stats.total} concursos carregados
              </p>
            </div>
          </div>

          <nav className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'dashboard' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" /> Estatísticas
            </button>
            <button
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'generator' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" /> Gerador
            </button>
            <button
              onClick={() => setActiveTab('database')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'database' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Database className="w-4 h-4" /> Base & Dados
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* ABA 1: ESTATÍSTICAS */}
        {activeTab === 'dashboard' && (
          <>
            {/* Cards Principais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Último Concurso</span>
                  <Calendar className="w-4 h-4 text-fuchsia-400" />
                </div>
                <div className="text-2xl font-bold mt-1 text-white">
                  #{stats.latest?.contest_number || '-'}
                </div>
                <div className="text-xs text-slate-400 mt-1">{stats.latest?.date || ''}</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Fechamento de Ciclo</span>
                  <RefreshCw className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-lg font-bold mt-1 text-amber-400">
                  {stats.missingInCycle.length === 0
                    ? 'Ciclo Fechado!'
                    : `Faltam ${stats.missingInCycle.length} dezena(s)`}
                </div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {stats.missingInCycle.length > 0 ? (
                    stats.missingInCycle.map(n => (
                      <span key={n} className="px-2 py-0.5 text-xs font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {formatNum(n)}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">Novo ciclo inicia no próximo sorteio</span>
                  )}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Média Soma / Pares</span>
                  <Hash className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold mt-1 text-white">
                  {stats.avgSum} <span className="text-sm font-normal text-slate-400">/ {stats.avgPares} pares</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">Padrão ideal: 170–220 | 6–9 pares</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Média Moldura / Primos</span>
                  <Layers className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-bold mt-1 text-white">
                  {stats.avgMoldura} <span className="text-sm font-normal text-slate-400">/ {stats.avgPrimos} primos</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">Padrão ideal: 8–11 na moldura</div>
              </div>
            </div>

            {/* Último Resultado Destacado */}
            {stats.latest && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="font-semibold text-white">
                    Dezenas Sorteadas — Concurso #{stats.latest.contest_number} ({stats.latest.date})
                  </h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20">
                    {stats.latest.contest}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {parseNumbers(stats.latest.drawn_values).map(n => (
                    <span
                      key={n}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-700 text-white font-bold flex items-center justify-center shadow"
                    >
                      {formatNum(n)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Mapa de Calor 01 a 25 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-semibold text-white">Mapa de Frequência e Atraso (Dezenas 01 a 25)</h2>
                  <p className="text-xs text-slate-400">
                    Percentual de aparição nos {stats.total} concursos e atraso atual (sorteios sem sair)
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Falta no ciclo
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 inline-block"></span> Alta frequência
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {stats.numberStats.map(item => {
                  const isMissing = stats.missingInCycle.includes(item.number);
                  const isHot = Number(item.pct) >= 65;
                  return (
                    <div
                      key={item.number}
                      className={`p-3 rounded-xl border transition ${
                        isMissing
                          ? 'bg-amber-500/10 border-amber-500/40'
                          : isHot
                          ? 'bg-fuchsia-500/10 border-fuchsia-500/30'
                          : 'bg-slate-800/50 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-white">{formatNum(item.number)}</span>
                        <span className="text-xs font-semibold text-fuchsia-300">{item.pct}%</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{item.count}x</span>
                        <span className={item.delay >= 3 ? 'text-amber-400 font-semibold' : ''}>
                          Atraso: {item.delay}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ABA 2: GERADOR INTELIGENTE */}
        {activeTab === 'generator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Volante 5x5 */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="font-semibold text-white">1. Volante de Controle (Fixas / Excluídas)</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique 1x para <span className="text-emerald-400 font-semibold">Fixar</span>, 2x para{' '}
                  <span className="text-rose-400 font-semibold">Excluir</span>, 3x para liberar.
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {ALL_NUMBERS.map(n => {
                  const isFixed = fixedNums.includes(n);
                  const isExcluded = excludedNums.includes(n);
                  const isMissing = stats.missingInCycle.includes(n);
                  return (
                    <button
                      key={n}
                      onClick={() => toggleGridNumber(n)}
                      className={`relative h-12 rounded-xl font-bold text-sm border transition flex items-center justify-center ${
                        isFixed
                          ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/20'
                          : isExcluded
                          ? 'bg-rose-950/70 border-rose-500/50 text-rose-400 line-through'
                          : 'bg-slate-800 border-slate-700 text-slate-200 hover:border-fuchsia-500'
                      }`}
                    >
                      {formatNum(n)}
                      {isMissing && !isFixed && !isExcluded && (
                        <span
                          title="Falta fechar o ciclo"
                          className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Fixas: <strong className="text-emerald-400">{fixedNums.length}</strong></span>
                <span>Excluídas: <strong className="text-rose-400">{excludedNums.length}</strong></span>
                <button
                  onClick={() => {
                    setFixedNums([]);
                    setExcludedNums([]);
                  }}
                  className="text-slate-300 hover:text-white underline"
                >
                  Limpar seleção
                </button>
              </div>

              {stats.missingInCycle.length > 0 && (
                <button
                  onClick={() => {
                    setExcludedNums(prev => prev.filter(n => !stats.missingInCycle.includes(n)));
                    setFixedNums(Array.from(new Set([...fixedNums, ...stats.missingInCycle])).slice(0, dezenasPorJogo - 1));
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium transition"
                >
                  Fixar dezenas que faltam fechar o ciclo ({stats.missingInCycle.map(formatNum).join(', ')})
                </button>
              )}
            </div>

            {/* Filtros Matemáticos */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-fuchsia-400" /> 2. Parâmetros Matemáticos & Estatísticos
                </h2>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useWeights}
                    onChange={e => setUseWeights(e.target.checked)}
                    className="accent-fuchsia-600 rounded"
                  />
                  Priorizar tendência (Ciclo + Frequência)
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                  <label className="block text-xs text-slate-400 mb-1">Quantidade de Jogos</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={numGames}
                    onChange={e => setNumGames(Math.max(1, Math.min(50, Number(e.target.value))))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                  />
                </div>

                <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                  <label className="block text-xs text-slate-400 mb-1">Dezenas por Aposta</label>
                  <select
                    value={dezenasPorJogo}
                    onChange={e => setDezenasPorJogo(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                  >
                    {[15, 16, 17, 18, 19, 20].map(q => (
                      <option key={q} value={q}>{q} dezenas</option>
                    ))}
                  </select>
                </div>

                {dezenasPorJogo === 15 && (
                  <>
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                      <label className="block text-xs text-slate-400 mb-1">Números Pares (Mín - Máx)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={minPares}
                          onChange={e => setMinPares(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                        <span className="text-slate-500">a</span>
                        <input
                          type="number"
                          value={maxPares}
                          onChange={e => setMaxPares(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                      <label className="block text-xs text-slate-400 mb-1">Soma das Dezenas (Mín - Máx)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={minSoma}
                          onChange={e => setMinSoma(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                        <span className="text-slate-500">a</span>
                        <input
                          type="number"
                          value={maxSoma}
                          onChange={e => setMaxSoma(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                      <label className="block text-xs text-slate-400 mb-1">Dezenas na Moldura (Mín - Máx)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={minMoldura}
                          onChange={e => setMinMoldura(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                        <span className="text-slate-500">a</span>
                        <input
                          type="number"
                          value={maxMoldura}
                          onChange={e => setMaxMoldura(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                      <label className="block text-xs text-slate-400 mb-1">Repetidas do Anterior (Mín - Máx)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={minRepetidas}
                          onChange={e => setMinRepetidas(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                        <span className="text-slate-500">a</span>
                        <input
                          type="number"
                          value={maxRepetidas}
                          onChange={e => setMaxRepetidas(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={generateGames}
                className="w-full py-3 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold shadow-lg shadow-fuchsia-600/25 transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" /> Gerar Palpites Otimizados
              </button>

              {genMessage && <p className="text-xs text-amber-400">{genMessage}</p>}
            </div>

            {/* Jogos Gerados */}
            {generatedGames.length > 0 && (
              <div className="lg:col-span-12 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-400" /> Jogos Gerados ({generatedGames.length})
                  </h3>
                  <button
                    onClick={exportGamesTxt}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" /> Baixar TXT
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {generatedGames.map((g, idx) => (
                    <div key={idx} className="bg-slate-800/50 border border-slate-700/70 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-fuchsia-400">
                          Jogo #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs text-slate-400">
                          Soma: <strong className="text-slate-200">{g.soma}</strong> • Pares:{' '}
                          <strong className="text-slate-200">{g.pares}</strong> • Moldura:{' '}
                          <strong className="text-slate-200">{g.moldura}</strong> • Rep:{' '}
                          <strong className="text-slate-200">{g.repetidas}</strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {g.numbers.map(n => (
                          <span
                            key={n}
                            className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center ${
                              fixedNums.includes(n)
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-700 text-slate-100'
                            }`}
                          >
                            {formatNum(n)}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Histórico ({stats.total} conc.):</span>
                        <div className="flex gap-2">
                          <span>11pts: <strong className="text-slate-200">{g.hits[11]}</strong></span>
                          <span>12pts: <strong className="text-slate-200">{g.hits[12]}</strong></span>
                          <span>13pts: <strong className="text-emerald-400">{g.hits[13]}</strong></span>
                          <span>14pts: <strong className="text-amber-400">{g.hits[14]}</strong></span>
                          <span>15pts: <strong className="text-fuchsia-400">{g.hits[15]}</strong></span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ABA 3: BASE & DADOS (contest_results) */}
        {activeTab === 'database' && (
          <div className="space-y-6">
            {/* Ações de Sincronização, Importação e Exportação */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h3 className="font-semibold text-sm text-white">Atualizar Resultados Online</h3>
                <p className="text-xs text-slate-400">
                  Busca automaticamente os últimos concursos publicados e adiciona à base local.
                </p>
                <button
                  onClick={handleSyncOnline}
                  disabled={syncLoading}
                  className="w-full py-2 px-3 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${syncLoading ? 'animate-spin' : ''}`} />
                  {syncLoading ? 'Buscando...' : 'Baixar Últimos Concursos'}
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h3 className="font-semibold text-sm text-white">Importar do SQLite (JSON / CSV / SQL)</h3>
                <p className="text-xs text-slate-400">
                  Carregue o dump da tabela <code className="text-fuchsia-400">contest_results</code>.
                </p>
                <label className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" /> Selecionar Arquivo
                  <input type="file" accept=".json,.csv,.sql,.txt" onChange={handleFileImport} className="hidden" />
                </label>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h3 className="font-semibold text-sm text-white">Exportar para seu SQLite Local</h3>
                <p className="text-xs text-slate-400">
                  Baixe toda a base atualizada no esquema <code className="text-fuchsia-400">contest_results</code>.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => exportData('sql')}
                    className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold"
                  >
                    .SQL
                  </button>
                  <button
                    onClick={() => exportData('csv')}
                    className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold"
                  >
                    .CSV
                  </button>
                  <button
                    onClick={() => exportData('json')}
                    className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold"
                  >
                    .JSON
                  </button>
                </div>
              </div>
            </div>

            {dbFeedback && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {dbFeedback}
              </div>
            )}

            {/* Inserção Manual */}
            <form onSubmit={handleAddManual} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h3 className="font-semibold text-sm text-white mb-3">Inserir Concurso Manualmente</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="number"
                  placeholder="Concurso (ex: 3842)"
                  value={newNumber}
                  onChange={e => setNewNumber(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="date"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="01,02,03... (15 dezenas)"
                  value={newValues}
                  onChange={e => setNewValues(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white sm:col-span-2"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Adicionar à Tabela
                </button>
              </div>
            </form>

            {/* Tabela contest_results */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-sm text-white">
                  Tabela <code className="text-fuchsia-400">contest_results</code> ({stats.total} registros)
                </span>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase sticky top-0">
                    <tr>
                      <th className="px-4 py-3">contest_number</th>
                      <th className="px-4 py-3">contest</th>
                      <th className="px-4 py-3">date</th>
                      <th className="px-4 py-3">drawn_values</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono">
                    {stats.sorted.map(row => (
                      <tr key={row.contest_number} className="hover:bg-slate-800/40">
                        <td className="px-4 py-2.5 text-emerald-400 font-bold">{row.contest_number}</td>
                        <td className="px-4 py-2.5 text-amber-300">{row.contest}</td>
                        <td className="px-4 py-2.5 text-slate-300">{row.date}</td>
                        <td className="px-4 py-2.5 text-slate-200">{row.drawn_values}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
