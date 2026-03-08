import type { Character } from '../types/game'

// ===== NPC 系统类型定义 =====

export interface NpcChoice {
  label: string
  outcome: string
  effect: (player: Character) => Character
  favorGain?: number  // 好感度增加量（5-20）
}

export interface NpcTemplate {
  id: string
  name: string
  icon: string
  zoneId: string
  title: string           // 简短头衔，如"流浪剑客"
  greeting: string        // 初次见面/好感度低时的台词
  warmGreeting?: string   // 好感度≥50时的台词
  choices: NpcChoice[]    // 每次交互的选项（1-3个）
  isFixed?: boolean       // true=区域固定NPC，false=路径随机遭遇NPC
  favorThresholds?: {     // 好感度解锁内容
    level: number         // 好感度阈值
    unlockText: string    // 解锁提示文字
    effect: (player: Character) => Character
  }[]
}

// ===== 魂兽森林 NPC =====

const forestElder: NpcTemplate = {
  id: 'forest_elder',
  name: '荣石',
  icon: '🧓',
  zoneId: 'spirit_forest',
  title: '大师级老猎人',
  greeting: '你是新来修炼的？森林里的魂兽不比外面讲规矩，小心着点。',
  warmGreeting: '又见到你了，越来越稳了。',
  isFixed: true,
  choices: [
    {
      label: '请教猎兽之法',
      outcome: '瞄准脖子，那里的鳞最薄。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 8,
      }),
      favorGain: 10,
    },
    {
      label: '讨要草药',
      outcome: '拿去，别跟别人说是我给的。',
      effect: (player: Character): Character => ({
        ...player,
        currentHp: Math.min(player.maxHp, player.currentHp + 80),
      }),
      favorGain: 5,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '荣石将多年猎兽经验倾囊相授，你的战斗直觉大幅提升。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 15,
        defense: player.defense + 5,
      }),
    },
  ],
}

const wanderingHealer: NpcTemplate = {
  id: 'wandering_healer',
  name: '白须',
  icon: '👴',
  zoneId: 'spirit_forest',
  title: '游方医者',
  greeting: '你看起来伤得不轻，要不要让老夫看看？',
  isFixed: false,
  choices: [
    {
      label: '接受治疗',
      outcome: '伤口合上了，别再蛮干了。',
      effect: (player: Character): Character => ({
        ...player,
        currentHp: Math.min(player.maxHp, player.currentHp + 150),
      }),
    },
    {
      label: '婉拒',
      outcome: '年轻人，腿快比什么都强。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 5,
      }),
    },
  ],
}

// ===== 史莱克学院 NPC =====

const xiaoWu: NpcTemplate = {
  id: 'xiao_wu',
  name: '小舞',
  icon: '🐰',
  zoneId: 'shrek_academy',
  title: '史莱克七怪之一',
  greeting: '唐三还没回来，你先陪我练一会儿？',
  warmGreeting: '每次都能看到你，感觉放心多了。',
  isFixed: true,
  choices: [
    {
      label: '陪她练习',
      outcome: '跟上！跟不上就别说认识我！',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 10,
      }),
      favorGain: 15,
    },
    {
      label: '传授心得',
      outcome: '嗯……你说的有点道理。',
      effect: (player: Character): Character => ({
        ...player,
        defense: player.defense + 6,
      }),
      favorGain: 8,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '小舞对你完全信任，传授了九转回旋的精髓。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 20,
        attack: player.attack + 10,
      }),
    },
  ],
}

const oscarSausage: NpcTemplate = {
  id: 'oscar_sausage',
  name: '奥斯卡',
  icon: '🌭',
  zoneId: 'shrek_academy',
  title: '食物系魂师',
  greeting: '要来一根吗？我最新的配方，效果杠杠的。',
  isFixed: false,
  choices: [
    {
      label: '吃了',
      outcome: '味道怎么样？别骗我，我看得出来。',
      effect: (player: Character): Character => ({
        ...player,
        currentHp: Math.min(player.maxHp, player.currentHp + 120),
      }),
    },
    {
      label: '带走备用',
      outcome: '聪明，留着路上用。',
      // 通过 maxHp 小幅提升模拟"下次战斗开始时回复80HP"的 buff 效果
      effect: (player: Character): Character => ({
        ...player,
        maxHp: player.maxHp + 80,
        currentHp: player.currentHp + 80,
      }),
    },
  ],
}

// ===== 唐门基地 NPC =====

