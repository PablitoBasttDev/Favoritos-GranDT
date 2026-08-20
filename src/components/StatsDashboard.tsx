import React from 'react';
import { ALL_PLAYERS } from '../data/players';
import { TEAMS_DATA } from '../data/teams';
import { TeamBadge } from './TeamBadge';
import { PositionBadge } from './PositionBadge';
import { Trophy, Sparkles, PieChart, BarChart3, TrendingUp, Award, ArrowUpRight } from 'lucide-react';
import { Player } from '../types';

interface StatsDashboardProps {
  onSelectPlayer?: (player: Player) => void;
  onSelectClub?: (club: string) => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ onSelectClub }) => {
  // Top 10 most expensive players
  const top10Valuable = [...ALL_PLAYERS]
    .sort((a, b) => b.precioNum - a.precioNum)
    .slice(0, 10);

  // Bargains under $800.000
  const topBargains = [...ALL_PLAYERS]
    .filter(p => p.precioNum <= 800000 && p.precioNum >= 400000)
    .slice(0, 8);

  // Position breakdown
  const positionStats = {
    ARQ: ALL_PLAYERS.filter(p => p.posicion === 'ARQ'),
    DEF: ALL_PLAYERS.filter(p => p.posicion === 'DEF'),
    VOL: ALL_PLAYERS.filter(p => p.posicion === 'VOL'),
    DEL: ALL_PLAYERS.filter(p => p.posicion === 'DEL'),
  };

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-3 pb-8">
      {/* Official Gran DT Blue Header Banner */}
      <div className="bg-gradient-to-r from-[#07245c] via-[#0e3f9a] to-[#082b6c] text-white rounded-xl shadow-xs p-4 sm:p-5 border border-blue-900/50">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-cyan-400 text-slate-950 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
            Inteligencia & Scouting
          </span>
          <span className="text-xs text-blue-200 font-bold uppercase tracking-wide">
            Métricas de Mercado
          </span>
        </div>
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
          Centro de Estadísticas y Cotizaciones
        </h2>
        <p className="text-blue-100/80 text-xs max-w-xl mt-0.5">
          Distribución de precios, valores de mercado del Torneo Clausura 2026 y joyas económicas para tu equipo.
        </p>
      </div>

      {/* Top 4 Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-slate-500 text-[10px] font-bold uppercase block tracking-wider">
            Total Futbolistas
          </span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
            {ALL_PLAYERS.length}
          </p>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
            En los 30 clubes de Primera
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-slate-500 text-[10px] font-bold uppercase block tracking-wider">
            Clubes Oficiales
          </span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
            {Object.keys(TEAMS_DATA).length}
          </p>
          <span className="text-[11px] text-[#1b55e2] dark:text-cyan-400 font-bold">
            Con escudos vectoriales SVG
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-slate-500 text-[10px] font-bold uppercase block tracking-wider">
            Cotización Máxima
          </span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-0.5 font-mono">
            $7.000.000
          </p>
          <span className="text-[11px] text-amber-700 dark:text-amber-400 font-bold">
            Di María & Almada
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-slate-500 text-[10px] font-bold uppercase block tracking-wider">
            Cotización Mínima
          </span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-0.5 font-mono">
            $300.000
          </p>
          <span className="text-[11px] text-cyan-700 dark:text-cyan-400 font-bold">
            Juveniles y alternativas
          </span>
        </div>
      </div>

      {/* Position Breakdown Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-4">
        <h3 className="text-xs font-black uppercase text-slate-900 dark:text-slate-100 tracking-wider mb-3">
          Distribución de Jugadores por Posición
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(['ARQ', 'DEF', 'VOL', 'DEL'] as const).map(pos => {
            const list = positionStats[pos];
            const avg = list.reduce((a, b) => a + b.precioNum, 0) / (list.length || 1);

            return (
              <div
                key={pos}
                className="p-3 rounded-lg bg-[#f8fafc] dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <PositionBadge position={pos} size="md" />
                  <div>
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block">
                      {pos === 'ARQ'
                        ? 'Arqueros'
                        : pos === 'DEF'
                        ? 'Defensores'
                        : pos === 'VOL'
                        ? 'Volantes'
                        : 'Delanteros'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Promedio: {formatMoney(avg)}
                    </span>
                  </div>
                </div>
                <span className="text-base font-black font-mono text-slate-800 dark:text-slate-200">
                  {list.length}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Section: Top Expensive vs Top Value Bargains */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Top 10 Most Expensive */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-3.5 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Top 10 Jugadores Más Valiosos
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Clausura 2026</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-0.5">
            {top10Valuable.map((p, idx) => (
              <div
                key={p.id}
                className="py-1.5 px-2 rounded-lg flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-bold text-slate-400 w-4 text-[11px]">
                    #{idx + 1}
                  </span>
                  <TeamBadge teamName={p.equipo} size="xs" showName={false} />
                  <div className="min-w-0 truncate">
                    <span className="font-black text-slate-900 dark:text-slate-100 block truncate">
                      {p.nombre}
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">{p.equipo}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <PositionBadge position={p.posicion} size="sm" />
                  <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-xs">
                    {p.precio}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Bargains */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-3.5 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Joyas Económicas para Completar Plantel
              </h3>
            </div>
            <span className="text-[10px] text-emerald-600 font-bold uppercase">
              Hasta $800.000
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-0.5">
            {topBargains.map(p => (
              <div
                key={p.id}
                className="py-1.5 px-2 rounded-lg flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <TeamBadge teamName={p.equipo} size="xs" showName={false} />
                  <div className="min-w-0 truncate">
                    <span className="font-black text-slate-900 dark:text-slate-100 block truncate">
                      {p.nombre}
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">{p.equipo}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <PositionBadge position={p.posicion} size="sm" />
                  <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-xs">
                    {p.precio}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
