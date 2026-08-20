import React from 'react';
import {
  BookmarkCheck,
  Database,
  Shield,
  BarChart3,
  Sun,
  Moon,
  Menu,
  X,
  Share2,
  Trash2,
  Trophy,
} from 'lucide-react';
import { FavoritePlayer } from '../types';

interface NavbarProps {
  activeTab: 'favorites' | 'players' | 'clubs' | 'stats';
  setActiveTab: (tab: 'favorites' | 'players' | 'clubs' | 'stats') => void;
  favorites: FavoritePlayer[];
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  favorites,
  darkMode,
  setDarkMode,
  isDrawerOpen,
  setIsDrawerOpen,
}) => {
  const navTabs = [
    {
      id: 'favorites' as const,
      label: 'Mis Favoritos (Scouting)',
      badge: favorites.length > 0 ? favorites.length : undefined,
    },
    {
      id: 'players' as const,
      label: 'Base de Jugadores (991)',
    },
    {
      id: 'clubs' as const,
      label: 'Los 30 Clubes',
    },
    {
      id: 'stats' as const,
      label: 'Estadísticas y Valores',
    },
  ];

  return (
    <>
      {/* COMPACT GRAN DT HEADER (Official Style) */}
      <header className="sticky top-0 z-40 bg-[#07193b] text-white border-b border-blue-900/60 shadow-md">
        <div className="max-w-[1920px] mx-auto px-3 sm:px-5 flex items-center justify-between h-12">
          {/* Left: Gran DT Logo & Navigation Tabs */}
          <div className="flex items-center gap-4 sm:gap-8 h-full">
            {/* Logo GRAN DT */}
            <div
              onClick={() => setActiveTab('favorites')}
              className="flex items-center gap-1.5 cursor-pointer select-none group"
            >
              <div className="flex items-baseline font-black tracking-tighter">
                <span className="text-cyan-400 text-sm sm:text-base font-extrabold uppercase tracking-tight">
                  GRAN
                </span>
                <span className="text-white text-lg sm:text-xl font-black italic ml-0.5 group-hover:text-cyan-300 transition-colors">
                  DT
                </span>
              </div>
              <span className="hidden sm:inline-block text-[10px] font-extrabold text-blue-200 bg-blue-900/80 px-2 py-0.5 rounded-full border border-blue-600/40 uppercase tracking-wider">
                Torneo Clausura 2026
              </span>
            </div>

            {/* Desktop Navigation Links with Gran DT Cyan Underline */}
            <nav className="hidden md:flex items-center gap-1 h-full">
              {navTabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-full px-3 text-xs font-bold flex items-center gap-1.5 transition relative border-b-2 ${
                      isActive
                        ? 'border-cyan-400 text-cyan-300 font-black'
                        : 'border-transparent text-slate-300 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span className="bg-cyan-400 text-slate-950 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-black shadow-xs">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Theme Controls & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Dark / Light Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-2.5 py-1 rounded-lg bg-blue-900/60 hover:bg-blue-800 text-slate-200 hover:text-white transition flex items-center gap-1.5 border border-blue-700/40 text-xs font-semibold"
              title={darkMode ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro'}
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline text-[11px]">Tema Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-cyan-300" />
                  <span className="hidden sm:inline text-[11px]">Tema Oscuro</span>
                </>
              )}
            </button>

            {/* Mobile / Quick Menu Button */}
            <button
              onClick={() => setIsDrawerOpen(!isDrawerOpen)}
              className="p-1.5 rounded-lg bg-blue-900/60 text-slate-200 hover:text-white hover:bg-blue-800 transition md:hidden flex items-center"
              title="Menú"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile secondary tab bar */}
        <div className="md:hidden flex items-center border-t border-blue-900/80 bg-[#051430] overflow-x-auto px-2 py-1 gap-1">
          {navTabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition flex items-center gap-1 ${
                  isActive
                    ? 'bg-cyan-400 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="bg-slate-900 text-cyan-300 px-1 rounded-full text-[9px]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* OFF-CANVAS SLIDEOUT DRAWER (Navigation only, No user card) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-150">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Slide-out panel */}
          <div className="relative w-80 max-w-full bg-[#07193b] text-white h-full shadow-2xl z-10 flex flex-col p-5 border-l border-blue-900">
            <div className="flex items-center justify-between pb-4 border-b border-blue-900/70">
              <div className="flex items-center gap-2">
                <span className="text-cyan-400 font-black tracking-tight text-base">GRAN DT</span>
                <span className="text-xs text-blue-200">Clausura 2026</span>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Navigation in Drawer */}
            <div className="py-4 space-y-2 flex-1 overflow-y-auto">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300 block px-2">
                Secciones
              </span>
              {navTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsDrawerOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                    activeTab === tab.id
                      ? 'bg-cyan-500 text-slate-950 font-black'
                      : 'text-slate-200 hover:bg-blue-900/60 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="bg-slate-950/30 px-2 py-0.5 rounded-full text-[10px] font-mono">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}

              <div className="pt-3 px-1">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="w-full py-2.5 px-3 rounded-xl bg-blue-950/80 hover:bg-blue-900 border border-blue-800/80 text-xs font-bold flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-300" />}
                    <span>{darkMode ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro'}</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-900 font-mono text-cyan-300">
                    {darkMode ? 'Oscuro' : 'Claro'}
                  </span>
                </button>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="pt-4 border-t border-blue-900/70 text-[11px] text-blue-200 flex justify-between items-center">
              <span>Torneo Clausura 2026</span>
              <span className="text-cyan-400 font-bold">● AFA Oficial</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
