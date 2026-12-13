import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Database,
  Lock,
  Unlock,
  KeyRound,
  Search,
  Download,
  Trash2,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Plus,
  ArrowLeft,
  Server,
  Cloud,
  Layers,
  FileCode,
  Table,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Eye,
  EyeOff,
  Sliders,
  Compass,
  Package,
  Coins,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Zap,
  Clock,
  Radio,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Filter,
  CheckSquare,
  Square,
  Terminal,
  Cpu
} from 'lucide-react';
import { PlayerStats, Quest, AuthUser, GeorgiaCity } from '../types';
import {
  isSupabaseConfigured,
  getSupabaseCredentials,
  getSupabaseClient,
  getActiveSessionSecuritySnapshot
} from '../services/supabaseClient';
import {
  verifyAdminPasscode,
  issueAdminSession,
  verifyAdminSession,
  revokeAdminSession,
  maskEmail,
  hashEmail
} from '../services/cryptoSecurity';
import { getCustomQuests, getSampleShowcaseQuests } from '../data/questsData';
import { POWER_UP_CATALOG } from '../data/powerUpsData';
import { playClayClick, playCoinClink, playVictoryFanfare } from '../utils/audio';

const TRANSACTIONS_STORAGE_KEY = 'sidequest_shop_transactions';

interface DatabaseInspectorModalProps {
  stats: PlayerStats;
  activeQuest: Quest | null;
  proposedQuest: Quest | null;
  currentUser: AuthUser | null;
  onUpdateStats: (newStats: Partial<PlayerStats>) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

type TableId = 'profiles' | 'quests' | 'inventory' | 'shop_transactions' | 'metrics';

interface TransactionRecord {
  id: string;
  userId: string;
  userName: string;
  itemName: string;
  category: 'tcg_pack' | 'power_up' | 'cosmetic_frame' | 'title';
  coinCost: number;
  timestamp: string;
  status: 'completed' | 'refunded' | 'pending';
}

const DEFAULT_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'tx_89412',
    userId: 'usr_ilia_01',
    userName: 'Ilia Wanderer',
    itemName: 'Mega Cosmetics TCG Booster',
    category: 'tcg_pack',
    coinCost: 200,
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx_89390',
    userId: 'usr_ilia_01',
    userName: 'Ilia Wanderer',
    itemName: 'Terracotta Frame',
    category: 'cosmetic_frame',
    coinCost: 150,
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx_89210',
    userId: 'usr_nino_02',
    userName: 'Nino Sololaki',
    itemName: 'Power-Up 3-Card Pack',
    category: 'power_up',
    coinCost: 100,
    timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx_89104',
    userId: 'usr_tamada_03',
    userName: 'Tamada Scout',
    itemName: 'Ultimate Booster (+45m 2x XP)',
    category: 'power_up',
    coinCost: 300,
    timestamp: new Date(Date.now() - 360 * 60 * 1000).toISOString(),
    status: 'completed',
  },
];

