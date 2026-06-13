export const I2V_FILTER_GROUPS = [
  { key: "all", label: "全部" },
  { key: "专业运镜", label: "专业运镜" },
  { key: "景别构图", label: "景别构图" },
  { key: "机位角度", label: "机位角度" },
  { key: "武术-太极", label: "太极" },
  { key: "武术-长拳", label: "长拳" },
  { key: "武术-南拳", label: "南拳" },
  { key: "武术-咏春", label: "咏春" },
  { key: "武术-少林", label: "少林" },
  { key: "武术-形意", label: "形意" },
  { key: "武术-八极", label: "八极" },
  { key: "武术-八卦", label: "八卦" },
  { key: "武术-器械", label: "器械" },
  { key: "武术-桩功", label: "桩功" },
  { key: "武术-身法", label: "身法" },
  { key: "武术-礼仪", label: "礼仪" },
  { key: "民俗-英歌", label: "民俗·英歌" },
  { key: "人像通动", label: "人像通动" },
  { key: "微动氛围", label: "微动氛围" },
  { key: "节奏时长", label: "节奏时长" }
] as const;

export function matchI2vGroup(tags: string[], groupKey: string) {
  if (groupKey === "all") return true;
  return tags.includes(groupKey);
}
