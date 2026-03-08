import type { StoryChoice } from '../types/game'

export interface StoryLine {
  speaker?: string  // 发言人，无则为旁白
  text: string
}

export interface StoryEvent {
  id: string
  triggerFloor: number  // 在第几层开始时触发
  title: string
  lines: StoryLine[]
  choices?: StoryChoice[]   // 如果有 choices，显示选项按钮而非单一"继续"
}

const STORY_EVENTS: StoryEvent[] = [
  {
    id: 'floor_1_departure',
    triggerFloor: 1,
    title: '独自踏入森林',
    lines: [
      {
        text: '圣魂村外，晨雾还没散。唐三在林边站了一会儿，没有回头。',
      },
      {
        speaker: '唐三',
        text: '小舞说等我回来。那我就得回去。',
      },
      {
        text: '师父叮嘱过：魂兽不可轻敌，哪怕是最弱的幼兽，受了伤才是真正的麻烦。',
      },
      {
        speaker: '唐三',
        text: '唐门的心法还在，手法不能生疏。',
      },
      {
        text: '他攥了攥拳，迈进了林子。',
      },
    ],
    choices: [
      {
        label: '谨慎探索，步步为营',
        outcome: '你放慢了脚步，打量着每一处阴影。这种谨慎让你更加敏锐。',
        effect: (p) => ({ ...p, speed: p.speed + 5, defense: p.defense + 5 }),
      },
      {
        label: '大步向前，不管那么多',
        outcome: '冲进去再说。第一次进森林的勇气，很多人一辈子都学不会。',
        effect: (p) => ({ ...p, attack: p.attack + 10 }),
      },
    ],
  },
  {
    id: 'floor_3_companions',
    triggerFloor: 3,
    title: '同伴的气息',
    lines: [
      {
        text: '这一带的土地比较松软，踩上去有点沉。宁荣荣曾经在这里练过步法，骨子里留了印记。',
      },
      {
        text: '他们各自散开了，去各自该去的地方。奥斯卡去找食材，戴沐白去找更强的对手。',
      },
      {
        speaker: '唐三',
        text: '散了也好，大家都要变强。再聚的时候，不能拖别人后腿。',
      },
      {
        text: '魂力还不到位，没资格停下来感慨。',
      },
    ],
  },
  {
    id: 'floor_5_warning',
    triggerFloor: 5,
    title: '气息变重',
    lines: [
      {
        text: '树冠开始遮光，林子里安静得不对劲。不是那种空旷的静，是什么东西屏住了呼吸的静。',
      },
      {
        text: '幼兽的踪迹消失了，取而代之的是更深的压迫感，像一块石头压着肺。',
      },
      {
        speaker: '唐三',
        text: '前面的不好对付。慢下来，别让对方先发现我。',
      },
      {
        text: '他放慢了步子，手指悄悄摆好了位置。',
      },
    ],
    choices: [
      {
        label: '放慢脚步，蓄势待发',
        outcome: '你调整了呼吸，凝神感知四周。一股内敛的力量在体内积蓄。',
        effect: (p) => ({ ...p, defense: p.defense + 8 }),
      },
      {
        label: '加速突进，先发制人',
        outcome: '速度就是优势。你抢先一步，打乱了对方的节奏。',
        effect: (p) => ({ ...p, speed: p.speed + 8, attack: p.attack + 5 }),
      },
    ],
  },
  {
    id: 'floor_8_abyss',
    triggerFloor: 8,
    title: '深处',
    lines: [
      {
        text: '地面开始渗出凉意，像从下面某个地方漏出来的，不是季节的原因。',
      },
      {
        text: '千年以上的魂兽不会主动现身，但它们知道有人来了。空气里有种东西在变。',
      },
      {
        speaker: '唐三',
        text: '这股压迫感……比上次在破灭之谷外面感觉到的还重。',
      },
      {
        text: '他没有退。退回去还是得再来一次，不如现在就把这关过了。',
      },
    ],
  },
  {
    id: 'floor_10_limit',
    triggerFloor: 10,
    title: '极限',
    lines: [
      {
        text: '魂力已经被榨得差不多了，身上的伤还在发着烫。',
      },
      {
        speaker: '唐三',
        text: '到这里了。比预想中撑得久一点。',
      },
      {
        text: '这不是终点，只是他第一次真切地摸到了自己的边界在哪里。',
      },
      {
        speaker: '唐三',
        text: '知道边界在哪，才能想办法把它往后推。',
      },
      {
        text: '他深吸一口气，握紧了手。',
      },
    ],
  },
  {
    id: 'zone_spirit_forest_complete',
    triggerFloor: -1,  // -1 means triggered programmatically, not by floor
    title: '踏出深林',
    lines: [
      { text: '暗金蜘蛛王倒下的时候，林子里的压迫感突然散了。' },
      { text: '这片森林走了太多次，每次都带着伤出来。这次不同，出来的时候身上有些东西不一样了。' },
      { speaker: '唐三', text: '史莱克学院……师父说过那个地方，说那里有他见过最强的人。' },
      { text: '该往那里走了。' },
    ],
  },
  {
    id: 'zone_shrek_complete',
    triggerFloor: -1,
    title: '离开史莱克',
    lines: [
      { text: '院里的人出来送了一程，没有多说什么。' },
      { speaker: '唐三', text: '唐门……我父亲在那里留下了东西。是时候去找了。' },
      { text: '学院的训练让人脱了一层皮，但骨子里的东西结实了。' },
    ],
  },
  {
    id: 'zone_tang_complete',
    triggerFloor: -1,
    title: '唐门之外',
    lines: [
      { text: '唐门的门关上的声音，在山谷里回响了很久。' },
      { speaker: '唐三', text: '星斗大森林……那里的魂兽是真正的强者。' },
      { text: '手里有了新的东西，但还不够。永远不够，只能继续走。' },
    ],
  },
  {
    id: 'zone_star_complete',
    triggerFloor: -1,
    title: '走出星斗',
    lines: [
      { text: '星斗大森林里见过太多东西，见过了就很难再被轻易动摇。' },
      { speaker: '唐三', text: '海神岛……海神的传承就在那里。不管考验是什么，我都去。' },
      { text: '大洋的气息已经能闻到了。' },
    ],
  },
  {
    id: 'zone_sea_complete',
    triggerFloor: -1,
    title: '海神赐福',
    lines: [
      { text: '海神岛的九考走完了。海水退潮，留下一片安静。' },
      { speaker: '唐三', text: '神界……这个词以前只出现在师父的故事里。' },
      { text: '但既然路通了，就没有不走的理由。' },
    ],
  },
]

export function getZoneStoryById(id: string): StoryEvent | undefined {
  return STORY_EVENTS.find(e => e.id === id)
}

export default STORY_EVENTS
