import type { Faction } from '../types/game'

export const FACTIONS: Faction[] = [
  {
    id: 'federation',
    name: '联邦政府',
    description: '管着大半个大陆，手里有军队有资源，但管的事儿太多，反而哪里都管不好。',
    icon: '🏛️',
    primaryZoneId: 'tang_sect',
  },
  {
    id: 'shrek_academy',
    name: '史莱克学院',
    description: '万年老字号。招的人少，但招进去的没一个废物。拿过去那批学生的名单，随便翻一翻都是改变过大陆走向的人。',
    icon: '🏫',
    primaryZoneId: 'shrek_academy',
  },
  {
    id: 'tang_sect',
    name: '唐门',
    description: '没有暗器打不穿的防御，没有机关破不了的阵法。这是唐门的信条，不是吹的。',
    icon: '⚙️',
    primaryZoneId: 'tang_sect',
  },
  {
    id: 'holy_spirit_star',
    name: '圣武星',
    description: '星际时代最大的学院势力，跟史莱克是老对头。硬实力不输，就是总觉得自己比史莱克强，这让史莱克的人很烦。',
    icon: '⚡',
    primaryZoneId: 'star_forest',
  },
  {
    id: 'sea_god_island',
    name: '海神岛',
    description: '自成一体，不参与大陆政治。海神的人不出岛，出了岛的就不是海神的人。规矩多，但每一条都有来历。',
    icon: '🌊',
    primaryZoneId: 'sea_god_island',
  },
]

export const getFactionById = (id: string): Faction | undefined =>
  FACTIONS.find(f => f.id === id)
