import React, { useState, useEffect } from 'react';
import {
  PlayerStats,
  Quest,
  QuestStep,
  GeorgiaCity,
  SquadMood,
  StepCategory,
  FrameRarity,
  PowerUpType
} from '../types';
import { CITIES_DATA } from '../data/citiesData';
import {
  getCustomQuests,
  saveCustomQuest,
  deleteCustomQuest,
  getSampleShowcaseQuests,
  generateQuest
} from '../data/questsData';
import {
  getShopPricingConfig,
  saveShopPricingConfig,
  getGachaDropRates,
  saveGachaDropRates,
  resetShopPricingAndDropRates,
  forceRefreshDailyDeals,
  DEFAULT_SHOP_PRICING,
  DEFAULT_GACHA_RATES,
  ShopPricingConfig,
  GachaDropRates
} from '../data/storeData';
import { AVATAR_FRAMES, ALL_PLAYER_TITLES } from '../data/shopData';
import { TROPHY_DEFINITIONS } from '../data/trophiesData';
import { POWER_UP_CATALOG, PowerUpItem } from '../data/powerUpsData';
import {
  ShieldCheck,
  X,
  Lock,
  Unlock,
  KeyRound,
  Coins,
  Sparkles,
  Zap,
  Clock,
  Compass,
  Trophy,
  Package,
  Sliders,
  Database,
  Plus,
  Trash2,
  Edit3,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Search,
  Copy,
  Save,
  Check,
  ArrowLeft
} from 'lucide-react';
import { playClayClick, playVictoryFanfare, playCoinClink } from '../utils/audio';
import {
  verifyAdminPasscode,
  issueAdminSession,
  verifyAdminSession,
  revokeAdminSession
} from '../services/cryptoSecurity';

export interface AdminPanelModalProps {
  stats: PlayerStats;
  activeQuest: Quest | null;
  proposedQuest: Quest | null;
  currentCity: GeorgiaCity;
  onUpdateStats: (newStats: Partial<PlayerStats>) => void;
  onSetActiveQuest: (quest: Quest | null) => void;
  onSetProposedQuest: (quest: Quest | null) => void;
  onForceCompleteQuest: () => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onSwitchCity: (city: GeorgiaCity) => void;
}

type AdminTab = 'sandbox' | 'generator' | 'cms' | 'shop';

