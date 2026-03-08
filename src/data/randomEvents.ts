import type { Character } from '../types/game'

export interface EventChoice {
  label: string
  effect: (player: Character) => Character
  outcome: string
}

export interface RandomEvent {
  id: string
  title: string
  description: string
  choices: EventChoice[]
}

// 辅助函数
const clampHp = (p: Character, delta: number): Character => ({
  ...p,
  currentHp: Math.max(1, Math.min(p.maxHp, p.currentHp + delta)),
})
const clampMana = (p: Character, delta: number): Character => ({
  ...p,
  currentMana: Math.max(0, Math.min(p.maxMana, p.currentMana + delta)),
})

export const RANDOM_EVENTS: RandomEvent[] = [
  {
    id: 'ice_core',
    title: '千年冰芯',
    description: '林间一块冰晶悬在半空，散着淡蓝色的寒气，周围的草木都结了霜。这种年份的冰芯不多见，但吸收的风险也不小——纯度太高，脆弱的经脉撑不住。',
    choices: [
      {
        label: '强行吸收（魂力 +5，有受伤风险）',
        effect: (p) => {
          if (Math.random() < 0.55) {
            // 成功：魂力提升，转换为速度加成
            return { ...p, speed: p.speed + 8, currentMana: Math.min(p.maxMana, p.currentMana + 30) }
          }
          // 失败：受伤
          return clampHp(p, -Math.floor(p.maxHp * 0.25))
        },
        outcome: Math.random() < 0.55
          ? '寒意顺着经脉走了一圈，竟然没出问题。速度和魂力都有些提升。'
          : '太冷了。冰芯的寒气直冲经脉，人差点冻住，退出来的时候手都在抖。',
      },
      {
        label: '小心试探，只取一丝寒气',
        effect: (p) => ({ ...p, defense: p.defense + 6 }),
        outcome: '浅尝辄止，只引了一线寒气，经脉没受损，防御反而硬了一些。',
      },
      {
        label: '不碰，绕道走',
        effect: (p) => p,
        outcome: '千年冰芯这东西，没把握就别动。转身走了。',
      },
    ],
  },
  {
    id: 'wounded_cub',
    title: '受伤的魂兽幼崽',
    description: '灌木丛里传来低沉的呜咽，扒开叶子一看，是只受了伤的幼崽，腿上有爪印，估计是被同类的大型魂兽欺负了。它看着你，没有逃，眼睛里只有疲惫。',
    choices: [
      {
        label: '给它包扎，顺手留些吃的',
        effect: (p) => clampHp(p, Math.floor(p.maxHp * 0.15)),
        outcome: '幼崽被包扎后蜷在原地，用爪子碰了碰你的手。做了件好事，心情莫名轻松，走路都稳了些。',
      },
      {
        label: '猎杀取魂环（大概率失败）',
        effect: (p) => {
          if (Math.random() < 0.3) {
            return { ...p, attack: p.attack + 10 }
          }
          return clampHp(p, -Math.floor(p.maxHp * 0.15))
        },
        outcome: '受伤的幼崽突然暴起，比想象中难对付，还是吃了点亏。',
      },
      {
        label: '不管，继续赶路',
        effect: (p) => p,
        outcome: '跟魂兽讲什么情谊，大陆上的规则就是弱肉强食，走了。',
      },
    ],
  },
  {
    id: 'hidden_cave',
    title: '隐秘洞府',
    description: '山壁上有一道细缝，被藤蔓遮了大半，里面透出淡淡的灵气波动。这种地方要么是某个老前辈留下的修炼场，要么有魂兽盘踞。进去就是赌一把。',
    choices: [
      {
        label: '进去看看',
        effect: (p) => {
          const roll = Math.random()
          if (roll < 0.4) return { ...p, maxHp: p.maxHp + 60, currentHp: Math.min(p.maxHp + 60, p.currentHp + 60) }
          if (roll < 0.7) return clampHp(p, -Math.floor(p.maxHp * 0.2))
          return { ...p, attack: p.attack + 12, defense: p.defense + 8 }
        },
        outcome: '洞里情况不一，进去了才知道。',
      },
      {
        label: '在入口处感知灵气走向，不进去',
        effect: (p) => ({ ...p, currentMana: Math.min(p.maxMana, p.currentMana + 40) }),
        outcome: '在洞口静坐了一会儿，灵气漫出来，魂力值补了不少。',
      },
      {
        label: '做个记号，下次再说',
        effect: (p) => p,
        outcome: '这次不急，先把位置记下来。只是在这世界里，也没有"下次"这一说。',
      },
    ],
  },
  {
    id: 'wandering_spirit_master',
    title: '落魄魂师',
    description: '路边坐着个老头儿，衣服破了也不管，旁边放着个半空的酒葫芦。他看了你一眼，说了句"年轻人功底还行，要不要切磋"。看气息，是个实力深藏不露的家伙。',
    choices: [
      {
        label: '接受切磋（有胜有负）',
        effect: (p) => {
          if (Math.random() < 0.5) {
            return { ...p, attack: p.attack + 15, speed: p.speed + 5 }
          }
          return clampHp(p, -Math.floor(p.maxHp * 0.3))
        },
        outcome: '切磋总是有收获的，输赢另说。',
      },
      {
        label: '请他指点，不动手',
        effect: (p) => ({ ...p, defense: p.defense + 12 }),
        outcome: '老头说了几句关于防御心法的话，听进去了，防御提升。',
      },
      {
        label: '礼貌拒绝，继续走',
        effect: (p) => p,
        outcome: '老头点点头，没说什么，喝了口酒。',
      },
    ],
  },
  {
    id: 'soul_device_parts',
    title: '废弃魂导器',
    description: '地上散落着几件魂导器零件，外壳有熏黑的痕迹，显然曾经爆炸过。残骸里有几块还能用的魂石，拿走能卖不少钱，但也可能有余能未散，不好说。',
    choices: [
      {
        label: '仔细检查，挑安全的拿',
        effect: (p) => ({ ...p, attack: p.attack + 8, defense: p.defense + 8 }),
        outcome: '找到几块品相不错的魂石，嵌到装备里，攻防都有小幅提升。',
      },
      {
        label: '直接上手翻找',
        effect: (p) => {
          if (Math.random() < 0.4) {
            return clampHp(p, -Math.floor(p.maxHp * 0.2))
          }
          return { ...p, maxMana: p.maxMana + 30, currentMana: Math.min(p.maxMana + 30, p.currentMana + 30) }
        },
        outcome: '有余能的零件乱翻是有点危险的。',
      },
      {
        label: '不管，这东西碰不得',
        effect: (p) => p,
        outcome: '爆炸过的魂导器，留给比你胆大的人吧。',
      },
    ],
  },
  {
    id: 'mysterious_spring',
    title: '灵泉',
    description: '小溪旁有一处泉眼，水色略带金黄，附近的草木都长得格外茂盛。这种泉一般几十年才出现一次，有修复经脉、补充魂力的效果。但量不多，够不够用不好说。',
    choices: [
      {
        label: '喝下去',
        effect: (p) => ({
          ...p,
          currentHp: Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.4)),
          currentMana: Math.min(p.maxMana, p.currentMana + Math.floor(p.maxMana * 0.5)),
        }),
        outcome: '甘甜清凉，喝下去之后整个人舒服了不少，血量和魂力都恢复了一截。',
      },
      {
        label: '用容器带走备用',
        effect: (p) => ({
          ...p,
          currentHp: Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.2)),
          currentMana: Math.min(p.maxMana, p.currentMana + Math.floor(p.maxMana * 0.2)),
        }),
        outcome: '只喝了一小口，其余装进葫芦。效果减半，但省着用。',
      },
    ],
  },
  {
    id: 'ghost_market',
    title: '幽灵集市',
    description: '林子里突然出现了几个摆摊的人，但影子都是错的。其中一个开口：用你一成的血换取力量，要不要？大陆上这种暗交易也不是没有，就是风险得自己扛。',
    choices: [
      {
        label: '交易（损失一成HP，换取攻击提升）',
        effect: (p) => {
          const hpCost = Math.floor(p.maxHp * 0.1)
          return {
            ...p,
            maxHp: p.maxHp - hpCost,
            currentHp: Math.max(1, p.currentHp - hpCost),
            attack: p.attack + 20,
          }
        },
        outcome: '感觉到一阵钻心的痛，但攻击力确实提升了。代价是永久的。',
      },
      {
        label: '换防御',
        effect: (p) => {
          const hpCost = Math.floor(p.maxHp * 0.1)
          return {
            ...p,
            maxHp: p.maxHp - hpCost,
            currentHp: Math.max(1, p.currentHp - hpCost),
            defense: p.defense + 18,
          }
        },
        outcome: '皮肤变得厚实了些，代价是最大HP永久减少。',
      },
      {
        label: '走，不跟这种东西打交道',
        effect: (p) => p,
        outcome: '影子错乱的集市，最好别沾。转身就走，背后风平浪静。',
      },
    ],
  },
  {
    id: 'ancient_stele',
    title: '古碑',
    description: '一块立在荒野里的石碑，上面刻着某种古老的修炼口诀，字迹已经模糊，但还能辨认出大概的意思。研究一会儿，感觉能悟出点什么，但也浪费了不少时间。',
    choices: [
      {
        label: '仔细研读（随机提升一项属性）',
        effect: (p) => {
          const roll = Math.random()
          if (roll < 0.33) return { ...p, attack: p.attack + 18 }
          if (roll < 0.66) return { ...p, defense: p.defense + 15 }
          return { ...p, speed: p.speed + 12 }
        },
        outcome: '读懂了一段，有所收获。',
      },
      {
        label: '拓印下来带走，留着慢慢参悟',
        effect: (p) => clampMana(p, 50),
        outcome: '手边没有纸，用手指描了一遍字形。光是这个动作，就理顺了些乱掉的魂力运转路线。',
      },
      {
        label: '太费时间了，不看了',
        effect: (p) => p,
        outcome: '古碑这东西，懂的人自然懂。走了。',
      },
    ],
  },
]

export function getRandomEvent(): RandomEvent {
  return RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)]
}
