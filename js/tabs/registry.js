// Single Source of Truth for All Planner Tabs (IDs, Labels, Icons, Descriptions & Renderers)
import { UI } from '../data/ui-sprites.js';
import { renderOverviewTab } from './overview-tab.js';
import { renderDronesTab } from './drones-tab.js';
import { renderConstructTab } from './construct-tab.js';
import { renderContractsTab } from './contracts-tab.js';
import { renderPetsTab } from './pets-tab.js';
import { renderStargazingTab } from './stargazing-tab.js';
import { renderFishingTab } from './fishing-tab.js';
import { renderArchTab } from './archaeology-tab.js';
import { renderSkillsTab } from './skills-tab.js';
import { renderChallengesTab } from './challenges-tab.js';
import { renderEconomyStatsTab } from './economy-stats-tab.js';

export const TAB_REGISTRY = [
  { id: 'overview', label: 'Overview', icon: UI.btnObelisk, sub: 'Account snapshot, combat check & To-Do list', render: renderOverviewTab, refCard: false },
  { id: 'drones', label: 'Drone Setups', icon: UI.btnDrones, sub: '5 Slot Unlocks, 8 Loadouts & 11 Suits', render: renderDronesTab, refCard: true },
  { id: 'construct', label: 'Construct', icon: UI.btnConstruct, sub: 'World Monuments, 27 Statues & 21 Veins', render: renderConstructTab, refCard: true },
  { id: 'contracts', label: 'Contracts', icon: UI.btnContracts, sub: 'Points Optimizer & W1–W4 Contract Upgrades', render: renderContractsTab, refCard: true },
  { id: 'pets', label: 'Pets', icon: UI.btnPets, sub: '16 Pets, Skins, Quests & Level Caps', render: renderPetsTab, refCard: true },
  { id: 'stargazing', label: 'Stargazing', icon: UI.btnStargazing, sub: '23 Constellations & 30 Black Hole Levels', render: renderStargazingTab, refCard: true },
  { id: 'fishing', label: 'Fishing', icon: UI.btnFishing, sub: 'Docks 1–11, Fish Cards & Tributes', render: renderFishingTab, refCard: true },
  { id: 'arch', label: 'Archaeology', icon: UI.btnArch, sub: '37 Idols across Ascension 0, 1 & 2', render: renderArchTab, refCard: true },
  { id: 'skills', label: 'Skill Tree', icon: UI.btnSkills, sub: '66 Skill Nodes & Obelisk Unlocks', render: renderSkillsTab, refCard: true },
  { id: 'challenges', label: 'Challenges', icon: UI.btnChallenges, sub: 'OB 1–75 Timeline, Divine & W4 Quests', render: renderChallengesTab, refCard: true },
  { id: 'stats', label: 'Stats & JSON', icon: UI.btnStats, sub: 'Economy counters, Item Bag timers & raw JSON', render: renderEconomyStatsTab, refCard: false },
];

export const TAB_MAP = Object.fromEntries(TAB_REGISTRY.map(t => [t.id, t]));
export const VALID_TABS = TAB_REGISTRY.map(t => t.id);