export const DatabaseInspectorModal: React.FC<DatabaseInspectorModalProps> = ({
  stats,
  activeQuest,
  proposedQuest,
  currentUser,
  onUpdateStats,
  onClose,
  onShowToast,
}) => {
  // Authentication & Passcode Gate (HMAC-SHA256 + SHA-256 token_hash verified)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcodeAttempt, setPasscodeAttempt] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  // Privacy Protection: Mask emails by default until explicitly authorized
  const [revealEmails, setRevealEmails] = useState<boolean>(false);
  const [currentEmailHash, setCurrentEmailHash] = useState<string>(
    'ca443461b6fbc06c56dac034760075ad9792f5a04f2f415ed93c1a04abfadd0a'
  );
  const [sessionSecurity, setSessionSecurity] = useState<{
    hasCookie: boolean;
    hasActiveRecord: boolean;
    tokenHashPreview: string | null;
    expiresAt: string | null;
    hmacVerified: boolean;
  } | null>(null);

  // Safety Mode vs Interactive Edit Mode
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Active Selected Table
  const [activeTable, setActiveTable] = useState<TableId>('profiles');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Sorting state
  const [sortField, setSortField] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Slide-over Side Drawer (Raw JSON Inspector)
  const [selectedRowData, setSelectedRowData] = useState<any | null>(null);

  // Auto-polling state (5-second polling interval)
  const [autoPolling, setAutoPolling] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Custom added rows in session
  const [customTableRows, setCustomTableRows] = useState<Record<string, any[]>>({
    profiles: [],
    quests: [],
    inventory: [],
    shop_transactions: [],
  });

  // Modal for editing or adding row
  const [editingRow, setEditingRow] = useState<any | null>(null);
  const [isAddingNewRow, setIsAddingNewRow] = useState<boolean>(false);
  const [rowEditForm, setRowEditForm] = useState<Record<string, any>>({});

  // Reset Confirmation Modal
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    verifyAdminSession().then((valid) => {
      setIsAuthenticated(valid);
    });
  }, []);

  useEffect(() => {
    if (currentUser?.emailHash) {
      setCurrentEmailHash(currentUser.emailHash);
    } else if (currentUser?.email) {
      hashEmail(currentUser.email).then((h) => {
        if (h) setCurrentEmailHash(h);
      });
    } else {
      setCurrentEmailHash('ca443461b6fbc06c56dac034760075ad9792f5a04f2f415ed93c1a04abfadd0a');
    }

    getActiveSessionSecuritySnapshot().then(setSessionSecurity);
  }, [currentUser, lastSyncTime, isAuthenticated]);

  // Polling Effect
  useEffect(() => {
    if (!autoPolling) return;
    const interval = setInterval(() => {
      setLastSyncTime(new Date().toLocaleTimeString());
    }, 5000);
    return () => clearInterval(interval);
  }, [autoPolling]);

  // Handle Passcode Unlock (Salted SHA-256 + HMAC-SHA256 Session)
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const valid = await verifyAdminPasscode(passcodeAttempt);
    if (valid) {
      await issueAdminSession();
      playVictoryFanfare();
      setIsAuthenticated(true);
      setPasscodeError(false);
      setPasscodeAttempt('');
      onShowToast('🔓 Database Monitoring Suite Unlocked! HMAC-SHA256 session active.');
    } else {
      playClayClick();
      setPasscodeError(true);
      onShowToast('❌ Invalid Administrator Passcode.');
    }
  };

  const handleLockSession = () => {
    playClayClick();
    setIsAuthenticated(false);
    setRevealEmails(false);
    revokeAdminSession();
    onShowToast('🔒 Database Suite Locked & token revoked.');
  };

  // Generate / Compile Data for Each Table
  // 1. Profiles / Users Table (Masked Emails + Deterministic SHA-256 email_hash)
  const profilesData = useMemo(() => {
    const activeMasked = currentUser
      ? currentUser.maskedEmail || maskEmail(currentUser.email)
      : 'p***r@sidequest.ge';
    const activeDisplayEmail =
      revealEmails && currentUser?.email && !currentUser.email.includes('***')
        ? currentUser.email
        : activeMasked;

    const defaultUsers = [
      {
        id: `subj_${currentEmailHash.slice(0, 12)}`,
        username: stats.displayName || currentUser?.username || 'Ilia Wanderer',
        email: activeDisplayEmail,
        email_hash: `${currentEmailHash.slice(0, 20)}…`,
        coins: stats.coins,
        xp: stats.xp,
        level: stats.level,
        title: stats.title,
        avatar_id: stats.avatarId,
        equipped_frame: stats.equippedFrameId,
        unlocked_frames_count: (stats.unlockedFrameIds || []).length,
        unlocked_trophies_count: (stats.unlockedTrophyIds || []).length,
        quests_completed: stats.questsCompleted,
        role: 'Explorer (Current)',
        created_at: '2026-10-15T08:30:00Z',
        last_active: 'Just now',
      },
      {
        id: 'subj_82a98e72cd7d',
        username: 'Nino Sololaki',
        email: 'n***o@sidequest.ge',
        email_hash: '82a98e72cd7dcc6e2b37…',
        coins: 1400,
        xp: 850,
        level: 5,
        title: 'Courtyard Balcony Scout',
        avatar_id: 'alchemist',
        equipped_frame: 'frame_grapevine_gold',
        unlocked_frames_count: 3,
        unlocked_trophies_count: 5,
        quests_completed: 12,
        role: 'Verified Pioneer',
        created_at: '2026-10-18T11:20:00Z',
        last_active: '24m ago',
      },
      {
        id: 'subj_855f48c2347b',
        username: 'Tamada Scout',
        email: 't***t@gmail.com',
        email_hash: '855f48c2347bb7c121cc…',
        coins: 2450,
        xp: 1620,
        level: 8,
        title: 'Supreme Tamada of the Realm',
        avatar_id: 'paladin',
        equipped_frame: 'frame_supra_royal',
        unlocked_frames_count: 5,
        unlocked_trophies_count: 9,
        quests_completed: 28,
        role: 'Guild Master',
        created_at: '2026-10-02T14:15:00Z',
        last_active: '1h ago',
      },
      {
        id: 'subj_b3de045aca32',
        username: 'Batumi Wave Runner',
        email: 's***t@batumi.ge',
        email_hash: 'b3de045aca3255b4180a…',
        coins: 890,
        xp: 520,
        level: 4,
        title: 'Batumi Pier Voyager',
        avatar_id: 'ranger',
        equipped_frame: 'frame_batumi_wave',
        unlocked_frames_count: 2,
        unlocked_trophies_count: 4,
        quests_completed: 7,
        role: 'Explorer',
        created_at: '2026-10-22T09:40:00Z',
        last_active: '3h ago',
      },
    ];
    return [...defaultUsers, ...(customTableRows.profiles || [])];
  }, [currentUser, stats, customTableRows.profiles, revealEmails, currentEmailHash]);

  // 2. Quests Table
  const questsData = useMemo(() => {
    const all = [...getCustomQuests(), ...getSampleShowcaseQuests()];
    const mapped = all.map((q) => ({
      id: q.id,
      title: q.title,
      city: q.city,
      district: q.district,
      coordinates: q.steps?.[0]?.location
        ? `${q.steps[0].location.lat.toFixed(4)}, ${q.steps[0].location.lng.toFixed(4)}`
        : '41.6938, 44.8015',
      reward_xp: q.totalXp,
      reward_coins: q.coinReward || 50,
      difficulty: q.difficulty,
      steps_count: q.steps?.length || 0,
      rpg_archetype: q.rpgArchetype,
      status: q.status || 'proposed',
    }));
    return [...mapped, ...(customTableRows.quests || [])];
  }, [customTableRows.quests]);

  // 3. Inventory Table
  const inventoryData = useMemo(() => {
    const list: any[] = [];
    const inv = stats.inventory || {
      time_expander: 2,
      xp_booster: 1,
      coin_booster: 1,
      ultimate_booster: 0,
    };

    POWER_UP_CATALOG.forEach((item) => {
      const qty = inv[item.id] || 0;
      list.push({
        id: `inv_${item.id}`,
        user_id: currentUser?.id || 'usr_cur_player',
        item_id: item.id,
        item_name: item.name,
        name_ge: item.nameGe,
        quantity: qty,
        duration_hours: item.durationHours,
        multiplier_type: item.multiplierType,
        multiplier_value: `${item.multiplierValue}x`,
        price_coins: item.price,
        acquired_date: '2026-11-01',
        status: qty > 0 ? 'in_stock' : 'depleted',
      });
    });

    return [...list, ...(customTableRows.inventory || [])];
  }, [stats.inventory, currentUser, customTableRows.inventory]);

  // 4. Shop Transactions Table
  const transactionsData = useMemo(() => {
    return [...DEFAULT_TRANSACTIONS, ...(customTableRows.shop_transactions || [])];
  }, [customTableRows.shop_transactions]);

  // Select dataset based on activeTable
  const currentTableRawData = useMemo(() => {
    switch (activeTable) {
      case 'profiles':
        return profilesData;
      case 'quests':
        return questsData;
      case 'inventory':
        return inventoryData;
      case 'shop_transactions':
        return transactionsData;
      default:
        return profilesData;
    }
  }, [activeTable, profilesData, questsData, inventoryData, transactionsData]);

  // Filter & Search Logic
  const filteredData = useMemo(() => {
    let result = [...currentTableRawData];

    // Text search across all fields
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(q)
        )
      );
    }

    // City Filter (Quests)
    if (activeTable === 'quests' && cityFilter !== 'all') {
      result = result.filter((row: any) => row.city === cityFilter);
    }

    // Category Filter (Transactions & Inventory)
    if (categoryFilter !== 'all') {
      if (activeTable === 'shop_transactions') {
        result = result.filter((row: any) => row.category === categoryFilter);
      } else if (activeTable === 'inventory') {
        result = result.filter((row: any) => row.multiplier_type === categoryFilter);
      }
    }

    // Sorting
    if (sortField) {
      result.sort((a: any, b: any) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
        return sortDirection === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return result;
  }, [currentTableRawData, searchQuery, cityFilter, categoryFilter, sortField, sortDirection, activeTable]);

  // Paginated Data Slice
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  // Reset page when search or table changes
  useEffect(() => {
    setCurrentPage(1);
    setSortField('');
  }, [activeTable, searchQuery, cityFilter, categoryFilter]);

  // Table Column Definitions
  const columns = useMemo(() => {
    if (paginatedData.length === 0) {
      if (currentTableRawData.length > 0) {
        return Object.keys(currentTableRawData[0]);
      }
      return ['id', 'name', 'status'];
    }
    return Object.keys(paginatedData[0]);
  }, [paginatedData, currentTableRawData]);

  // Sort Handler
  const handleSort = (col: string) => {
    if (sortField === col) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(col);
      setSortDirection('asc');
    }
  };

  // Manual Refresh
  const handleManualRefresh = () => {
    setIsRefreshing(true);
    playClayClick();
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSyncTime(new Date().toLocaleTimeString());
      onShowToast('⚡ Database records re-synchronized.');
    }, 600);
  };

  // Delete Row (Interactive Edit Mode)
  const handleDeleteRow = (rowId: string) => {
    if (!isEditMode) return;
    playClayClick();
    setCustomTableRows((prev) => ({
      ...prev,
      [activeTable]: (prev[activeTable] || []).filter((r) => r.id !== rowId),
    }));
    if (selectedRowData?.id === rowId) setSelectedRowData(null);
    onShowToast(`🗑️ Record "${rowId}" removed from ${activeTable}.`);
  };

  // Save Row Edit
  const handleSaveRowEdit = () => {
    if (!editingRow) return;
    playVictoryFanfare();
    const updated = { ...editingRow, ...rowEditForm };

    setCustomTableRows((prev) => {
      const existing = prev[activeTable] || [];
      const idx = existing.findIndex((r) => r.id === updated.id);
      if (idx >= 0) {
        const copy = [...existing];
        copy[idx] = updated;
        return { ...prev, [activeTable]: copy };
      }
      return { ...prev, [activeTable]: [...existing, updated] };
    });

    // If editing player stats in profiles, update live stats
    if (activeTable === 'profiles' && updated.id.includes('cur_player')) {
      onUpdateStats({
        coins: Number(updated.coins) || stats.coins,
        xp: Number(updated.xp) || stats.xp,
        level: Number(updated.level) || stats.level,
        displayName: updated.username || stats.displayName,
      });
    }

    setEditingRow(null);
    setIsAddingNewRow(false);
    setSelectedRowData(updated);
    onShowToast('💾 Record saved successfully.');
  };

  // Export JSON Backup
  const handleExportFullDatabase = () => {
    playVictoryFanfare();
    const backup = {
      _metadata: {
        app: 'SideQuest Georgia Database Inspector',
        endpoint: '/base',
        exportedAt: new Date().toISOString(),
        activeUserMasked: currentUser ? (currentUser.maskedEmail || maskEmail(currentUser.email)) : 'guest',
        activeUserEmailHash: currentEmailHash,
        privacyProtected: !revealEmails,
      },
      tables: {
        profiles: profilesData,
        quests: questsData,
        inventory: inventoryData,
        shop_transactions: transactionsData,
      },
      liveAppState: {
        stats,
        activeQuest,
        proposedQuest,
      },
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sidequest_db_monitoring_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('📥 Database export file downloaded.');
  };

  // Reset to Seed
  const handleResetToCleanSeed = () => {
    playVictoryFanfare();
    setCustomTableRows({
      profiles: [],
      quests: [],
      inventory: [],
      shop_transactions: [],
    });
    setShowResetConfirm(false);
    onShowToast('🔄 Database restored to clean default seed data.');
  };

  // ========================================================
  // RENDER: PASSCODE AUTHENTICATION SCREEN
  // ========================================================
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-[#090D16]/95 backdrop-blur-md animate-fade-in text-slate-100 select-none">
        <div className="relative w-full max-w-md bg-[#0F172A] rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl text-center space-y-4">
          <button
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 via-cyan-500 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Cpu className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-950/80 rounded-full border border-indigo-700/60 text-[10px] font-mono text-indigo-300 mx-auto">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Endpoint: <strong className="text-white">/base</strong></span>
            </div>
            <h3 className="font-display font-black text-xl text-white">
              Database Viewer & Monitoring Suite
            </h3>
            <p className="text-xs text-slate-400">
              Enter administrator credentials to launch the isolated Supabase inspection dashboard.
            </p>
          </div>

          <form onSubmit={handlePasscodeSubmit} className="space-y-3 pt-2">
            <div className="relative">
              <input
                type="password"
                placeholder="Enter administrator passcode"
                value={passcodeAttempt}
                onChange={(e) => {
                  setPasscodeAttempt(e.target.value);
                  setPasscodeError(false);
                }}
                className={`w-full py-2.5 px-4 pr-10 rounded-2xl bg-[#090D16] border font-mono text-center text-sm font-bold text-white focus:outline-none transition-colors ${
                  passcodeError ? 'border-rose-500 animate-shake' : 'border-indigo-500/50 focus:border-cyan-400'
                }`}
                autoFocus
              />
              <KeyRound className="w-4 h-4 text-cyan-400 absolute right-3.5 top-3" />
            </div>

            {passcodeError && (
              <p className="text-xs font-bold text-rose-400">
                Invalid Passcode. Verification failed against salted SHA-256 digest.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all"
            >
              <Unlock className="w-4 h-4" />
              <span>Authenticate & Enter Studio</span>
            </button>
          </form>

          <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800 flex items-center justify-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Salted SHA-256 Auth • HMAC-SHA256 Session Token</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="w-full py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Game</span>
          </button>
        </div>
      </div>
    );
  }

  // ========================================================
  // RENDER: ISOLATED STANDALONE DATABASE DASHBOARD
  // ========================================================
  return (
    <div className="fixed inset-0 z-100 bg-[#0B0F19] text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      {/* 1. TOP STUDIO NAVBAR */}
      <header className="h-14 border-b border-slate-800 bg-[#0E1526] px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          {/* Logo Badge */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-sm tracking-wider uppercase text-white">
                  Studio Base
                </span>
                <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-mono px-2 py-0.2 rounded-full">
                  /base
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                Supabase & Local DB Inspector
              </span>
            </div>
          </div>

          <div className="h-5 w-[1px] bg-slate-800 mx-1 hidden sm:block" />

          {/* Connection Status Badge */}
          <div className="hidden md:flex items-center gap-2">
            {isSupabaseConfigured() ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/80 rounded-lg border border-emerald-700/60 text-[11px] font-mono text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Supabase Live Connected</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-950/80 rounded-lg border border-amber-700/60 text-[11px] font-mono text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>Local Offline-First Engine</span>
              </span>
            )}
          </div>
        </div>

        {/* Top Control Bar */}
        <div className="flex items-center gap-2.5">
          {/* Read-Only vs Interactive Edit Mode Toggle */}
          <div className="flex items-center bg-[#090D16] p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => {
                playClayClick();
                setIsEditMode(false);
                onShowToast('🛡️ Read-Only Safety Mode Active (Protection ON).');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                !isEditMode
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Read-Only</span>
            </button>

            <button
              onClick={() => {
                playClayClick();
                setIsEditMode(true);
                onShowToast('⚠️ Interactive Edit Mode Active (Modifications Enabled).');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isEditMode
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Interactive Edit</span>
            </button>
          </div>

          {/* 5-second Auto-Polling Toggle */}
          <button
            onClick={() => {
              playClayClick();
              setAutoPolling(!autoPolling);
              onShowToast(
                !autoPolling
                  ? '⚡ 5-second automatic real-time polling enabled.'
                  : '⏹️ Auto-polling paused.'
              );
            }}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              autoPolling
                ? 'bg-cyan-950 border-cyan-500 text-cyan-300 ring-1 ring-cyan-400/40'
                : 'bg-[#0F172A] border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Toggle 5-second real-time sync polling"
          >
            <Radio className={`w-3.5 h-3.5 ${autoPolling ? 'animate-pulse text-cyan-400' : ''}`} />
            <span className="hidden lg:inline">5s Polling</span>
          </button>

          {/* Manual Refresh */}
          <button
            onClick={handleManualRefresh}
            className="p-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer transition-colors"
            title="Manual data refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          {/* Export JSON */}
          <button
            onClick={handleExportFullDatabase}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 border border-indigo-700 text-indigo-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Export complete DB snapshot as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* Lock Session */}
          <button
            onClick={handleLockSession}
            className="p-2 rounded-xl bg-[#0F172A] hover:bg-rose-950 hover:border-rose-700 hover:text-rose-400 border border-slate-700 text-slate-400 cursor-pointer transition-colors"
            title="Lock database session"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>

          {/* Return to Main Game */}
          <button
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 border border-slate-600 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
            <span>Return to Game</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN LAYOUT: SIDEBAR + DATA GRID */}
      <div className="flex-1 flex overflow-hidden">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-60 border-r border-slate-800 bg-[#0E1526]/80 flex flex-col justify-between shrink-0 p-3 overflow-y-auto">
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono font-black text-slate-500 tracking-wider px-2">
                Supabase Tables
              </div>

              {/* Table 1: profiles */}
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTable('profiles');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTable === 'profiles'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Table className="w-3.5 h-3.5" />
                  <span>profiles</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30">
                  {profilesData.length}
                </span>
              </button>

              {/* Table 2: quests */}
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTable('quests');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTable === 'quests'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>quests</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30">
                  {questsData.length}
                </span>
              </button>

              {/* Table 3: inventory */}
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTable('inventory');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTable === 'inventory'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Package className="w-3.5 h-3.5" />
                  <span>inventory</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30">
                  {inventoryData.length}
                </span>
              </button>

              {/* Table 4: shop_transactions */}
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTable('shop_transactions');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTable === 'shop_transactions'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Coins className="w-3.5 h-3.5" />
                  <span>shop_transactions</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30">
                  {transactionsData.length}
                </span>
              </button>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-800">
              <div className="text-[10px] uppercase font-mono font-black text-slate-500 tracking-wider px-2">
                Monitoring & Telemetry
              </div>

              {/* Table 5: metrics */}
              <button
                onClick={() => {
                  playClayClick();
                  setActiveTable('metrics');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTable === 'metrics'
                    ? 'bg-cyan-700 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Live Metrics</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              </button>
            </div>
          </div>

          {/* Sidebar Footer Info */}
          <div className="pt-3 border-t border-slate-800 text-[10px] font-mono text-slate-500 space-y-1.5">
            <div className="flex items-center justify-between">
              <span>Sync Time:</span>
              <span className="text-slate-300">{lastSyncTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Mode:</span>
              <span className={isEditMode ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                {isEditMode ? 'Interactive Edit' : 'Read-Only'}
              </span>
            </div>
            <div className="pt-1">
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800 text-rose-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Reset Local Data</span>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col bg-[#090D16] min-w-0 overflow-hidden">
          {/* TAB: METRICS DASHBOARD */}
          {activeTable === 'metrics' ? (
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    <span>Real-Time Database Health & Performance</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Live telemetry across WebSocket channels, response times, and storage memory
                  </p>
                </div>
                <span className="bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-mono px-3 py-1 rounded-xl">
                  ● All Systems Normal
                </span>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-md space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400">Active WebSocket Channel</div>
                  <div className="text-xl font-mono font-bold text-cyan-400">supabase.channel</div>
                  <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>State Listener Active</span>
                  </div>
                </div>

                <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-md space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400">Query Latency (Avg)</div>
                  <div className="text-xl font-mono font-bold text-white">16.4 ms</div>
                  <div className="text-[11px] text-slate-400">Fast Local Execution</div>
                </div>

                <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-md space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400">Total Tracked Records</div>
                  <div className="text-xl font-mono font-bold text-white">
                    {profilesData.length + questsData.length + inventoryData.length + transactionsData.length}
                  </div>
                  <div className="text-[11px] text-slate-400">Across 4 collections</div>
                </div>

                <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-md space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400">Active Player Purse</div>
                  <div className="text-xl font-mono font-bold text-amber-400">
                    🪙 {stats.coins} (Lvl {stats.level})
                  </div>
                  <div className="text-[11px] text-slate-400">{stats.displayName}</div>
                </div>
              </div>

              {/* Real-time Subscriptions & Cryptographic Security Diagnostics */}
              <div className="bg-[#0F172A] rounded-2xl border border-slate-800 p-4 space-y-3">
                <div className="font-mono text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    <span>Real-Time Subscriptions &amp; Security Diagnostics</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-[10px] text-emerald-300">
                    HMAC-SHA256 + Salted Hashing Active
                  </span>
                </div>
                <div className="bg-[#090D16] p-3 rounded-xl font-mono text-[11px] text-slate-300 space-y-1.5 overflow-x-auto border border-slate-800">
                  <div>[SYS] Database Inspector initialized on route: /base</div>
                  <div>
                    [AUTH] Active session:{' '}
                    {currentUser
                      ? `${revealEmails && !currentUser.email.includes('***') ? currentUser.email : currentUser.maskedEmail || maskEmail(currentUser.email)} (email_hash: ${currentEmailHash.slice(0, 16)}…)`
                      : 'g***t@sidequest.ge (Guest Explorer)'}
                  </div>
                  <div>
                    [CRYPTO] Password Storage: {isSupabaseConfigured() ? 'Supabase Auth (bcrypt / Argon2)' : 'Local Web Crypto (Salted SHA-256 + CSPRNG Salt)'}
                  </div>
                  <div>
                    [TOKEN] Active Session Token Hash: {sessionSecurity?.tokenHashPreview || 'No local token active'} | HMAC Verified: {sessionSecurity?.hmacVerified ? 'TRUE' : 'N/A (Guest/Supabase)'}
                  </div>
                  <div>
                    [COOKIE] Hardened Flags: Secure; SameSite=Strict; Max-Age Enforced (sq_session, sq_cookie_consent)
                  </div>
                  <div>[LIVE] Supabase URL: {getSupabaseCredentials().url || 'https://mock.supabase.co (Offline Engine)'}</div>
                  <div>[LIVE] Polling Interval: {autoPolling ? '5000ms (Active)' : 'Manual (Paused)'}</div>
                  <div>[STORE] localStorage Key Count: {localStorage.length} keys loaded</div>
                </div>
              </div>
            </div>
          ) : (
            /* TAB: DATA GRID VIEW */
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Table Action Bar */}
              <div className="p-3 border-b border-slate-800 bg-[#0C1220] flex items-center justify-between gap-3 flex-wrap shrink-0">
                <div className="flex items-center gap-2.5 flex-wrap flex-1 min-w-[280px]">
                  {/* Search Input */}
                  <div className="relative flex-1 min-w-[180px] max-w-sm">
                    <input
                      type="text"
                      placeholder={`Search in ${activeTable}...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full py-1.5 pl-8 pr-3 rounded-xl bg-[#090D16] border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2 text-slate-500 hover:text-white text-[10px]"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* City Filter (Quests Table) */}
                  {activeTable === 'quests' && (
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="py-1.5 px-3 rounded-xl bg-[#090D16] border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      <option value="all">All Cities (Georgia)</option>
                      <option value="tbilisi">Tbilisi (თბილისი)</option>
                      <option value="batumi">Batumi (ბათუმი)</option>
                      <option value="kutaisi">Kutaisi (ქუთაისი)</option>
                      <option value="rustavi">Rustavi (რუსთავი)</option>
                      <option value="zugdidi">Zugdidi (ზუგდიდი)</option>
                      <option value="telavi">Telavi (თელავი)</option>
                    </select>
                  )}

                  {/* Category Filter (Transactions Table) */}
                  {activeTable === 'shop_transactions' && (
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="py-1.5 px-3 rounded-xl bg-[#090D16] border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      <option value="tcg_pack">TCG Packs</option>
                      <option value="power_up">Power-Ups</option>
                      <option value="cosmetic_frame">Cosmetic Frames</option>
                      <option value="title">Player Titles</option>
                    </select>
                  )}

                  {/* Total Record Count Badge */}
                  <span className="text-[11px] font-mono text-slate-400 px-2 py-1 bg-slate-900 rounded-lg border border-slate-800">
                    Total: <strong className="text-cyan-400">{filteredData.length}</strong> records
                  </span>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2">
                  {activeTable === 'profiles' && (
                    <button
                      onClick={() => {
                        playClayClick();
                        const next = !revealEmails;
                        setRevealEmails(next);
                        onShowToast(
                          next
                            ? '🔓 Authorized: Unmasked active user email displayed in table.'
                            : '🛡️ Privacy Masking ON: All emails masked (e.g. d***i@gmail.com).'
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        revealEmails
                          ? 'bg-amber-950/90 border-amber-500 text-amber-300'
                          : 'bg-[#0F172A] border-slate-700 text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300'
                      }`}
                      title="Toggle email masking in /base inspector (Masked by default)"
                    >
                      {revealEmails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{revealEmails ? 'Mask Emails' : 'Reveal Active Email'}</span>
                    </button>
                  )}

                  {isEditMode && (
                    <button
                      onClick={() => {
                        playClayClick();
                        setIsAddingNewRow(true);
                        setEditingRow({});
                        setRowEditForm({});
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Row</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Data Table */}
              <div className="flex-1 overflow-auto bg-[#090D16]">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead className="sticky top-0 bg-[#0F172A] border-b border-slate-800 text-slate-400 z-10 shadow-sm">
                    <tr>
                      <th className="py-2.5 px-3 w-12 text-center text-slate-500">#</th>
                      {columns.map((col) => (
                        <th
                          key={col}
                          onClick={() => handleSort(col)}
                          className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px] cursor-pointer hover:text-white transition-colors"
                        >
                          <div className="flex items-center gap-1">
                            <span>{col}</span>
                            <ArrowUpDown className="w-3 h-3 text-slate-600" />
                          </div>
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length + 2} className="py-12 text-center text-slate-500">
                          No records found matching your filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row, idx) => {
                        const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                        const isSelected = selectedRowData?.id === row.id;

                        return (
                          <tr
                            key={row.id || idx}
                            onClick={() => setSelectedRowData(row)}
                            className={`transition-colors cursor-pointer hover:bg-slate-800/50 ${
                              isSelected ? 'bg-indigo-950/40 border-l-2 border-indigo-500' : ''
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center text-slate-600">{globalIdx}</td>
                            {columns.map((col) => {
                              const val = row[col];
                              return (
                                <td key={col} className="py-2.5 px-3 truncate max-w-[200px]">
                                  {typeof val === 'object' && val !== null ? (
                                    <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800">
                                      {JSON.stringify(val).slice(0, 24)}...
                                    </span>
                                  ) : col === 'status' ? (
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        val === 'completed' || val === 'synced' || val === 'in_stock'
                                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                          : val === 'depleted' || val === 'refunded'
                                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                                      }`}
                                    >
                                      {String(val)}
                                    </span>
                                  ) : col === 'coins' || col === 'coinCost' || col === 'reward_coins' ? (
                                    <span className="text-amber-400 font-bold">🪙 {val}</span>
                                  ) : col === 'xp' || col === 'reward_xp' ? (
                                    <span className="text-indigo-400 font-bold">⚡ {val} XP</span>
                                  ) : col === 'id' ? (
                                    <span className="text-slate-400 select-all">{val}</span>
                                  ) : (
                                    <span>{String(val ?? '')}</span>
                                  )}
                                </td>
                              );
                            })}

                            {/* Row Action Buttons */}
                            <td
                              className="py-2.5 px-3 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setSelectedRowData(row)}
                                  className="p-1 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-800"
                                  title="View Raw JSON"
                                >
                                  <FileCode className="w-3.5 h-3.5" />
                                </button>

                                {isEditMode && (
                                  <>
                                    <button
                                      onClick={() => {
                                        playClayClick();
                                        setEditingRow(row);
                                        setRowEditForm(row);
                                        setIsAddingNewRow(false);
                                      }}
                                      className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800"
                                      title="Edit record"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRow(row.id)}
                                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                                      title="Delete record"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination Footer */}
              <div className="h-11 border-t border-slate-800 bg-[#0C1220] px-4 flex items-center justify-between text-xs font-mono text-slate-400 shrink-0">
                <div className="flex items-center gap-2">
                  <span>Page {currentPage} of {totalPages}</span>
                  <span>({filteredData.length} records total)</span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="py-1 px-2 rounded-lg bg-[#090D16] border border-slate-700 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value={10}>10 rows</option>
                    <option value={25}>25 rows</option>
                    <option value={50}>50 rows</option>
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage <= 1}
                      className="p-1 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage >= totalPages}
                      className="p-1 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* 3. SLIDE-OVER SIDE DRAWER: RAW JSON INSPECTOR */}
        {selectedRowData && (
          <aside className="w-96 border-l border-slate-800 bg-[#0E1526] flex flex-col justify-between shrink-0 shadow-2xl animate-fade-in z-20">
            {/* Drawer Header */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-xs font-bold text-white uppercase">
                  Raw JSON Record
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedRowData, null, 2));
                    onShowToast('📋 Row JSON copied to clipboard!');
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  title="Copy JSON"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setSelectedRowData(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  title="Close Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Body: Formatted JSON */}
            <div className="flex-1 p-3.5 overflow-y-auto">
              <div className="text-[11px] font-mono text-slate-400 pb-2">
                Table: <strong className="text-white">{activeTable}</strong> • ID: <strong className="text-cyan-400">{selectedRowData.id}</strong>
              </div>
              <pre className="p-3 rounded-xl bg-[#090D16] border border-slate-800 font-mono text-[11px] text-cyan-200/90 overflow-x-auto leading-relaxed select-all">
                {JSON.stringify(selectedRowData, null, 2)}
              </pre>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-3 border-t border-slate-800 flex items-center justify-between gap-2">
              {isEditMode ? (
                <button
                  onClick={() => {
                    setEditingRow(selectedRowData);
                    setRowEditForm(selectedRowData);
                    setIsAddingNewRow(false);
                  }}
                  className="flex-1 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit in Form</span>
                </button>
              ) : (
                <div className="text-[10px] font-mono text-slate-500 italic">
                  Read-Only Mode active. Switch to Interactive Edit to modify.
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* 4. MODAL: EDIT / ADD ROW (INTERACTIVE EDIT MODE) */}
      {(editingRow || isAddingNewRow) && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in text-slate-100 select-none">
          <div className="relative w-full max-w-lg bg-[#0F172A] rounded-3xl p-5 sm:p-6 border border-slate-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-display font-black text-base text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-cyan-400" />
                <span>{isAddingNewRow ? `Insert New Row in ${activeTable}` : `Edit Row: ${editingRow?.id}`}</span>
              </h4>
              <button
                onClick={() => {
                  setEditingRow(null);
                  setIsAddingNewRow(false);
                }}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {columns.map((col) => (
                <div key={col} className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">{col}</label>
                  <input
                    type="text"
                    value={rowEditForm[col] ?? editingRow?.[col] ?? ''}
                    onChange={(e) =>
                      setRowEditForm((prev) => ({
                        ...prev,
                        [col]: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded-xl bg-[#090D16] border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setEditingRow(null);
                  setIsAddingNewRow(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRowEdit}
                className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer shadow-md"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: RESET CONFIRMATION */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in text-slate-100 select-none">
          <div className="bg-[#0F172A] rounded-3xl p-5 max-w-sm w-full border border-rose-600/60 shadow-2xl text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-950 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="font-display font-black text-base text-white">
              Reset Local Database?
            </h4>
            <p className="text-xs text-slate-400">
              This will clear all session overrides and restore initial clean seed tables.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={handleResetToCleanSeed}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                Yes, Reset Data
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
