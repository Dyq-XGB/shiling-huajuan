// =========================================================================
// 诗灵画卷 · 独立兑换码配置文件（放置于网站根目录 codes.js）
// 修改本文件后重新上传/推送即可实时更新兑换码，无需改动 index.html！
//
// 字段说明：
//   code:    兑换码（自动忽略大小写，建议全大写+短横线）
//   type:    "egg"（兑换指定宠物蛋） | "candy"（兑换诗韵果） | "quota"（增加普通蛋额度）
//   target:  当 type="egg" 时填宠物线 ID：
//            bulbasaur / charmander / squirtle / pichu / gastly /
//            ralts / larvitar / gible / beldum / eevee
//   amount:  当 type="candy" 或 "quota" 时填数量
//   label:   兑换成功时的提示名称
// =========================================================================
window.REDEEM_CODES = [
  // ---- 10 种复古宝可梦精灵蛋专属兑换码 ----
  { code: "POKE-BULBA-001",  type: "egg",   target: "bulbasaur",  label: "妙蛙种子精灵蛋" },
  { code: "POKE-CHAR-004",   type: "egg",   target: "charmander", label: "小火龙精灵蛋" },
  { code: "POKE-SQUIRT-007", type: "egg",   target: "squirtle",   label: "杰尼龟精灵蛋" },
  { code: "POKE-PICHU-172",  type: "egg",   target: "pichu",      label: "皮丘精灵蛋" },
  { code: "POKE-GASTLY-092", type: "egg",   target: "gastly",     label: "鬼斯精灵蛋" },
  { code: "POKE-RALTS-280",  type: "egg",   target: "ralts",      label: "拉鲁拉丝精灵蛋" },
  { code: "POKE-LARVI-246",  type: "egg",   target: "larvitar",   label: "幼基拉斯精灵蛋" },
  { code: "POKE-GIBLE-443",  type: "egg",   target: "gible",      label: "圆陆鲨精灵蛋" },
  { code: "POKE-BELDUM-374", type: "egg",   target: "beldum",     label: "铁哑铃精灵蛋" },
  { code: "POKE-EEVEE-133",  type: "egg",   target: "eevee",      label: "伊布彩蛋精灵蛋" },

  // ---- 福利补给兑换码（可随时自由新增或修改） ----
  { code: "SHILING-CANDY-100", type: "candy", amount: 100, label: "100 个诗韵果" },
  { code: "SHILING-EGG-1",     type: "quota", amount: 1,   label: "1 颗普通精灵蛋自选额度" }
];
