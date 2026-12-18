export const trees = {
  classic: {
    label: '红金',
    swatch: ['#c32036', '#ffd479', '#0d6146'],
    tips: 5,
    inside: 0.47,
    curves: 7.4,
    green: [0x0a4637, 0x0f5039, 0x176448, 0x135f44, 0x134d36, 0x195845, 0x2a7656, 0x09513e],
    gems: [0xb90d19, 0x87091c, 0xd8161b, 0xc00b27, 0xbc5315, 0xb44d14, 0x970615],
    gifts: [0x045037, 0xffe4bb, 0xc0111d],
    lids: [0x073d33, 0xfff9ef, 0x950e21],
    light: 0xffda83,
    foil: 0xfac060,
    top: [
      0xffe490, 0xd08b22, 0xfff6c7, 0xffb837, 0xe79a24, 0xffdf63, 0xc98118, 0xffed9b, 0xffd24b, 0xfff4af,
    ],
    snow: 0xe2f0fb,
    spread: 1,
  },
  ice: {
    label: '冰晶',
    swatch: ['#51cbfa', '#eeffff', '#3351a9'],
    tips: 8,
    inside: 0.32,
    curves: 5.5,
    green: [0x124966, 0x144870, 0x316d98, 0x2e6b91, 0x103b71, 0x235f90, 0x347798, 0x175684],
    gems: [0x174dbc, 0x282491, 0x1c3d96, 0x046b88, 0x5056b1, 0x145baa, 0x06578f],
    gifts: [0x184474, 0xdde9ff, 0x2854ae],
    lids: [0x113058, 0xf5fcff, 0x193a96],
    light: 0xb7ecff,
    foil: 0xd2eaff,
    top: [0xd4f7ff, 0x729fe9, 0xffffff, 0x8bf7ff, 0x4375bd, 0xcdedff, 0x50aee4, 0xe6faff],
    snow: 0xd3ebff,
    spread: 0.94,
  },
  rose: {
    label: '玫瑰',
    swatch: ['#fb9cac', '#fff3dd', '#932342'],
    tips: 5,
    inside: 0.56,
    curves: 6.25,
    green: [0x6f284d, 0x72324d, 0x85395b, 0x9a3e4b, 0x752335, 0x682646, 0x883458, 0x9d4e5f],
    gems: [0xb00441, 0x7e034d, 0xbc205a, 0xb5031e, 0xc33a39, 0xb04d29, 0x6d1946],
    gifts: [0x8a1844, 0xffebdf, 0xbf1642],
    lids: [0x66133e, 0xfff2ed, 0x8e092c],
    light: 0xffb8c9,
    foil: 0xfca391,
    top: [0xffe5cb, 0xef8471, 0xffd0c6, 0xff927b, 0xd53556, 0xffb781, 0xd45849, 0xffd6ac],
    snow: 0xffd9e9,
    spread: 1.06,
  },
  violet: {
    label: '星紫',
    swatch: ['#b482f8', '#ffe699', '#4a3296'],
    tips: 4,
    inside: 0.36,
    curves: 8.6,
    green: [0x3f2868, 0x402577, 0x6b4094, 0x522e86, 0x392666, 0x452a79, 0x7142ac, 0x443381],
    gems: [0x742278, 0x6120a5, 0xa42350, 0x720698, 0x5a19b1, 0xab5519, 0x4930be],
    gifts: [0x56238a, 0xffeacb, 0x7847a2],
    lids: [0x411b66, 0xfff5df, 0x51248b],
    light: 0xdcb9ff,
    foil: 0xfbc379,
    top: [0xfff1b9, 0xc490ed, 0xe0b1ff, 0x946bda, 0xffdd84, 0xb18cfe, 0xffe79a, 0xc08cff],
    snow: 0xe8deff,
    spread: 0.99,
  },
};
export const skies = {
  forest: { label: '松林', light: '#284c52', edge: '#06161e', horizon: '#112e36', accent: '#ffcf85' },
  aurora: { label: '极光', light: '#145076', edge: '#07142a', horizon: '#153c53', accent: '#84fadd' },
  sunset: { label: '暮霞', light: '#955267', edge: '#231528', horizon: '#ee946f', accent: '#ffcb92' },
  moon: { label: '月湾', light: '#304480', edge: '#090f2a', horizon: '#7188c9', accent: '#c9dbff' },
};
export const defaults = { tree: 'classic', sky: 'forest', stars: true, snow: 1 };
export function getOptions(config = {}, reduced = false) {
  return {
    tree: Object.hasOwn(trees, config.tree) ? config.tree : defaults.tree,
    sky: Object.hasOwn(skies, config.sky) ? config.sky : defaults.sky,
    stars: !reduced && (typeof config.stars === 'boolean' ? config.stars : defaults.stars),
    snow: reduced ? 0 : [0, 1, 2, 3].includes(config.snow) ? config.snow : defaults.snow,
  };
}
export function encodePayload(text, options = defaults) {
  return JSON.stringify({ text, options: getOptions(options) }).replace(/</g, '\\u003c');
}
