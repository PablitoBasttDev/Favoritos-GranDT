import React, { useState, useEffect, useMemo } from 'react';
import { ALL_PLAYERS } from './data/players';
import { Player, FavoritePlayer } from './types';
import { Navbar } from './components/Navbar';
import { FavoritesDashboard } from './components/FavoritesDashboard';
import { PlayerExplorer } from './components/PlayerExplorer';
import { ClubExplorer } from './components/ClubExplorer';
import { StatsDashboard } from './components/StatsDashboard';

const FAVORITES_STORAGE_KEY = 'gran_dt_2026_scouting_favorites';
const THEME_KEY = 'gran_dt_theme';

// Initial starter favorites for demo if user opens for first time
const INITIAL_DEMO_FAVORITES: FavoritePlayer[] = [
  {
    id: 1,
    nombre: 'DI MARÍA Ángel',
    equipo: 'Rosario Central',
    posicion: 'VOL',
    precio: '$7.000.000',
    precioNum: 7000000,
    notes: 'Patea penales y tiros libres. Clave para Gran DT.',
    star: true,
  },
  {
    id: 104,
    nombre: 'ALMADA Thiago',
    equipo: 'Vélez Sarsfield',
    posicion: 'VOL',
    precio: '$7.000.000',
    precioNum: 7000000,
    notes: 'Figura estelar, genera goles y asistencias.',
    star: true,
  },
  {
    id: 2,
    nombre: 'MALCORRA Ignacio',
    equipo: 'Rosario Central',
    posicion: 'VOL',
    precio: '$4.500.000',
    precioNum: 4500000,
    notes: 'Excelente pegada en pelota parada.',
    star: false,
  },
  {
    id: 151,
    nombre: 'ARMANDI Guido',
    equipo: 'Sarmiento',
    posicion: 'VOL',
    precio: '$1.200.000',
    precioNum: 1200000,
    notes: 'Muy buen rendimiento en Sarmiento de local.',
    star: false,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'favorites' | 'players' | 'clubs' | 'stats'>('favorites');
  const [selectedClubFilter, setSelectedClubFilter] = useState<string>('');
  const [targetPositionFilter, setTargetPositionFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDark]);

  // Favorites state persisted in localStorage
  const [favorites, setFavorites] = useState<FavoritePlayer[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved favorites:', e);
    }
    return INITIAL_DEMO_FAVORITES;
  });

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Error saving favorites to localStorage:', e);
    }
  }, [favorites]);

  const favoriteIds = useMemo(() => new Set(favorites.map(p => p.id)), [favorites]);
  const starredIds = useMemo(() => new Set(favorites.filter(p => p.star).map(p => p.id)), [favorites]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Add a player to favorites with optional note
  const handleAddFavorite = (player: Player, notes?: string) => {
    if (favoriteIds.has(player.id)) {
      if (notes) {
        handleUpdateNotes(player.id, notes);
        showToast(`Nota actualizada para ${player.nombre}`);
      } else {
        showToast(`${player.nombre} ya está en tus favoritos.`);
      }
      return;
    }

    const newFav: FavoritePlayer = {
      ...player,
      notes: notes || undefined,
      addedAt: Date.now(),
      star: false,
    };

    setFavorites(prev => [newFav, ...prev]);
    showToast(`✓ ${player.nombre} agregado a ${player.equipo}`);
  };

  // Toggle favorite on/off
  const handleToggleFavorite = (player: Player) => {
    if (favoriteIds.has(player.id)) {
      handleRemoveFavorite(player.id);
    } else {
      handleAddFavorite(player);
    }
  };

  // Remove single player from favorites
  const handleRemoveFavorite = (playerId: number) => {
    const playerToRemove = favorites.find(p => p.id === playerId);
    setFavorites(prev => prev.filter(p => p.id !== playerId));
    if (playerToRemove) {
      showToast(`✕ ${playerToRemove.nombre} eliminado de favoritos`);
    }
  };

  // Update scouting note
  const handleUpdateNotes = (playerId: number, notes: string) => {
    setFavorites(prev =>
      prev.map(p => (p.id === playerId ? { ...p, notes: notes || undefined } : p))
    );
    showToast('Nota de scouting guardada');
  };

  // Toggle star / top priority
  const handleToggleStar = (playerId: number) => {
    setFavorites(prev =>
      prev.map(p => (p.id === playerId ? { ...p, star: !p.star } : p))
    );
  };

  // Clear all favorites
  const handleClearAll = () => {
    if (confirm('¿Estás seguro de que querés vaciar toda tu lista de favoritos?')) {
      setFavorites([]);
      showToast('Lista de favoritos reiniciada.');
    }
  };

  // Navigate to database tab with optional club filter
  const handleNavigateToDatabase = (clubName?: string) => {
    if (clubName) {
      setSelectedClubFilter(clubName);
    }
    setActiveTab('players');
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200 pointer-events-none">
          <div className="px-4 py-2.5 rounded-xl bg-[#0d141e]/95 text-white font-bold text-xs shadow-2xl border border-cyan-500/50 flex items-center gap-2">
            <span className="text-cyan-400 font-bold">●</span>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Compact Gran DT Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favorites={favorites}
        darkMode={isDark}
        setDarkMode={setIsDark}
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
      />

      {/* Main Full-Width Content Container (Cards get Maximum Screen Width!) */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-2 sm:px-4 lg:px-5 py-2.5 sm:py-3">
        {activeTab === 'favorites' && (
          <FavoritesDashboard
            favorites={favorites}
            onAddFavorite={handleAddFavorite}
            onRemoveFavorite={handleRemoveFavorite}
            onUpdateNotes={handleUpdateNotes}
            onToggleStar={handleToggleStar}
            onClearAll={handleClearAll}
            onNavigateToDatabase={handleNavigateToDatabase}
          />
        )}

        {activeTab === 'players' && (
          <PlayerExplorer
            players={ALL_PLAYERS}
            favoriteIds={favoriteIds}
            starredIds={starredIds}
            onToggleFavorite={handleToggleFavorite}
            onToggleStar={handleToggleStar}
            selectedClubFilter={selectedClubFilter}
            onClearClubFilter={() => setSelectedClubFilter('')}
            targetPositionFilter={targetPositionFilter}
            onClearTargetPositionFilter={() => setTargetPositionFilter('ALL')}
            onNavigateToFavorites={() => setActiveTab('favorites')}
          />
        )}

        {activeTab === 'clubs' && (
          <ClubExplorer
            onSelectClub={handleNavigateToDatabase}
            favorites={favorites}
          />
        )}

        {activeTab === 'stats' && (
          <StatsDashboard onSelectClub={handleNavigateToDatabase} />
        )}
      </main>
    </div>
  );
}
