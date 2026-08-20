import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FavoritePlayer, Player } from '../types';
import { ALL_PLAYERS } from '../data/players';
import { TEAMS_DATA, getTeamData, getTeamFallbackBadge } from '../data/teams';
import { normalizeText } from '../utils/textUtils';
import { TeamBadge } from './TeamBadge';
import { PositionBadge } from './PositionBadge';
import { CountdownBanner } from './CountdownBanner';
import {
  Search,
  Plus,
  Trash2,
  Share2,
  Star,
  Shield,
  X,
  Check,
  Edit3,
  Filter,
  LayoutGrid,
  Calendar,
  Sparkles,
  Trophy,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface FavoritesDashboardProps {
  favorites: FavoritePlayer[];
  onAddFavorite: (player: Player, notes?: string) => void;
  onRemoveFavorite: (playerId: number) => void;
  onUpdateNotes: (playerId: number, notes: string) => void;
  onToggleStar: (playerId: number) => void;
  onClearAll: () => void;
  onNavigateToDatabase: (clubName?: string) => void;
}

export const FavoritesDashboard: React.FC<FavoritesDashboardProps> = ({
  favorites,
  onAddFavorite,
  onRemoveFavorite,
  onUpdateNotes,
  onToggleStar,
  onClearAll,
  onNavigateToDatabase,
}) => {
  // Search & Selector State
  const [selectorSearch, setSelectorSearch] = useState('');
  const [selectorTeam, setSelectorTeam] = useState<string>('ALL');
  const [selectorPos, setSelectorPos] = useState<string>('ALL');
  const [candidateNote, setCandidateNote] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // View mode: 'with_favorites' (only clubs with favs by default) | 'all_30_clubs' (shows all 30 cards)
  const [viewMode, setViewMode] = useState<'all_30_clubs' | 'with_favorites'>('with_favorites');

  // Modal / Quick picker for adding a player directly to a specific club
  const [clubPickerModal, setClubPickerModal] = useState<string | null>(null);
  const [clubPickerSearch, setClubPickerSearch] = useState('');
  const [clubPickerPos, setClubPickerPos] = useState<string>('ALL');

  // Copy notification
  const [copied, setCopied] = useState(false);

  // Note editing modal / popup state
  const [editingPlayer, setEditingPlayer] = useState<FavoritePlayer | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const favoriteIds = useMemo(() => new Set(favorites.map(f => f.id)), [favorites]);

  // Autocomplete candidate list from 991 players
  const candidateResults = useMemo(() => {
    if (!selectorSearch.trim() && selectorTeam === 'ALL' && selectorPos === 'ALL') {
      return [];
    }

    const term = normalizeText(selectorSearch);

    return ALL_PLAYERS.filter(player => {
      if (term) {
        const matchName = normalizeText(player.nombre).includes(term);
        const matchTeam = normalizeText(player.equipo).includes(term);
        if (!matchName && !matchTeam) return false;
      }

      if (selectorTeam !== 'ALL' && player.equipo !== selectorTeam) {
        return false;
      }

      if (selectorPos !== 'ALL' && player.posicion !== selectorPos) {
        return false;
      }

      return true;
    }).slice(0, 16);
  }, [selectorSearch, selectorTeam, selectorPos]);

  // Format currency in Argentine Pesos
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Group favorites by team dynamically
  const groupedFavorites = useMemo(() => {
    const groups: Record<string, FavoritePlayer[]> = {};

    favorites.forEach(player => {
      if (!groups[player.equipo]) {
        groups[player.equipo] = [];
      }
      groups[player.equipo].push(player);
    });

    return groups;
  }, [favorites]);

  // List of clubs to display based on viewMode
  const clubsToDisplay = useMemo(() => {
    const allClubsList = Object.keys(TEAMS_DATA).sort((a, b) => a.localeCompare(b));

    if (viewMode === 'all_30_clubs') {
      return allClubsList;
    }

    // Only clubs with at least 1 favorite player
    const favClubs = Object.keys(groupedFavorites).sort((a, b) => a.localeCompare(b));
    return favClubs.length > 0 ? favClubs : allClubsList;
  }, [viewMode, groupedFavorites]);

  // Copy structured list to clipboard
  const handleCopyList = () => {
    if (favorites.length === 0) return;

    let text = `📋 MIS FAVORITOS - GRAN DT CLAUSURA 2026\n`;
    text += `Total: ${favorites.length} jugadores seleccionados (${uniqueClubsCount} clubes)\n\n`;

    const sortedTeams = Object.keys(groupedFavorites).sort();
    sortedTeams.forEach(team => {
      const players = groupedFavorites[team];
      text += `⚽ ${team.toUpperCase()} (${players.length}):\n`;
      players.forEach(p => {
        text += `  • [${p.posicion}] ${p.nombre} - ${p.precio}${
          p.notes ? ` (${p.notes})` : ''
        }\n`;
      });
      text += `\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // Quick Add handler from input
  const handleQuickAdd = (player: Player) => {
    onAddFavorite(player, candidateNote);
    setCandidateNote('');
    setSelectorSearch('');
    setIsDropdownOpen(false);
  };

  // Filter players for specific club in quick picker modal
  const clubModalPlayers = useMemo(() => {
    if (!clubPickerModal) return [];
    return ALL_PLAYERS.filter(p => {
      if (p.equipo !== clubPickerModal) return false;
      if (clubPickerPos !== 'ALL' && p.posicion !== clubPickerPos) return false;
      if (clubPickerSearch.trim()) {
        const term = normalizeText(clubPickerSearch);
        if (!normalizeText(p.nombre).includes(term)) return false;
      }
      return true;
    });
  }, [clubPickerModal, clubPickerPos, clubPickerSearch]);

  const totalFavoritesCount = favorites.length;
  const uniqueClubsCount = new Set(favorites.map(p => p.equipo)).size;

  const posCounts = {
    ARQ: favorites.filter(p => p.posicion === 'ARQ').length,
    DEF: favorites.filter(p => p.posicion === 'DEF').length,
    VOL: favorites.filter(p => p.posicion === 'VOL').length,
    DEL: favorites.filter(p => p.posicion === 'DEL').length,
  };

  return (
    <div className="w-full space-y-2.5 pb-6">
      {/* 1. DYNAMIC OFFICIAL COUNTDOWN BANNER */}
      <CountdownBanner onSelectClub={onNavigateToDatabase} />

      {/* 2. PURE WHITE SEARCH & CONTROL PANEL (Clean Gran DT Aesthetic) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/90 dark:border-slate-800 p-2.5 sm:p-3 transition">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
          {/* Autocomplete Input */}
          <div className="relative flex-1" ref={dropdownRef}>
            <div className="flex items-center gap-2 bg-[#f8fafc] dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1b55e2] focus-within:border-transparent transition">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={selectorSearch}
                onChange={e => {
                  setSelectorSearch(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Paredes, Vélez, Di María"
                className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none font-medium"
              />

              {/* Club selector shortcut */}
              <select
                value={selectorTeam}
                onChange={e => {
                  setSelectorTeam(e.target.value);
                  setIsDropdownOpen(true);
                }}
                className="hidden sm:block text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded px-2 py-0.5 outline-none cursor-pointer max-w-[140px] truncate"
              >
                <option value="ALL">Todos los Clubes</option>
                {Object.keys(TEAMS_DATA)
                  .sort()
                  .map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
              </select>

              {/* Position selector shortcut */}
              <select
                value={selectorPos}
                onChange={e => {
                  setSelectorPos(e.target.value);
                  setIsDropdownOpen(true);
                }}
                className="hidden sm:block text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 outline-none cursor-pointer"
              >
                <option value="ALL">Posición</option>
                <option value="ARQ">ARQ</option>
                <option value="DEF">DEF</option>
                <option value="VOL">VOL</option>
                <option value="DEL">DEL</option>
              </select>

              {selectorSearch && (
                <button
                  onClick={() => setSelectorSearch('')}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown Results Box */}
            {isDropdownOpen && candidateResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 flex justify-between">
                  <span>RESULTADOS (Hacé clic en "+ Sumar" para agregar)</span>
                  <span>{candidateResults.length} encontrados</span>
                </div>
                {candidateResults.map(p => {
                  const isAlreadyFav = favoriteIds.has(p.id);
                  return (
                    <div
                      key={p.id}
                      className="p-2 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 transition flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PositionBadge position={p.posicion} size="sm" />
                        <TeamBadge teamName={p.equipo} size="sm" showName={false} />
                        <div className="truncate">
                          <span className="font-extrabold text-slate-900 dark:text-slate-100 block truncate">
                            {p.nombre}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate block">
                            {p.equipo}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                          {p.precio}
                        </span>

                        <button
                          onClick={() => handleQuickAdd(p)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition shadow-xs ${
                            isAlreadyFav
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-[#1b55e2] hover:bg-[#1444b8] text-white'
                          }`}
                        >
                          {isAlreadyFav ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>En lista</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>+ Sumar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Metrics & View Mode Switchers */}
          <div className="flex items-center flex-wrap gap-2 justify-between lg:justify-end shrink-0">
            {/* View Mode Toggle: All 30 vs Only with favorites */}
            <div className="flex items-center bg-[#f1f5f9] dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
              <button
                onClick={() => setViewMode('all_30_clubs')}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 text-[11px] ${
                  viewMode === 'all_30_clubs'
                    ? 'bg-white dark:bg-slate-700 text-[#1b55e2] dark:text-cyan-300 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Ver todas las 30 tarjetas de clubes en pantalla"
              >
                <LayoutGrid className="w-3 h-3" />
                <span>Ver los 30 Clubes</span>
              </button>

              <button
                onClick={() => setViewMode('with_favorites')}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 text-[11px] ${
                  viewMode === 'with_favorites'
                    ? 'bg-white dark:bg-slate-700 text-[#1b55e2] dark:text-cyan-300 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Mostrar solo clubes donde guardaste jugadores"
              >
                <Filter className="w-3 h-3" />
                <span>Solo mis clubes ({uniqueClubsCount})</span>
              </button>
            </div>

            {/* Copy & Clear Actions */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleCopyList}
                disabled={favorites.length === 0}
                className="px-3 py-1.5 rounded-lg bg-[#1b55e2] hover:bg-[#1444b8] disabled:opacity-40 text-white font-black text-xs flex items-center gap-1.5 transition shadow-xs"
                title="Copiar lista estructurada al portapapeles"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? '¡Copiado!' : 'Copiar Lista'}</span>
              </button>

              <button
                onClick={onClearAll}
                disabled={favorites.length === 0}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 text-slate-500 disabled:opacity-40 transition"
                title="Limpiar todos los favoritos"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
            <span>
              <strong>{totalFavoritesCount}</strong> futbolistas seleccionados
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span>
              <strong>{uniqueClubsCount}</strong> de 30 clubes con favoritos
            </span>
          </div>

          {/* Position counter badges */}
          <div className="flex items-center gap-1 font-mono text-[11px] font-bold">
            <span className="px-1.5 py-0.5 rounded bg-[#facc15] text-[#713f12]">
              ARQ: {posCounts.ARQ}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#2563eb] text-white">
              DEF: {posCounts.DEF}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#16a34a] text-white">
              VOL: {posCounts.VOL}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#dc2626] text-white">
              DEL: {posCounts.DEL}
            </span>
          </div>
        </div>
      </div>

      {/* 3. DENSE RESPONSIVE CLUB GRID WITH DYNAMIC ROW & COL SPANNING (Auto-Flow Dense) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 auto-rows-[225px] [grid-auto-flow:dense] gap-2 sm:gap-2.5">
        {clubsToDisplay.map(teamName => {
          const teamPlayers = groupedFavorites[teamName] || [];
          const count = teamPlayers.length;
          const teamMeta = getTeamData(teamName);
          const teamBadgeSrc = teamMeta?.escudoUrl || getTeamFallbackBadge(teamName);
          const primaryColor = teamMeta?.primaryColor || '#1b55e2';
          const shortName = teamMeta?.shortName || teamName.slice(0, 3).toUpperCase();

          // Dynamic card dimensions and watermark scaling according to player count:
          // 0-4 players: 1 col, 1 row (fixed 225px initial height)
          // 5-7 players: 1 col, 2 rows (vertical expansion without stretching neighboring cards)
          // 8+ players: 2 cols, 2 rows (prevents overly tall vertical towers, splits into 2 clean columns)
          let spanClass = 'col-span-1 row-span-1';
          let listClass = 'space-y-1';
          let watermarkSizeClass = 'w-36 h-36 sm:w-40 sm:h-40 -bottom-4 -right-4';

          if (count >= 5 && count <= 7) {
            spanClass = 'col-span-1 row-span-2';
            listClass = 'space-y-1';
            watermarkSizeClass = 'w-60 h-60 sm:w-72 sm:h-72 md:w-80 md:h-80 -bottom-6 -right-6';
          } else if (count >= 8) {
            spanClass = 'col-span-1 sm:col-span-2 row-span-2';
            listClass = 'grid grid-cols-1 sm:grid-cols-2 gap-1 content-start';
            watermarkSizeClass = 'w-72 h-72 sm:w-88 sm:h-88 md:w-96 md:h-96 -bottom-8 -right-8';
          }

          return (
            <div
              key={teamName}
              id={`team-card-${teamName.replace(/\s+/g, '-').toLowerCase()}`}
              className={`relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group h-full ${spanClass}`}
            >
              {/* Top Club Color Accent Bar */}
              <div
                className="h-1.5 w-full relative z-10 shrink-0"
                style={{ backgroundColor: primaryColor }}
              />

              {/* Dynamic Watermark Shield in Background (tilted 12deg, bottom-right corner, 50% opacity, scales with card size) */}
              <div
                className={`absolute ${watermarkSizeClass} pointer-events-none select-none z-0 overflow-hidden flex items-end justify-end transition-all duration-300`}
                aria-hidden="true"
              >
                <img
                  src={teamBadgeSrc}
                  alt=""
                  className="w-full h-full object-contain transform rotate-12 origin-bottom-right"
                  style={{ opacity: 0.5 }}
                  loading="lazy"
                />
              </div>

              {/* Team Card Header: Shield, Name, Counter, +Sumar */}
              <div className="relative z-10 p-2 bg-slate-50/90 dark:bg-slate-800/80 backdrop-blur-xs border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <TeamBadge teamName={teamName} size="sm" showName={false} />
                  <div className="min-w-0">
                    <h4 className="font-black text-xs text-slate-900 dark:text-slate-100 truncate leading-tight">
                      {teamName}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block leading-none mt-0.5">
                      {teamPlayers.length > 0
                        ? `${teamPlayers.length} ${teamPlayers.length === 1 ? 'jugador guardado' : 'jugadores guardados'}`
                        : 'Sin favoritos'}
                    </span>
                  </div>
                </div>

                {/* Quick Add Player to this Club Button */}
                <button
                  onClick={() => {
                    setClubPickerModal(teamName);
                    setClubPickerSearch('');
                    setClubPickerPos('ALL');
                  }}
                  className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-[#1b55e2] dark:text-cyan-300 text-[10px] font-black flex items-center gap-0.5 transition shrink-0 border border-blue-200/60 dark:border-blue-800/60"
                  title={`Agregar futbolistas de ${teamName}`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Sumar</span>
                </button>
              </div>

              {/* Team Players List (High Density with dynamic list layout) */}
              <div className={`relative z-10 p-1.5 flex-1 ${listClass} min-h-[90px]`}>
                {teamPlayers.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-3 text-center">
                    <span className="text-[11px] text-slate-400 italic mb-1.5">
                      Sin jugadores
                    </span>
                    <button
                      onClick={() => {
                        setClubPickerModal(teamName);
                        setClubPickerSearch('');
                        setClubPickerPos('ALL');
                      }}
                      className="text-[10px] text-[#1b55e2] dark:text-cyan-400 font-black hover:underline flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Elegir de {shortName || teamName}</span>
                    </button>
                  </div>
                ) : (
                  teamPlayers.map(player => (
                    <div
                      key={player.id}
                      className="group/item flex items-center justify-between gap-1 p-1 rounded-md bg-[#f8fafc]/85 dark:bg-slate-800/85 backdrop-blur-[1px] hover:bg-blue-50/90 dark:hover:bg-slate-800 transition text-xs border border-slate-100/90 dark:border-slate-800/90 shadow-2xs"
                    >
                      {/* Position Pill & Player Name */}
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <PositionBadge position={player.posicion} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span
                              className={`font-bold text-[11px] truncate leading-tight ${
                                player.star ? 'text-amber-700 dark:text-amber-300' : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {player.nombre}
                            </span>
                            {player.star && (
                              <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500 shrink-0" />
                            )}
                          </div>
                          <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block leading-none">
                            {player.precio}
                          </span>
                        </div>
                      </div>

                      {/* Actions: Notes, Star, Remove */}
                      <div className="flex items-center gap-0.5 shrink-0">
                        {/* Note icon / edit */}
                        <button
                          onClick={() => {
                            setEditingPlayer(player);
                            setEditingNoteText(player.notes || '');
                          }}
                          className={`p-0.5 rounded text-[10px] ${
                            player.notes
                              ? 'text-[#1b55e2] dark:text-cyan-400 bg-blue-50 dark:bg-blue-950 font-bold'
                              : 'text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300'
                          }`}
                          title={player.notes || 'Agregar nota táctica'}
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>

                        {/* Star toggle */}
                        <button
                          onClick={() => onToggleStar(player.id)}
                          className={`p-0.5 rounded text-[10px] ${
                            player.star
                              ? 'text-amber-500'
                              : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
                          }`}
                          title="Marcar como prioridad"
                        >
                          <Star
                            className={`w-3 h-3 ${
                              player.star ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>

                        {/* Remove button */}
                        <button
                          onClick={() => onRemoveFavorite(player.id)}
                          className="p-0.5 rounded text-slate-300 dark:text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition"
                          title="Quitar de favoritos"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Card Footer */}
              <div className="relative z-10 p-1 bg-[#f8fafc]/90 dark:bg-slate-800/60 backdrop-blur-xs border-t border-slate-100 dark:border-slate-800 text-center shrink-0">
                <button
                  onClick={() => {
                    setClubPickerModal(teamName);
                    setClubPickerSearch('');
                    setClubPickerPos('ALL');
                  }}
                  className="w-full py-0.5 text-[10px] font-extrabold text-slate-500 dark:text-slate-400 hover:text-[#1b55e2] dark:hover:text-cyan-300 transition flex items-center justify-center gap-0.5"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>Sumar jugador</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. MODAL: QUICK ROSTER PICKER FOR SPECIFIC CLUB */}
      {clubPickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setClubPickerModal(null)}
          />

          <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col z-10 overflow-hidden">
            {/* Modal Header with Club Identity */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <TeamBadge teamName={clubPickerModal} size="md" showName={false} />
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-slate-100">
                    Plantel de {clubPickerModal}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Seleccioná los 3 o 4 futbolistas para tus favoritos
                  </p>
                </div>
              </div>

              <button
                onClick={() => setClubPickerModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Inside Modal */}
            <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-1.5 bg-[#f1f5f9] dark:bg-slate-800 px-2.5 py-1.5 rounded-lg text-xs">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={clubPickerSearch}
                  onChange={e => setClubPickerSearch(e.target.value)}
                  placeholder={`Buscar en ${clubPickerModal}...`}
                  className="w-full bg-transparent outline-none text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="flex items-center gap-1">
                {['ALL', 'ARQ', 'DEF', 'VOL', 'DEL'].map(pos => (
                  <button
                    key={pos}
                    onClick={() => setClubPickerPos(pos)}
                    className={`px-2 py-1 rounded-md text-[10px] font-black transition ${
                      clubPickerPos === pos
                        ? 'bg-[#1b55e2] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            {/* Player list of this Club */}
            <div className="flex-1 overflow-y-auto p-2.5 divide-y divide-slate-100 dark:divide-slate-800 space-y-0.5">
              {clubModalPlayers.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  No se encontraron futbolistas con ese filtro.
                </div>
              ) : (
                clubModalPlayers.map(p => {
                  const isFav = favoriteIds.has(p.id);
                  return (
                    <div
                      key={p.id}
                      className="py-1.5 px-2 hover:bg-blue-50/60 dark:hover:bg-slate-800/80 rounded-lg flex items-center justify-between gap-3 text-xs transition"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PositionBadge position={p.posicion} size="sm" />
                        <span className="font-extrabold text-slate-900 dark:text-slate-100 truncate">
                          {p.nombre}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {p.precio}
                        </span>

                        <button
                          onClick={() => {
                            if (isFav) {
                              onRemoveFavorite(p.id);
                            } else {
                              onAddFavorite(p);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1 transition shadow-xs ${
                            isFav
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 hover:bg-rose-200'
                              : 'bg-[#1b55e2] hover:bg-[#1444b8] text-white'
                          }`}
                        >
                          {isFav ? (
                            <>
                              <X className="w-3.5 h-3.5" />
                              <span>Quitar</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>+ Agregar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                Total en plantel: <strong>{clubModalPlayers.length}</strong>
              </span>
              <button
                onClick={() => setClubPickerModal(null)}
                className="px-4 py-1.5 rounded-lg bg-[#07193b] text-white font-black text-xs hover:bg-slate-800"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: EDIT SCOUTING NOTE */}
      {editingPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setEditingPlayer(null)}
          />

          <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md z-10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PositionBadge position={editingPlayer.posicion} size="sm" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  Nota para {editingPlayer.nombre}
                </h3>
              </div>
              <button
                onClick={() => setEditingPlayer(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Escribí notas tácticas (ej. <em>"Patea penales"</em>, <em>"Titular indiscutido"</em>, <em>"Buen fixture"</em>):
            </p>

            <textarea
              rows={3}
              value={editingNoteText}
              onChange={e => setEditingNoteText(e.target.value)}
              placeholder="Escribí tu observación de scouting..."
              className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 outline-none text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#1b55e2] focus:bg-white"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingPlayer(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onUpdateNotes(editingPlayer.id, editingNoteText);
                  setEditingPlayer(null);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-black bg-[#1b55e2] hover:bg-[#1444b8] text-white shadow-xs"
              >
                Guardar Nota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