const tangHao: NpcTemplate = {
  id: 'tang_hao',
  name: '唐昊',
  icon: '🔱',
  zoneId: 'tang_sect',
  title: '唐门宗主',
  greeting: '唐门的人，手上要有真本事，嘴上少废话。',
  warmGreeting: '不错，有点唐门的样子了。',
  isFixed: true,
  choices: [
    {
      label: '请教唐门心法',
      outcome: '记住：出手要狠，收手要快。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 12,
      }),
      favorGain: 10,
    },
    {
      label: '修炼暗器',
      outcome: '暗器之道，在于出其不意。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 8,
        attack: player.attack + 5,
      }),
      favorGain: 8,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '唐昊将唐门绝学倾授，你获得了暗器精通。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 20,
        speed: player.speed + 10,
      }),
    },
  ],
}

const ningRongrong: NpcTemplate = {
  id: 'ning_rongrong',
  name: '宁荣荣',
  icon: '👑',
  zoneId: 'tang_sect',
  title: '七宝琉璃塔宗主',
  greeting: '七宝琉璃塔的加持，你要不要试试？',
  isFixed: false,
  choices: [
    {
      label: '接受加持',
      outcome: '第三层光柱，专门强化防御的。',
      effect: (player: Character): Character => ({
        ...player,
        defense: player.defense + 15,
        maxHp: player.maxHp + 60,
        currentHp: Math.min(player.maxHp + 60, player.currentHp + 60),
      }),
    },
    {
      label: '请教辅助之道',
      outcome: '辅助不是软弱，是让队友变得更强。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 6,
      }),
    },
  ],
}

// ===== 星斗大森林 NPC =====

const dragonMaster: NpcTemplate = {
  id: 'dragon_master',
  name: '大师龙',
  icon: '🐲',
  zoneId: 'star_forest',
  title: '星斗大森林守护者',
  greeting: '年轻人，在这片林子里，活下去才是第一位的。',
  warmGreeting: '你每次来都有进步，这很好。',
  isFixed: true,
  choices: [
    {
      label: '接受指导',
      outcome: '魂力是根，其他都是枝叶。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 6,
        defense: player.defense + 6,
        speed: player.speed + 6,
      }),
      favorGain: 12,
    },
    {
      label: '询问林中秘密',
      outcome: '有些地方，去了就出不来。你要想清楚。',
      effect: (player: Character): Character => ({
        ...player,
        maxHp: player.maxHp + 80,
        currentHp: Math.min(player.maxHp + 80, player.currentHp + 80),
      }),
      favorGain: 8,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '大师龙将星斗之力灌注于你，你的潜力得到深度激发。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 15,
        defense: player.defense + 15,
        maxHp: player.maxHp + 150,
        currentHp: Math.min(player.maxHp + 150, player.currentHp + 150),
      }),
    },
  ],
}

const zhuZhuqing: NpcTemplate = {
  id: 'zhu_zhuqing',
  name: '朱竹清',
  icon: '🗡️',
  zoneId: 'star_forest',
  title: '地狱魔猫魂师',
  greeting: '你也来星斗大森林修炼？跟上我。',
  isFixed: false,
  choices: [
    {
      label: '共同修炼',
      outcome: '好，还不算太拖后腿。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 10,
        speed: player.speed + 8,
      }),
    },
    {
      label: '切磋',
      outcome: '认真点，我没有手下留情。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 15,
        // HP不低于1
        currentHp: Math.max(1, player.currentHp - 30),
      }),
    },
  ],
}

// ===== 海神岛 NPC =====

const seaGodPavilionElder: NpcTemplate = {
  id: 'sea_god_pavilion_elder',
  name: '海神阁长老',
  icon: '🌊',
  zoneId: 'sea_god_island',
  title: '海神阁守护长老',
  greeting: '海神的眼睛在看着你，不要让他失望。',
  warmGreeting: '你身上有海神的气息了，继续走下去。',
  isFixed: true,
  choices: [
    {
      label: '求问海神之力',
      outcome: '力量来自于海，归于海。',
      effect: (player: Character): Character => ({
        ...player,
        defense: player.defense + 15,
        maxMana: player.maxMana + 40,
        currentMana: Math.min(player.maxMana + 40, player.currentMana + 40),
      }),
      favorGain: 12,
    },
    {
      label: '聆听海神传说',
      outcome: '海神不是神，是走到最后的人。',
      effect: (player: Character): Character => ({
        ...player,
        maxHp: player.maxHp + 100,
        currentHp: Math.min(player.maxHp + 100, player.currentHp + 100),
      }),
      favorGain: 10,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '长老将海神的传承之力注入你体内，你感受到海洋的磅礴意志。',
      effect: (player: Character): Character => ({
        ...player,
        defense: player.defense + 25,
        maxHp: player.maxHp + 200,
        currentHp: Math.min(player.maxHp + 200, player.currentHp + 200),
        maxMana: player.maxMana + 80,
      }),
    },
  ],
}