const GEORGIA_LANDMARKS = [
  { name: 'Narikala Fortress (Tbilisi)', lat: 41.6881, lng: 44.8085 },
  { name: 'Dry Bridge Flea Market (Tbilisi)', lat: 41.7011, lng: 44.8041 },
  { name: 'Gudiashvili Square (Sololaki, Tbilisi)', lat: 41.6922, lng: 44.8016 },
  { name: 'Sulfur Baths Abanotubani (Tbilisi)', lat: 41.6874, lng: 44.8116 },
  { name: 'Rustaveli Opera (Tbilisi)', lat: 41.7003, lng: 44.7958 },
  { name: 'Batumi Piazza Square', lat: 41.6496, lng: 41.6433 },
  { name: 'Ali & Nino Kinetic Monument (Batumi)', lat: 41.6558, lng: 41.6431 },
  { name: 'Batumi Boulevard Pier', lat: 41.6542, lng: 41.6418 },
  { name: 'Bagrati Cathedral (Kutaisi)', lat: 42.2773, lng: 42.7042 },
  { name: 'Colchis Golden Fountain (Kutaisi)', lat: 42.2715, lng: 42.7055 },
  { name: 'White Bridge on Rioni (Kutaisi)', lat: 42.2702, lng: 42.7014 },
  { name: 'Old Rustavi Metallurgists Park', lat: 41.5489, lng: 44.9924 },
  { name: 'Dadiani Palace (Zugdidi)', lat: 42.5122, lng: 41.8741 },
  { name: 'King Erekle II Palace (Telavi)', lat: 41.9185, lng: 45.4764 },
];

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  stats,
  activeQuest,
  proposedQuest,
  currentCity,
  onUpdateStats,
  onSetActiveQuest,
  onSetProposedQuest,
  onForceCompleteQuest,
  onClose,
  onShowToast,
  onSwitchCity,
}) => {
  // Passcode Auth State (verified asynchronously via HMAC-SHA256 + token_hash)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcodeAttempt, setPasscodeAttempt] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  useEffect(() => {
    verifyAdminSession().then((valid) => {
      setIsAuthenticated(valid);
    });
  }, []);

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('sandbox');

  // Currency & Stat Editor State
  const [customCoins, setCustomCoins] = useState<string>('');
  const [customXp, setCustomXp] = useState<string>('');
  const [targetLevel, setTargetLevel] = useState<number>(stats.level);
  const [customTitleInput, setCustomTitleInput] = useState<string>(stats.title || '');

  // Power-Up Injector Duration
  const [powerUpDurationHours, setPowerUpDurationHours] = useState<number>(6);

  // Quest Generator Tool State
  const [genCity, setGenCity] = useState<GeorgiaCity>(currentCity);
  const [genDistrictId, setGenDistrictId] = useState<string>('');
  const [genMood, setGenMood] = useState<SquadMood>('all');
  const [genDifficulty, setGenDifficulty] = useState<'Easy Breeze' | 'Adventurous' | 'Legendary Dare'>('Adventurous');
  const [genStepsCount, setGenStepsCount] = useState<number>(4);

  // Shop & Drop Rates State
  const [shopPricing, setShopPricing] = useState<ShopPricingConfig>(() => getShopPricingConfig());
  const [gachaRates, setGachaRates] = useState<GachaDropRates>(() => getGachaDropRates());

  // CMS Database State
  const [customQuestsList, setCustomQuestsList] = useState<Quest[]>(() => getCustomQuests());
  const [cmsSearch, setCmsSearch] = useState<string>('');
  const [editingQuestId, setEditingQuestId] = useState<string | null>(null);

  // CMS Quest Editor Form
  const [formCity, setFormCity] = useState<GeorgiaCity>(currentCity);
  const [formDistrict, setFormDistrict] = useState<string>('Sololaki');
  const [formTitle, setFormTitle] = useState<string>('Expedition: Secret Verandas of Sololaki');
  const [formDistrictGe, setFormDistrictGe] = useState<string>('სოლოლაკი');
  const [formSubtitle, setFormSubtitle] = useState<string>('Hidden Art Nouveau courtyards and feline sanctums');
  const [formArchetype, setFormArchetype] = useState<string>('Courtyard Cartographer');
  const [formDifficulty, setFormDifficulty] = useState<'Easy Breeze' | 'Adventurous' | 'Legendary Dare'>('Adventurous');
  const [formTime, setFormTime] = useState<string>('45 - 60 mins');
  const [formBudget, setFormBudget] = useState<string>('< 15 GEL / person');
  const [formSteps, setFormSteps] = useState<QuestStep[]>([
    {
      id: 'step_1',
      category: 'location',
      title: 'Drop In: Gudiashvili Square',
      description: 'Rally your squad under the shaded verandas of Lado Gudiashvili Square.',
      tag: 'Location Drop',
      iconName: 'MapPin',
      completed: false,
      hint: 'Look for the 19th-century blue carved fretwork verandas.',
      loreFact: 'One of the oldest squares in Sololaki, favored by poets and painters.',
      xp: 35,
      location: { lat: 41.6922, lng: 44.8016, label: 'Lado Gudiashvili Square' }
    },
    {
      id: 'step_2',
      category: 'hunt',
      title: 'Seek the Cedar Balcony',
      description: 'Locate the carved wooden balcony with twin guardian equestrian reliefs.',
      tag: 'The Hunt',
      iconName: 'Search',
      completed: false,
      hint: 'Walk towards Asatiani Street.',
      loreFact: 'Craftsmen chiseled protective talismans into home entryways.',
      xp: 40,
      location: { lat: 41.6914, lng: 44.8005, label: 'Asatiani Carved Portal' }
    },
    {
      id: 'step_3',
      category: 'tavern',
      title: 'Lagidze Herbal Soda Savor',
      description: 'Order Tarragon (Tarkhuna) craft soda and flaky khachapuri with the party.',
      tag: 'Tavern Reward',
      iconName: 'Utensils',
      completed: false,
      hint: 'Sip slowly and toast the squad.',
      loreFact: 'Mitrofan Lagidze concocted natural herbal syrups in Kutaisi in 1887.',
      xp: 35,
      location: { lat: 41.6938, lng: 44.8012, label: 'Old City Soda Cellar' }
    }
  ]);

  // Keep targetLevel synchronized when stats change
  useEffect(() => {
    setTargetLevel(stats.level);
    setCustomTitleInput(stats.title || '');
  }, [stats.level, stats.title]);

  // Handle Passcode Submission (Salted SHA-256 verification + HMAC-SHA256 session)
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const valid = await verifyAdminPasscode(passcodeAttempt);
    if (valid) {
      await issueAdminSession();
      playVictoryFanfare();
      setIsAuthenticated(true);
      setPasscodeError(false);
      setPasscodeAttempt('');
      onShowToast('🔓 Admin Panel Unlocked! Signed HMAC-SHA256 session active.');
    } else {
      playClayClick();
      setPasscodeError(true);
      onShowToast('❌ Incorrect administrator passcode.');
    }
  };

  const handleAdminLogout = () => {
    playClayClick();
    setIsAuthenticated(false);
    revokeAdminSession();
    onShowToast('🔒 Admin session locked & token revoked.');
  };

  // ----------------------------------------------------
  // SANDBOX CONTROLS HANDLERS
  // ----------------------------------------------------
  const handleAddCoins = (amount: number) => {
    playCoinClink();
    const newCoins = Math.max(0, (stats.coins || 0) + amount);
    onUpdateStats({ coins: newCoins });
    onShowToast(`${amount > 0 ? '+' : ''}${amount} Coins (${newCoins.toLocaleString()} total)`);
  };

  const handleSetExactCoins = () => {
    const val = parseInt(customCoins, 10);
    if (!isNaN(val) && val >= 0) {
      playCoinClink();
      onUpdateStats({ coins: val });
      onShowToast(`Purse set to ${val.toLocaleString()} Coins!`);
      setCustomCoins('');
    }
  };

  const handleAddXp = (amount: number) => {
    playClayClick();
    const newXp = Math.max(0, (stats.xp || 0) + amount);
    onUpdateStats({ xp: newXp });
    onShowToast(`${amount > 0 ? '+' : ''}${amount} XP (${newXp.toLocaleString()} total)`);
  };

  const handleSetExactXp = () => {
    const val = parseInt(customXp, 10);
    if (!isNaN(val) && val >= 0) {
      playClayClick();
      onUpdateStats({ xp: val });
      onShowToast(`XP set to ${val.toLocaleString()} XP!`);
      setCustomXp('');
    }
  };

  const handleSetLevel = (lvl: number) => {
    playVictoryFanfare();
    const safeLvl = Math.max(1, Math.min(50, lvl));
    onUpdateStats({ level: safeLvl });
    onShowToast(`👑 Player Level set to Level ${safeLvl}!`);
  };

  const handleSetTitle = (titleStr: string) => {
    playClayClick();
    if (!titleStr.trim()) return;
    const unlocked = Array.from(new Set([...(stats.unlockedTitles || []), titleStr]));
    onUpdateStats({ title: titleStr, unlockedTitles: unlocked });
    onShowToast(`🎖️ Title set to: "${titleStr}"`);
  };

  const handleUnlockAllTrophies = () => {
    playVictoryFanfare();
    const allIds = TROPHY_DEFINITIONS.map((t) => t.id);
    onUpdateStats({ unlockedTrophyIds: allIds });
    onShowToast(`🏆 All ${allIds.length} Trophies unlocked in Trophy Cabinet!`);
  };

  const handleResetTrophies = () => {
    playClayClick();
    onUpdateStats({ unlockedTrophyIds: ['lvl_1_kvevri'] });
    onShowToast('Trophy cabinet reset to starter.');
  };

  const handleUnlockAllFrames = () => {
    playVictoryFanfare();
    const allIds = AVATAR_FRAMES.map((f) => f.id);
    onUpdateStats({ unlockedFrameIds: allIds });
    onShowToast(`👑 All ${allIds.length} Avatar Frames unlocked!`);
  };

  const handleResetFrames = () => {
    playClayClick();
    onUpdateStats({
      equippedFrameId: 'frame_terracotta',
      unlockedFrameIds: ['frame_terracotta'],
    });
    onShowToast('Avatar frames reset to starter.');
  };

  const handleUnlockAllTitles = () => {
    playVictoryFanfare();
    const allTitles = ALL_PLAYER_TITLES.map((t) => t.title);
    onUpdateStats({ unlockedTitles: allTitles });
    onShowToast(`🎖️ All ${allTitles.length} Player Titles unlocked!`);
  };

  // Cooldown Tools
  const handleClearPenaltyLockout = () => {
    playVictoryFanfare();
    onUpdateStats({
      cooldownUntil: undefined,
      cooldownReason: undefined,
      abandonedQuestCount: 0,
    });
    onShowToast('⚡ 3-Hour Give-Up Penalty Lockout cleared immediately!');
  };

  const handleSimulateLockout = () => {
    playClayClick();
    const lockout = Date.now() + 3 * 3600 * 1000;
    onUpdateStats({
      cooldownUntil: lockout,
      cooldownReason: 'Admin Sandbox Cooldown Test',
    });
    onShowToast('⏳ Simulated 3-Hour Give-Up Lockout active!');
  };

  // Active Quest Tools
  const handleAdvanceActiveStep = () => {
    if (!activeQuest) {
      onShowToast('No active quest to advance.');
      return;
    }
    const uncompletedIdx = activeQuest.steps.findIndex((s) => !s.completed);
    if (uncompletedIdx === -1) {
      onShowToast('All steps are already completed. Triggering completion...');
      onForceCompleteQuest();
      return;
    }
    playClayClick();
    const updatedSteps = [...activeQuest.steps];
    updatedSteps[uncompletedIdx] = {
      ...updatedSteps[uncompletedIdx],
      completed: true,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updatedQuest: Quest = {
      ...activeQuest,
      steps: updatedSteps,
    };
    onSetActiveQuest(updatedQuest);
    onShowToast(`✅ Completed Step ${uncompletedIdx + 1}: ${updatedSteps[uncompletedIdx].title}`);
  };

  const handleCancelActiveQuest = () => {
    playClayClick();
    onSetActiveQuest(null);
    onShowToast('Active quest cancelled without cooldown penalty.');
  };

  const handleForceAcceptProposed = () => {
    if (!proposedQuest) {
      onShowToast('No proposed quest to accept.');
      return;
    }
    playVictoryFanfare();
    const accepted: Quest = {
      ...proposedQuest,
      status: 'active',
      acceptedAt: Date.now(),
    };
    onSetActiveQuest(accepted);
    onSetProposedQuest(null);
    onShowToast(`⚡ Activated Quest: "${accepted.title}"!`);
  };

  // Power-Up Injector
  const handleInjectPowerUp = (type: PowerUpType, amount: number) => {
    playClayClick();
    const current = stats.inventory?.[type] || 0;
    const updated = {
      ...(stats.inventory || {
        time_expander: 0,
        xp_booster: 0,
        coin_booster: 0,
        ultimate_booster: 0,
      }),
      [type]: current + amount,
    };
    onUpdateStats({ inventory: updated });
    onShowToast(`🎒 Injected +${amount} ${type} into Backpack!`);
  };

  const handleActivateBuffDirectly = (type: PowerUpType, hours: number) => {
    playVictoryFanfare();
    const catalogItem = POWER_UP_CATALOG.find((p) => p.id === type) || POWER_UP_CATALOG[0];
    const newBuff = {
      id: `admin_buff_${Date.now()}_${type}`,
      powerUpType: type,
      name: catalogItem.name,
      emoji: catalogItem.iconEmoji,
      activatedAt: Date.now(),
      expiresAt: Date.now() + hours * 3600 * 1000,
      durationHours: hours,
    };
    const existing = (stats.activeBuffs || []).filter((b) => b.powerUpType !== type);
    onUpdateStats({ activeBuffs: [...existing, newBuff] });
    onShowToast(`⚡ Instant Aura: +${hours}h ${catalogItem.name} activated!`);
  };

  const handleClearAllBuffs = () => {
    playClayClick();
    onUpdateStats({ activeBuffs: [] });
    onShowToast('Cleared all active aura buffs.');
  };

  // ----------------------------------------------------
  // QUEST GENERATOR HANDLER
  // ----------------------------------------------------
  const handleGenerateAdminQuest = (mode: 'proposed' | 'active') => {
    playClayClick();
    const generated = generateQuest({
      city: genCity,
      districtId: genDistrictId || undefined,
      mood: genMood,
      difficulty: genDifficulty,
      stepsCount: genStepsCount,
    });

    if (mode === 'active') {
      const liveQuest: Quest = {
        ...generated,
        status: 'active',
        acceptedAt: Date.now(),
      };
      onSetActiveQuest(liveQuest);
      onSetProposedQuest(null);
      onSwitchCity(genCity);
      onShowToast(`🚀 Spawned & started active quest in ${genCity.toUpperCase()}!`);
    } else {
      onSetProposedQuest(generated);
      onSwitchCity(genCity);
      onShowToast(`📋 Proposed quest spawned for ${genCity.toUpperCase()}!`);
    }
  };

  // ----------------------------------------------------
  // CMS & QUEST DATABASE HANDLERS
  // ----------------------------------------------------
  const handleSaveCmsQuest = (e: React.FormEvent) => {
    e.preventDefault();
    playVictoryFanfare();

    const questId = editingQuestId || 'custom_quest_' + Date.now().toString(36);
    const newQuest: Quest = {
      id: questId,
      city: formCity,
      title: formTitle.trim() || 'Custom SideQuest',
      district: formDistrict.trim() || 'Historic District',
      districtGe: formDistrictGe.trim() || 'ისტორიული უბანი',
      subtitle: formSubtitle.trim() || 'Authentic adventure through Georgian streets',
      rpgArchetype: formArchetype,
      difficulty: formDifficulty,
      estimatedTime: formTime,
      estimatedBudget: formBudget,
      mood: 'all',
      totalXp: formSteps.reduce((sum, s) => sum + (s.xp || 30), 0),
      rerollsUsed: 0,
      maxRerolls: 1,
      status: 'proposed',
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      steps: formSteps.map((s, idx) => ({
        ...s,
        id: `${questId}_step_${idx + 1}`,
        completed: false,
      })),
    };

    saveCustomQuest(newQuest);
    setCustomQuestsList(getCustomQuests());
    setEditingQuestId(null);
    onShowToast(`💾 Saved quest "${newQuest.title}" to Master Database!`);
  };

  const handleEditQuest = (q: Quest) => {
    playClayClick();
    setEditingQuestId(q.id);
    setFormCity(q.city);
    setFormDistrict(q.district);
    setFormDistrictGe(q.districtGe || '');
    setFormTitle(q.title);
    setFormSubtitle(q.subtitle || '');
    setFormArchetype(q.rpgArchetype || 'Courtyard Cartographer');
    setFormDifficulty(q.difficulty);
    setFormTime(q.estimatedTime || '45 - 60 mins');
    setFormBudget(q.estimatedBudget || '< 15 GEL / person');
    setFormSteps(q.steps && q.steps.length > 0 ? q.steps : formSteps);
    setActiveTab('cms');
    onShowToast(`✏️ Editing "${q.title}"`);
  };

  const handleDeleteQuest = (id: string) => {
    playClayClick();
    deleteCustomQuest(id);
    setCustomQuestsList(getCustomQuests());
    if (editingQuestId === id) setEditingQuestId(null);
    onShowToast('🗑️ Quest deleted from custom database.');
  };

  const handleForceSpawnQuest = (q: Quest) => {
    playVictoryFanfare();
    const live: Quest = {
      ...q,
      status: 'active',
      acceptedAt: Date.now(),
      steps: q.steps.map((s) => ({ ...s, completed: false })),
    };
    onSetActiveQuest(live);
    onSetProposedQuest(null);
    onSwitchCity(q.city);
    onShowToast(`🚀 Spawned & started "${q.title}"!`);
  };

  const handleAddStepToForm = () => {
    if (formSteps.length >= 5) {
      onShowToast('Max 5 steps per quest.');
      return;
    }
    playClayClick();
    const newIdx = formSteps.length + 1;
    const newStep: QuestStep = {
      id: `step_${newIdx}`,
      category: 'hunt',
      title: `Step ${newIdx}: Discover Hidden Relic`,
      description: 'Search the neighborhood for a secret Georgian curio or plaque.',
      tag: 'The Hunt',
      iconName: 'Search',
      completed: false,
      hint: 'Ask local merchants or street cats.',
      loreFact: 'Historic Georgian architecture holds century-old artisan markers.',
      xp: 35,
      location: { lat: 41.692, lng: 44.801, label: formDistrict },
    };
    setFormSteps([...formSteps, newStep]);
  };

  const handleRemoveStepFromForm = (idx: number) => {
    if (formSteps.length <= 1) {
      onShowToast('Quest must have at least 1 step.');
      return;
    }
    playClayClick();
    setFormSteps(formSteps.filter((_, i) => i !== idx));
  };

  const handleUpdateStepField = (idx: number, field: keyof QuestStep, val: any) => {
    const updated = [...formSteps];
    updated[idx] = { ...updated[idx], [field]: val };
    setFormSteps(updated);
  };

  // Combined master quest list (built-in samples + user custom)
  const allMasterQuests = [...customQuestsList, ...getSampleShowcaseQuests()];
  const filteredMasterQuests = allMasterQuests.filter((q) => {
    if (!cmsSearch.trim()) return true;
    const term = cmsSearch.toLowerCase();
    return (
      q.title.toLowerCase().includes(term) ||
      q.city.toLowerCase().includes(term) ||
      q.district.toLowerCase().includes(term)
    );
  });

  // ----------------------------------------------------
  // SHOP & DROP RATE TUNER HANDLERS
  // ----------------------------------------------------
  const handleSaveShopPrices = () => {
    playVictoryFanfare();
    saveShopPricingConfig(shopPricing);
    onShowToast('💰 Shop booster pack prices updated & saved!');
  };

  const handleForceRefreshDailyDeals = () => {
    playVictoryFanfare();
    const key = forceRefreshDailyDeals();
    onShowToast(`🔥 Daily Deals force-refreshed with seed: ${key}!`);
  };

  const handleSaveDropRates = () => {
    playVictoryFanfare();
    saveGachaDropRates(gachaRates);
    onShowToast('🎴 Gacha booster drop rates updated & saved!');
  };

  const handleResetShopAndRates = () => {
    playClayClick();
    resetShopPricingAndDropRates();
    setShopPricing(DEFAULT_SHOP_PRICING);
    setGachaRates(DEFAULT_GACHA_RATES);
    onShowToast('Reset shop pricing & drop rates to default balance.');
  };

  // ========================================================
  // RENDER: PASSCODE AUTHENTICATION SCREEN
  // ========================================================
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
        <div className="relative w-full max-w-md bg-[#FFFDF9] rounded-3xl p-6 sm:p-7 border-2 border-amber-400 shadow-2xl clay-card text-center space-y-4">
          <button
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 text-[#3D405B] hover:text-[#E07A5F] rounded-full hover:bg-black/5 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md shadow-[#E07A5F]/20">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-[10px] font-mono text-amber-900 mx-auto">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Endpoint: <strong className="text-[#2B2D42]">/adminpanel</strong></span>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-0.5 rounded-full border border-amber-300">
                Developer & Sandbox Gateway
              </span>
            </div>
            <h3 className="font-display font-black text-xl text-[#2B2D42]">
              SideQuest Admin Panel
            </h3>
            <p className="text-xs text-[#6C757D]">
              Enter the administrator passcode to access developer controls, sandbox cheats, and the quest CMS.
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
                className={`w-full py-2.5 px-4 pr-10 rounded-2xl bg-[#F8F5EE] border-2 font-mono text-center text-sm font-bold text-[#2B2D42] focus:outline-none transition-colors ${
                  passcodeError ? 'border-rose-500 animate-shake' : 'border-[#E07A5F]/40 focus:border-[#E07A5F]'
                }`}
                autoFocus
              />
              <KeyRound className="w-4 h-4 text-amber-600 absolute right-3.5 top-3" />
            </div>

            {passcodeError && (
              <p className="text-xs font-bold text-rose-600">
                Invalid administrator passcode. Verification failed against salted SHA-256 digest.
              </p>
            )}

            <button
              type="submit"
              className="w-full clay-btn-warm py-2.5 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin Controls</span>
            </button>
          </form>

          <div className="text-[10px] text-[#8C92AC] pt-2 border-t border-gray-100 flex items-center justify-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Salted SHA-256 Auth • HMAC-SHA256 Signed Token</span>
          </div>

          <div className="pt-2 flex flex-col gap-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => {
                try {
                  const url = `${window.location.origin}/adminpanel`;
                  navigator.clipboard.writeText(url);
                  onShowToast(`📋 Direct URL copied: ${url}`);
                } catch {
                  onShowToast('📋 Direct URL: /adminpanel');
                }
              }}
              className="text-[11px] text-[#555B6E] hover:text-[#2B2D42] font-semibold flex items-center justify-center gap-1 mx-auto hover:underline cursor-pointer"
            >
              <Copy className="w-3 h-3 text-amber-700" />
              <span>Copy Direct Route Link (/adminpanel)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="w-full py-2 rounded-2xl bg-white border border-[#EFE8DC] text-xs font-bold text-[#555B6E] hover:text-[#2B2D42] hover:bg-[#F8F5EE] shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Player Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // RENDER: FULL ADMIN PANEL & CMS
  // ========================================================
  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-5xl h-[92vh] max-h-[820px] bg-[#F8F5EE] rounded-[32px] border-2 border-amber-400 shadow-2xl p-4 sm:p-6 flex flex-col justify-between clay-card overflow-hidden">
        {/* ======================================================== */}
        {/* ADMIN HEADER */}
        {/* ======================================================== */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EFE8DC] pb-3 shrink-0 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-black text-lg sm:text-xl text-[#2B2D42]">
                  Admin Panel & Content Management System
                </h2>
                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-emerald-300">
                  Authenticated
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#EFE8DC] text-[10px] font-mono text-[#555B6E]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>/adminpanel</span>
                </span>
              </div>
              <p className="text-[11px] text-[#6C757D]">
                Dynamic configuration, live quest overrides, inventory injection & CMS database
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                try {
                  const url = `${window.location.origin}/adminpanel`;
                  navigator.clipboard.writeText(url);
                  onShowToast(`📋 Direct URL copied: ${url}`);
                } catch {
                  onShowToast('📋 Direct URL: /adminpanel');
                }
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#EFE8DC] text-xs font-bold text-[#6C757D] hover:text-[#2B2D42] hidden sm:flex items-center gap-1 shadow-2xs cursor-pointer hover:bg-gray-50 transition-colors"
              title="Copy direct /adminpanel URL"
            >
              <Copy className="w-3.5 h-3.5 text-amber-600" />
              <span>Copy Link</span>
            </button>
            <button
              onClick={() => {
                try {
                  window.location.hash = '#base';
                } catch {}
              }}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800 hover:bg-indigo-100 hidden sm:flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
              title="Inspect Database & State (/base)"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              <span>DB /base</span>
            </button>
            <button
              onClick={handleAdminLogout}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#EFE8DC] text-xs font-bold text-[#6C757D] hover:text-rose-600 flex items-center gap-1 shadow-2xs cursor-pointer hover:bg-rose-50 transition-colors"
              title="Lock Admin Session"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock Session</span>
            </button>
            <button
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold text-[#3D405B] hover:text-[#E07A5F] flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Exit to Dashboard"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit to Dashboard</span>
              <X className="w-4 h-4 sm:hidden" />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* NAVIGATION TABS */}
        {/* ======================================================== */}
        <div className="flex items-center gap-1.5 py-2 border-b border-[#EFE8DC]/80 shrink-0 overflow-x-auto">
          <button
            onClick={() => {
              playClayClick();
              setActiveTab('sandbox');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'sandbox'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-white text-[#6C757D] hover:text-[#2B2D42] border border-[#EFE8DC]'
            }`}
          >
            <span>🎮</span>
            <span>Player & Sandbox</span>
          </button>

          <button
            onClick={() => {
              playClayClick();
              setActiveTab('generator');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'generator'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-white text-[#6C757D] hover:text-[#2B2D42] border border-[#EFE8DC]'
            }`}
          >
            <span>🗺️</span>
            <span>Quest Generator</span>
          </button>

          <button
            onClick={() => {
              playClayClick();
              setActiveTab('cms');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'cms'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-white text-[#6C757D] hover:text-[#2B2D42] border border-[#EFE8DC]'
            }`}
          >
            <span>📝</span>
            <span>Quest CMS & Database</span>
          </button>

          <button
            onClick={() => {
              playClayClick();
              setActiveTab('shop');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'shop'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-white text-[#6C757D] hover:text-[#2B2D42] border border-[#EFE8DC]'
            }`}
          >
            <span>🏪</span>
            <span>Shop & Gacha Drop Rates</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB CONTENTS (SCROLLABLE VERTICAL INTERIOR) */}
        {/* ======================================================== */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
          {/* ==================================================== */}
          {/* TAB 1: PLAYER & SANDBOX CONTROLS */}
          {/* ==================================================== */}
          {activeTab === 'sandbox' && (
            <div className="space-y-4 animate-fade-in">
              {/* Currency & XP Card */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🪙</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Currency & XP Balance Editor
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-black">
                    <span className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                      Coins: {(stats.coins ?? 0).toLocaleString()}
                    </span>
                    <span className="text-purple-800 bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200">
                      XP: {(stats.xp ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Coins quick controls */}
                  <div className="space-y-2 bg-[#F8F5EE] p-3 rounded-2xl border border-[#EFE8DC]">
                    <span className="text-xs font-bold text-[#3D405B] block">Quick Coins Adjustment:</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={() => handleAddCoins(100)} className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-amber-900 border border-amber-200 shadow-2xs hover:bg-amber-50 cursor-pointer">+100</button>
                      <button onClick={() => handleAddCoins(500)} className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-amber-900 border border-amber-200 shadow-2xs hover:bg-amber-50 cursor-pointer">+500</button>
                      <button onClick={() => handleAddCoins(2500)} className="px-2.5 py-1 rounded-xl bg-amber-500 text-xs font-black text-white shadow-2xs hover:bg-amber-600 cursor-pointer">+2,500</button>
                      <button onClick={() => handleAddCoins(10000)} className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-xs font-black text-white shadow-2xs hover:scale-102 cursor-pointer">+10,000</button>
                      <button onClick={() => handleAddCoins(-500)} className="px-2.5 py-1 rounded-xl bg-white text-xs font-bold text-rose-700 border border-rose-200 shadow-2xs hover:bg-rose-50 cursor-pointer">-500</button>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="number"
                        placeholder="Exact coins..."
                        value={customCoins}
                        onChange={(e) => setCustomCoins(e.target.value)}
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white"
                      />
                      <button onClick={handleSetExactCoins} className="px-3 py-1.5 rounded-xl bg-[#2B2D42] text-white text-xs font-bold shrink-0 cursor-pointer hover:bg-[#3D405B]">
                        Set
                      </button>
                    </div>
                  </div>

                  {/* XP quick controls */}
                  <div className="space-y-2 bg-[#F8F5EE] p-3 rounded-2xl border border-[#EFE8DC]">
                    <span className="text-xs font-bold text-[#3D405B] block">Quick XP Adjustment:</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={() => handleAddXp(50)} className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-purple-900 border border-purple-200 shadow-2xs hover:bg-purple-50 cursor-pointer">+50</button>
                      <button onClick={() => handleAddXp(250)} className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-purple-900 border border-purple-200 shadow-2xs hover:bg-purple-50 cursor-pointer">+250</button>
                      <button onClick={() => handleAddXp(1000)} className="px-2.5 py-1 rounded-xl bg-purple-600 text-xs font-black text-white shadow-2xs hover:bg-purple-700 cursor-pointer">+1,000</button>
                      <button onClick={() => handleAddXp(5000)} className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-xs font-black text-white shadow-2xs hover:scale-102 cursor-pointer">+5,000</button>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="number"
                        placeholder="Exact XP..."
                        value={customXp}
                        onChange={(e) => setCustomXp(e.target.value)}
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white"
                      />
                      <button onClick={handleSetExactXp} className="px-3 py-1.5 rounded-xl bg-[#2B2D42] text-white text-xs font-bold shrink-0 cursor-pointer hover:bg-[#3D405B]">
                        Set
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Player Level & Title Editor */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">👑</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Player Level & Title Editor
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                    Current: Level {stats.level ?? 1} • "{stats.title || 'Novice Tbilisi Wanderer'}"
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Level Slider & Presets */}
                  <div className="space-y-2 bg-[#F8F5EE] p-3 rounded-2xl border border-[#EFE8DC]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#3D405B]">Set Player Level:</span>
                      <span className="text-xs font-black text-amber-900 bg-white px-2 py-0.5 rounded-lg border border-amber-300">
                        Level {targetLevel}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={targetLevel}
                      onChange={(e) => setTargetLevel(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[1, 2, 5, 10, 20, 50].map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => handleSetLevel(lvl)}
                          className="px-2 py-1 rounded-lg bg-white text-[11px] font-bold text-[#2B2D42] border border-gray-200 shadow-2xs hover:bg-amber-100 cursor-pointer"
                        >
                          Lvl {lvl}
                        </button>
                      ))}
                      <button
                        onClick={() => handleSetLevel(targetLevel)}
                        className="px-3 py-1 rounded-lg bg-[#E07A5F] text-white text-[11px] font-black cursor-pointer hover:bg-[#D46247]"
                      >
                        Apply Level
                      </button>
                    </div>
                  </div>

                  {/* Title Picker & Custom Input */}
                  <div className="space-y-2 bg-[#F8F5EE] p-3 rounded-2xl border border-[#EFE8DC]">
                    <span className="text-xs font-bold text-[#3D405B] block">Change Adventurer Title:</span>
                    <select
                      value={stats.title}
                      onChange={(e) => handleSetTitle(e.target.value)}
                      className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white cursor-pointer font-bold text-[#2B2D42]"
                    >
                      {ALL_PLAYER_TITLES.map((t) => (
                        <option key={t.id} value={t.title}>
                          {t.title} (Req. Lvl {t.minLevel})
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        placeholder="Custom title..."
                        value={customTitleInput}
                        onChange={(e) => setCustomTitleInput(e.target.value)}
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white"
                      />
                      <button
                        onClick={() => handleSetTitle(customTitleInput)}
                        className="px-3 py-1.5 rounded-xl bg-[#2B2D42] text-white text-xs font-bold shrink-0 cursor-pointer hover:bg-[#3D405B]"
                      >
                        Set Title
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Master Unlock & Reset Grants */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏆</span>
                  <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                    Master Trophies, Frames & Titles Unlock
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <span className="text-xs font-bold text-[#3D405B] block">
                      Trophies ({(stats.unlockedTrophyIds || []).length}/{TROPHY_DEFINITIONS.length})
                    </span>
                    <button
                      onClick={handleUnlockAllTrophies}
                      className="w-full py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Unlock All Trophies</span>
                    </button>
                    <button
                      onClick={handleResetTrophies}
                      className="w-full py-1 px-3 rounded-xl bg-white hover:bg-gray-100 text-[#6C757D] text-[10px] font-bold border border-gray-200 cursor-pointer"
                    >
                      Reset Trophies to Starter
                    </button>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <span className="text-xs font-bold text-[#3D405B] block">
                      Avatar Frames ({(stats.unlockedFrameIds || []).length}/{AVATAR_FRAMES.length})
                    </span>
                    <button
                      onClick={handleUnlockAllFrames}
                      className="w-full py-1.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-xs cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Unlock All Frames</span>
                    </button>
                    <button
                      onClick={handleResetFrames}
                      className="w-full py-1 px-3 rounded-xl bg-white hover:bg-gray-100 text-[#6C757D] text-[10px] font-bold border border-gray-200 cursor-pointer"
                    >
                      Reset Frames to Starter
                    </button>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <span className="text-xs font-bold text-[#3D405B] block">
                      Player Titles ({stats.unlockedTitles?.length || 1})
                    </span>
                    <button
                      onClick={handleUnlockAllTitles}
                      className="w-full py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs cursor-pointer flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Unlock All Titles</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Cooldown & Active Quest Quick Controls */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">⚡</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Quest & Cooldown Overrides
                    </h3>
                  </div>
                  <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    stats.cooldownUntil && stats.cooldownUntil > Date.now()
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}>
                    {stats.cooldownUntil && stats.cooldownUntil > Date.now() ? 'Cooldown Lockout Active' : 'No Cooldown Lockout'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Cooldown buttons */}
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <span className="text-xs font-bold text-[#3D405B] block">Penalty Lockout Overrides:</span>
                    <button
                      onClick={handleClearPenaltyLockout}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Clear 3-Hour Give-Up Penalty Lockout</span>
                    </button>
                    <button
                      onClick={handleSimulateLockout}
                      className="w-full py-1.5 px-3 rounded-xl bg-white hover:bg-amber-50 text-amber-800 text-xs font-bold border border-amber-300 cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Simulate 3-Hour Lockout (Test Countdown)</span>
                    </button>
                  </div>

                  {/* Active quest actions */}
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <span className="text-xs font-bold text-[#3D405B] block">
                      Active Quest: {activeQuest ? `"${activeQuest.title}"` : 'None'}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={onForceCompleteQuest}
                        disabled={!activeQuest}
                        className="py-1.5 px-2 rounded-xl bg-[#E07A5F] hover:bg-[#D46247] text-white text-[11px] font-black shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        ⚡ Complete Quest
                      </button>
                      <button
                        onClick={handleAdvanceActiveStep}
                        disabled={!activeQuest}
                        className="py-1.5 px-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        Advance +1 Step
                      </button>
                      <button
                        onClick={handleCancelActiveQuest}
                        disabled={!activeQuest}
                        className="py-1.5 px-2 rounded-xl bg-white text-rose-700 border border-rose-200 text-[11px] font-bold shadow-2xs hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                      >
                        Cancel Active
                      </button>
                      <button
                        onClick={handleForceAcceptProposed}
                        disabled={!proposedQuest}
                        className="py-1.5 px-2 rounded-xl bg-white text-emerald-800 border border-emerald-300 text-[11px] font-bold shadow-2xs hover:bg-emerald-50 cursor-pointer disabled:opacity-50"
                      >
                        Force-Accept Proposed
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Power-Up Inventory Injector & Buff Trigger */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎒</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Power-Up Inventory Injector & Aura Activator
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#3D405B]">Aura Duration:</span>
                    <select
                      value={powerUpDurationHours}
                      onChange={(e) => setPowerUpDurationHours(parseInt(e.target.value, 10))}
                      className="text-xs py-1 px-2 rounded-xl border border-gray-300 bg-white font-bold"
                    >
                      <option value={1}>1 Hour</option>
                      <option value={6}>6 Hours</option>
                      <option value={12}>12 Hours</option>
                      <option value={24}>24 Hours</option>
                      <option value={72}>72 Hours</option>
                    </select>
                    <button
                      onClick={handleClearAllBuffs}
                      className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold border border-rose-200 cursor-pointer"
                    >
                      Clear Aura
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                  {POWER_UP_CATALOG.map((item) => {
                    const currentCount = stats.inventory?.[item.id] || 0;
                    return (
                      <div key={item.id} className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] flex flex-col justify-between space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{item.iconEmoji}</span>
                          <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                            Owned: {currentCount}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-display font-black text-xs text-[#2B2D42] truncate">{item.name}</h4>
                          <span className="text-[10px] text-[#6C757D] block truncate">{item.nameGe}</span>
                        </div>

                        <div className="flex items-center gap-1 pt-1">
                          <button
                            onClick={() => handleInjectPowerUp(item.id, 1)}
                            className="flex-1 py-1 rounded-lg bg-white hover:bg-amber-50 text-[10px] font-bold border border-gray-200 cursor-pointer"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => handleInjectPowerUp(item.id, 5)}
                            className="flex-1 py-1 rounded-lg bg-white hover:bg-amber-50 text-[10px] font-bold border border-gray-200 cursor-pointer"
                          >
                            +5
                          </button>
                          <button
                            onClick={() => handleInjectPowerUp(item.id, 10)}
                            className="flex-1 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black cursor-pointer"
                          >
                            +10
                          </button>
                        </div>

                        <button
                          onClick={() => handleActivateBuffDirectly(item.id, powerUpDurationHours)}
                          className="w-full py-1.5 rounded-xl bg-[#2B2D42] hover:bg-[#3D405B] text-white text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                        >
                          <Zap className="w-3 h-3 text-amber-400" />
                          <span>Instant Aura (+{powerUpDurationHours}h)</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 2: QUEST GENERATOR TOOLS */}
          {/* ==================================================== */}
          {activeTab === 'generator' && (
            <div className="bg-white p-5 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-4 animate-fade-in">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🗺️</span>
                  <h3 className="font-display font-black text-base text-[#2B2D42]">
                    Force-Generate Live Quest
                  </h3>
                </div>
                <p className="text-xs text-[#6C757D]">
                  Generate tailor-made quests instantly by choosing target Georgian city, neighborhood, mood, difficulty, and step count.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
                {/* City */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#3D405B]">City:</label>
                  <select
                    value={genCity}
                    onChange={(e) => {
                      setGenCity(e.target.value as GeorgiaCity);
                      setGenDistrictId('');
                    }}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                  >
                    <option value="tbilisi">Tbilisi (თბილისი)</option>
                    <option value="batumi">Batumi (ბათუმი)</option>
                    <option value="kutaisi">Kutaisi (ქუთაისი)</option>
                    <option value="rustavi">Rustavi (რუსთავი)</option>
                    <option value="zugdidi">Zugdidi (ზუგდიდი)</option>
                    <option value="telavi">Telavi (თელავი)</option>
                  </select>
                </div>

                {/* District */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#3D405B]">Neighborhood / District:</label>
                  <select
                    value={genDistrictId}
                    onChange={(e) => setGenDistrictId(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                  >
                    <option value="">Any Neighborhood (Random)</option>
                    {(CITIES_DATA[genCity]?.districts || []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.nameGe})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mood */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#3D405B]">Squad Mood / Theme:</label>
                  <select
                    value={genMood}
                    onChange={(e) => setGenMood(e.target.value as SquadMood)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                  >
                    <option value="all">All Moods</option>
                    <option value="chill">Chill & Chat</option>
                    <option value="energy">High Energy</option>
                    <option value="food">Food & Savor</option>
                    <option value="history">Historical Mystery</option>
                    <option value="oddities">Cultural Oddities</option>
                    <option value="nature">Nature & Views</option>
                    <option value="night">Nocturnal Crawl</option>
                  </select>
                </div>

                {/* Difficulty */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#3D405B]">Difficulty Tier:</label>
                  <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value as any)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                  >
                    <option value="Easy Breeze">Easy Breeze (Chill)</option>
                    <option value="Adventurous">Adventurous (Standard)</option>
                    <option value="Legendary Dare">Legendary Dare (Hard)</option>
                  </select>
                </div>

                {/* Steps count */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#3D405B]">Number of Steps:</label>
                    <span className="text-xs font-black text-amber-800">{genStepsCount} Steps</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={genStepsCount}
                    onChange={(e) => setGenStepsCount(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-3 border-t border-gray-100">
                <button
                  onClick={() => handleGenerateAdminQuest('active')}
                  className="clay-btn-warm py-2.5 px-5 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer flex items-center gap-1.5 hover:scale-102 transition-transform"
                >
                  <Play className="w-4 h-4 fill-current text-amber-900" />
                  <span>⚡ Spawn & Start as Active Quest</span>
                </button>

                <button
                  onClick={() => handleGenerateAdminQuest('proposed')}
                  className="px-5 py-2.5 rounded-2xl bg-white border border-[#E07A5F]/40 text-[#E07A5F] hover:bg-amber-50 text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  <span>Set as Proposed Quest</span>
                </button>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 3: CONTENT MANAGEMENT SYSTEM (CMS) & QUEST DATABASE */}
          {/* ==================================================== */}
          {activeTab === 'cms' && (
            <div className="space-y-4 animate-fade-in">
              {/* Quest Creator Form */}
              <div className="bg-white p-5 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">✍️</span>
                    <h3 className="font-display font-black text-base text-[#2B2D42]">
                      {editingQuestId ? `Editing Custom Quest: ${formTitle}` : 'Create New Custom SideQuest'}
                    </h3>
                  </div>
                  {editingQuestId && (
                    <button
                      onClick={() => {
                        setEditingQuestId(null);
                        setFormTitle('New Custom SideQuest');
                      }}
                      className="text-xs text-[#E07A5F] hover:underline cursor-pointer font-bold"
                    >
                      + Reset to Blank
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveCmsQuest} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* City */}
                    <div>
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">City:</label>
                      <select
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value as GeorgiaCity)}
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                      >
                        <option value="tbilisi">Tbilisi</option>
                        <option value="batumi">Batumi</option>
                        <option value="kutaisi">Kutaisi</option>
                        <option value="rustavi">Rustavi</option>
                        <option value="zugdidi">Zugdidi</option>
                        <option value="telavi">Telavi</option>
                      </select>
                    </div>

                    {/* Neighborhood / District */}
                    <div>
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">Neighborhood / District:</label>
                      <input
                        type="text"
                        value={formDistrict}
                        onChange={(e) => setFormDistrict(e.target.value)}
                        placeholder="e.g. Sololaki, Old Batumi, Vera"
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-medium"
                        required
                      />
                    </div>

                    {/* Neighborhood in Georgian */}
                    <div>
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">District (Georgian):</label>
                      <input
                        type="text"
                        value={formDistrictGe}
                        onChange={(e) => setFormDistrictGe(e.target.value)}
                        placeholder="e.g. სოლოლაკი"
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-medium"
                      />
                    </div>

                    {/* Title */}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">Quest Title:</label>
                      <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="e.g. The Secrets of Sololaki"
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold text-[#2B2D42]"
                        required
                      />
                    </div>

                    {/* Difficulty */}
                    <div>
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">Difficulty:</label>
                      <select
                        value={formDifficulty}
                        onChange={(e) => setFormDifficulty(e.target.value as any)}
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white font-bold"
                      >
                        <option value="Easy Breeze">Easy Breeze</option>
                        <option value="Adventurous">Adventurous</option>
                        <option value="Legendary Dare">Legendary Dare</option>
                      </select>
                    </div>

                    {/* Subtitle */}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">Vibe / Subtitle:</label>
                      <input
                        type="text"
                        value={formSubtitle}
                        onChange={(e) => setFormSubtitle(e.target.value)}
                        placeholder="e.g. Cobblestones, carved balconies, and wine cellars"
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white"
                      />
                    </div>

                    {/* Archetype */}
                    <div>
                      <label className="text-xs font-bold text-[#3D405B] block mb-1">RPG Archetype:</label>
                      <input
                        type="text"
                        value={formArchetype}
                        onChange={(e) => setFormArchetype(e.target.value)}
                        placeholder="e.g. Balcony Paladin"
                        className="w-full text-xs py-2 px-3 rounded-xl border border-gray-300 bg-white"
                      />
                    </div>
                  </div>

                  {/* Steps Builder (1 to 5 Steps) */}
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#2B2D42] uppercase tracking-wider">
                        Quest Steps ({formSteps.length}/5 Objectives):
                      </span>
                      {formSteps.length < 5 && (
                        <button
                          type="button"
                          onClick={handleAddStepToForm}
                          className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-black flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Step</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {formSteps.map((step, sIdx) => (
                        <div key={sIdx} className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2 relative">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-[#E07A5F] bg-white px-2 py-0.5 rounded-lg border border-[#E07A5F]/20">
                              Step {sIdx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={step.category}
                                onChange={(e) => handleUpdateStepField(sIdx, 'category', e.target.value as StepCategory)}
                                className="text-[11px] py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                              >
                                <option value="location">Location Drop</option>
                                <option value="hunt">The Hunt</option>
                                <option value="oddity">The Oddity</option>
                                <option value="encounter">Squad Dare</option>
                                <option value="tavern">Tavern Reward</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleRemoveStepFromForm(sIdx)}
                                className="text-gray-400 hover:text-rose-600 p-1 cursor-pointer"
                                title="Remove Step"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => handleUpdateStepField(sIdx, 'title', e.target.value)}
                              placeholder="Step Title"
                              className="w-full text-xs py-1.5 px-2.5 rounded-lg border border-gray-300 bg-white font-bold"
                              required
                            />
                            <input
                              type="text"
                              value={step.hint || ''}
                              onChange={(e) => handleUpdateStepField(sIdx, 'hint', e.target.value)}
                              placeholder="Explorer Hint"
                              className="w-full text-xs py-1.5 px-2.5 rounded-lg border border-gray-300 bg-white text-gray-700"
                            />
                          </div>

                          <textarea
                            value={step.description}
                            onChange={(e) => handleUpdateStepField(sIdx, 'description', e.target.value)}
                            placeholder="Step Action Description"
                            rows={2}
                            className="w-full text-xs py-1.5 px-2.5 rounded-lg border border-gray-300 bg-white"
                            required
                          />

                          {/* Coordinates & Landmark Picker */}
                          <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
                            <span className="font-bold text-[#3D405B]">GPS:</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={step.location?.lat || 41.692}
                              onChange={(e) =>
                                handleUpdateStepField(sIdx, 'location', {
                                  ...(step.location || {}),
                                  lat: parseFloat(e.target.value),
                                })
                              }
                              className="w-24 text-xs py-1 px-2 rounded-lg border border-gray-300 bg-white font-mono"
                              placeholder="Lat"
                            />
                            <input
                              type="number"
                              step="0.0001"
                              value={step.location?.lng || 44.801}
                              onChange={(e) =>
                                handleUpdateStepField(sIdx, 'location', {
                                  ...(step.location || {}),
                                  lng: parseFloat(e.target.value),
                                })
                              }
                              className="w-24 text-xs py-1 px-2 rounded-lg border border-gray-300 bg-white font-mono"
                              placeholder="Lng"
                            />

                            {/* Preset Landmark Picker */}
                            <select
                              onChange={(e) => {
                                const found = GEORGIA_LANDMARKS.find((l) => l.name === e.target.value);
                                if (found) {
                                  handleUpdateStepField(sIdx, 'location', {
                                    lat: found.lat,
                                    lng: found.lng,
                                    label: found.name,
                                  });
                                }
                              }}
                              className="text-[11px] py-1 px-2 rounded-lg border border-gray-300 bg-white"
                            >
                              <option value="">Choose Landmark Preset...</option>
                              {GEORGIA_LANDMARKS.map((l) => (
                                <option key={l.name} value={l.name}>
                                  {l.name}
                                </option>
                              ))}
                            </select>

                            <div className="ml-auto flex items-center gap-1">
                              <span className="font-bold text-purple-700">XP:</span>
                              <input
                                type="number"
                                value={step.xp || 35}
                                onChange={(e) => handleUpdateStepField(sIdx, 'xp', parseInt(e.target.value, 10))}
                                className="w-16 text-xs py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      className="clay-btn-warm py-2.5 px-6 rounded-2xl text-xs font-black text-amber-950 shadow-md cursor-pointer flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editingQuestId ? 'Save Quest Updates' : 'Add Quest to Database'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Master Quest Database List */}
              <div className="bg-white p-5 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-amber-600" />
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Master Quest Database ({filteredMasterQuests.length} Quests)
                    </h3>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Search title, city, district..."
                      value={cmsSearch}
                      onChange={(e) => setCmsSearch(e.target.value)}
                      className="w-full text-xs py-1.5 pl-8 pr-3 rounded-xl border border-gray-300 bg-[#F8F5EE]"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {filteredMasterQuests.map((q) => {
                    const isCustom = customQuestsList.some((cq) => cq.id === q.id);
                    return (
                      <div
                        key={q.id}
                        className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] flex items-center justify-between gap-3 hover:bg-white transition-colors"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-[#2B2D42] truncate">{q.title}</span>
                            <span className="text-[9px] font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.2 rounded-full border border-amber-300">
                              {q.city} • {q.district}
                            </span>
                            <span className="text-[9px] font-bold text-purple-700 bg-purple-50 px-2 py-0.2 rounded-full border border-purple-200">
                              {q.difficulty}
                            </span>
                            {isCustom && (
                              <span className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.2 rounded-full">
                                Custom
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#6C757D] truncate">
                            {q.steps?.length || 0} Steps • {q.totalXp} XP • {q.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleForceSpawnQuest(q)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46247] text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="Spawn & Start Live"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Spawn</span>
                          </button>

                          <button
                            onClick={() => handleEditQuest(q)}
                            className="p-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#3D405B] border border-gray-200 cursor-pointer shadow-2xs"
                            title="Edit in CMS"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {isCustom && (
                            <button
                              onClick={() => handleDeleteQuest(q.id)}
                              className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer shadow-2xs"
                              title="Delete from Database"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 4: SHOP & GACHA DROP RATE TUNER */}
          {/* ==================================================== */}
          {activeTab === 'shop' && (
            <div className="space-y-4 animate-fade-in">
              {/* Daily Deals Controls */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔥</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      24-Hour Daily Deals Controls
                    </h3>
                  </div>
                  <span className="text-xs text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    6 Daily Cards Active
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    onClick={handleForceRefreshDailyDeals}
                    className="clay-btn-warm py-2 px-4 rounded-xl text-xs font-black text-amber-950 shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Force-Refresh Daily Deals Grid Immediately</span>
                  </button>
                </div>
              </div>

              {/* Booster Pack Base Prices */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🪙</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Booster Pack Coin Base Pricing
                    </h3>
                  </div>
                  <button
                    onClick={handleSaveShopPrices}
                    className="px-3.5 py-1.5 rounded-xl bg-[#2B2D42] text-white hover:bg-[#3D405B] text-xs font-black cursor-pointer shadow-xs"
                  >
                    Save Prices
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-1">
                    <span className="text-xs font-bold text-[#3D405B]">Cosmetics Pack Price:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={shopPricing.cosmetics}
                        onChange={(e) =>
                          setShopPricing({ ...shopPricing, cosmetics: Math.max(10, parseInt(e.target.value, 10) || 0) })
                        }
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white font-black text-amber-900"
                      />
                      <span className="text-xs font-bold">Coins</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-1">
                    <span className="text-xs font-bold text-[#3D405B]">Mega Mythic Pack Price:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={shopPricing.mega_cosmetics}
                        onChange={(e) =>
                          setShopPricing({
                            ...shopPricing,
                            mega_cosmetics: Math.max(10, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white font-black text-amber-900"
                      />
                      <span className="text-xs font-bold">Coins</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-1">
                    <span className="text-xs font-bold text-[#3D405B]">Power-Up Pack Price:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={shopPricing.power_up}
                        onChange={(e) =>
                          setShopPricing({ ...shopPricing, power_up: Math.max(10, parseInt(e.target.value, 10) || 0) })
                        }
                        className="w-full text-xs py-1.5 px-3 rounded-xl border border-gray-300 bg-white font-black text-amber-900"
                      />
                      <span className="text-xs font-bold">Coins</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gacha Drop Rates Tuner */}
              <div className="bg-white p-4 rounded-3xl border border-[#EFE8DC] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎴</span>
                    <h3 className="font-display font-black text-sm sm:text-base text-[#2B2D42]">
                      Gacha Booster Drop Rate Tuner (%)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleResetShopAndRates}
                      className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-bold text-[#6C757D] hover:bg-gray-100 cursor-pointer"
                    >
                      Reset Defaults
                    </button>
                    <button
                      onClick={handleSaveDropRates}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 text-xs font-black cursor-pointer shadow-xs"
                    >
                      Save Drop Rates
                    </button>
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  {/* Cosmetics Pack Rates */}
                  <div className="p-3.5 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#2B2D42]">
                        1. Standard Cosmetics Pack Drop Rates:
                      </span>
                      <span className="text-xs font-mono font-bold text-gray-500">
                        Sum: {gachaRates.cosmetics.common + gachaRates.cosmetics.rare + gachaRates.cosmetics.epic + gachaRates.cosmetics.legendary}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-amber-900 block">Common %</label>
                        <input
                          type="number"
                          value={gachaRates.cosmetics.common}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              cosmetics: { ...gachaRates.cosmetics, common: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-blue-900 block">Rare %</label>
                        <input
                          type="number"
                          value={gachaRates.cosmetics.rare}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              cosmetics: { ...gachaRates.cosmetics, rare: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-purple-900 block">Epic %</label>
                        <input
                          type="number"
                          value={gachaRates.cosmetics.epic}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              cosmetics: { ...gachaRates.cosmetics, epic: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-rose-900 block">Legendary %</label>
                        <input
                          type="number"
                          value={gachaRates.cosmetics.legendary}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              cosmetics: { ...gachaRates.cosmetics, legendary: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mega Cosmetics Pack Rates */}
                  <div className="p-3.5 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#2B2D42]">
                        2. Mega Mythic Cosmetics Pack Drop Rates:
                      </span>
                      <span className="text-xs font-mono font-bold text-gray-500">
                        Sum: {gachaRates.mega_cosmetics.common + gachaRates.mega_cosmetics.rare + gachaRates.mega_cosmetics.epic + gachaRates.mega_cosmetics.legendary}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-amber-900 block">Common %</label>
                        <input
                          type="number"
                          value={gachaRates.mega_cosmetics.common}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              mega_cosmetics: { ...gachaRates.mega_cosmetics, common: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-blue-900 block">Rare %</label>
                        <input
                          type="number"
                          value={gachaRates.mega_cosmetics.rare}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              mega_cosmetics: { ...gachaRates.mega_cosmetics, rare: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-purple-900 block">Epic %</label>
                        <input
                          type="number"
                          value={gachaRates.mega_cosmetics.epic}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              mega_cosmetics: { ...gachaRates.mega_cosmetics, epic: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-rose-900 block">Legendary %</label>
                        <input
                          type="number"
                          value={gachaRates.mega_cosmetics.legendary}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              mega_cosmetics: { ...gachaRates.mega_cosmetics, legendary: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Power-Up Pack Rates */}
                  <div className="p-3.5 rounded-2xl bg-[#F8F5EE] border border-[#EFE8DC] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#2B2D42]">
                        3. Power-Up Pack Item Drop Rates:
                      </span>
                      <span className="text-xs font-mono font-bold text-gray-500">
                        Sum: {gachaRates.power_up.time_expander + gachaRates.power_up.xp_booster + gachaRates.power_up.coin_booster + gachaRates.power_up.ultimate_booster}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-cyan-900 block">Time Expander %</label>
                        <input
                          type="number"
                          value={gachaRates.power_up.time_expander}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              power_up: { ...gachaRates.power_up, time_expander: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-orange-900 block">2x XP Booster %</label>
                        <input
                          type="number"
                          value={gachaRates.power_up.xp_booster}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              power_up: { ...gachaRates.power_up, xp_booster: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-amber-900 block">2x Coin Booster %</label>
                        <input
                          type="number"
                          value={gachaRates.power_up.coin_booster}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              power_up: { ...gachaRates.power_up, coin_booster: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-purple-900 block">Ultimate Booster %</label>
                        <input
                          type="number"
                          value={gachaRates.power_up.ultimate_booster}
                          onChange={(e) =>
                            setGachaRates({
                              ...gachaRates,
                              power_up: { ...gachaRates.power_up, ultimate_booster: parseInt(e.target.value, 10) || 0 },
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg border border-gray-300 bg-white font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* FOOTER BAR */}
        {/* ======================================================== */}
        <div className="pt-3 border-t border-[#EFE8DC] flex items-center justify-between text-xs text-[#6C757D] shrink-0">
          <span>Changes automatically persist across reloads in localStorage.</span>
          <button
            onClick={() => {
              playClayClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-[#2B2D42] hover:bg-[#3D405B] text-white font-black cursor-pointer shadow-xs"
          >
            Done & Return to App
          </button>
        </div>
      </div>
    </div>
  );
};