const daiMubai: NpcTemplate = {
  id: 'dai_mubai',
  name: '戴沐白',
  icon: '🐯',
  zoneId: 'sea_god_island',
  title: '白虎魂师',
  greeting: '这里不是练功的好地方，但偶尔磨磨也无妨。',
  isFixed: false,
  choices: [
    {
      label: '一起训练',
      outcome: '白虎不死，就要继续战斗。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 12,
        defense: player.defense + 8,
      }),
    },
    {
      label: '讨教经验',
      outcome: '快，比什么都重要。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 10,
      }),
    },
  ],
}

// ===== 神界试炼 NPC =====

const godRealmGuide: NpcTemplate = {
  id: 'god_realm_guide',
  name: '神界引路者',
  icon: '⭐',
  zoneId: 'god_realm_trial',
  title: '神界守门人',
  greeting: '能走到这里，已经是万中无一了。',
  warmGreeting: '神界认可了你，继续。',
  isFixed: true,
  choices: [
    {
      label: '接受神力洗礼',
      outcome: '神力不是赐予，是你本来就该有的。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 10,
        defense: player.defense + 10,
        speed: player.speed + 10,
      }),
      favorGain: 15,
    },
    {
      label: '询问神界秘辛',
      outcome: '神界的规则只有一条：活着才有可能。',
      effect: (player: Character): Character => ({
        ...player,
        maxHp: player.maxHp + 120,
        currentHp: Math.min(player.maxHp + 120, player.currentHp + 120),
        attack: player.attack + 8,
      }),
      favorGain: 10,
    },
  ],
  favorThresholds: [
    {
      level: 50,
      unlockText: '引路者将神界终极奥义传授给你，你已触及神之门槛。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 30,
        defense: player.defense + 20,
        speed: player.speed + 15,
        maxHp: player.maxHp + 250,
        currentHp: Math.min(player.maxHp + 250, player.currentHp + 250),
      }),
    },
  ],
}

const seaGodDouluo: NpcTemplate = {
  id: 'sea_god_douluo',
  name: '海神斗罗',
  icon: '🔱',
  zoneId: 'god_realm_trial',
  title: '九级神位持有者',
  greeting: '连神界都走到了，你的路比大多数人长得多。',
  isFixed: false,
  choices: [
    {
      label: '接受传承',
      outcome: '拿去，别浪费了。',
      effect: (player: Character): Character => ({
        ...player,
        attack: player.attack + 20,
        defense: player.defense + 15,
      }),
    },
    {
      label: '请求点化',
      outcome: '快的人，总能找到出路。',
      effect: (player: Character): Character => ({
        ...player,
        speed: player.speed + 15,
        maxHp: player.maxHp + 150,
        currentHp: Math.min(player.maxHp + 150, player.currentHp + 150),
      }),
    },
  ],
}

// ===== 导出 =====

export const NPCS: NpcTemplate[] = [
  forestElder,
  wanderingHealer,
  xiaoWu,
  oscarSausage,
  tangHao,
  ningRongrong,
  dragonMaster,
  zhuZhuqing,
  seaGodPavilionElder,
  daiMubai,
  godRealmGuide,
  seaGodDouluo,
]

export const FIXED_ZONE_NPCS: Record<string, NpcTemplate> = {
  spirit_forest: forestElder,
  shrek_academy: xiaoWu,
  tang_sect: tangHao,
  star_forest: dragonMaster,
  sea_god_island: seaGodPavilionElder,
  god_realm_trial: godRealmGuide,
}

export const PATH_NPCS: Record<string, NpcTemplate[]> = {
  spirit_forest: [wanderingHealer],
  shrek_academy: [oscarSausage],
  tang_sect: [ningRongrong],
  star_forest: [zhuZhuqing],
  sea_god_island: [daiMubai],
  god_realm_trial: [seaGodDouluo],
}

export function getFixedNpc(zoneId: string): NpcTemplate | undefined {
  return FIXED_ZONE_NPCS[zoneId]
}

export function getPathNpc(zoneId: string): NpcTemplate | undefined {
  const pool = PATH_NPCS[zoneId] ?? []
  if (pool.length === 0) return undefined
  return pool[Math.floor(Math.random() * pool.length)]
}
