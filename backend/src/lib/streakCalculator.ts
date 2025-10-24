// 基于用户时区的打卡连续天数计算工具
export interface StreakInput {
  // 打卡日期（ISO日期字符串：YYYY-MM-DD）按用户时区折算后的“日”
  dates: string[];
}

export function calculateStreak({ dates }: StreakInput): { currentStreak: number; longestStreak: number } {
  // 使用集合去重
  const unique = Array.from(new Set(dates)).sort();
  if (unique.length === 0) return { currentStreak: 0, longestStreak: 0 };

  // 计算最长与当前连续
  let longest = 1;
  let current = 1;
  for (let i = 1; i < unique.length; i++) {
    const prev = new Date(unique[i - 1]);
    const cur = new Date(unique[i]);
    const diffDays = Math.round((+cur - +prev) / 86400000);
    if (diffDays === 1) {
      current += 1;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }

  // 计算当前连续：若最后两天相差>1，则当前连续为1；
  // 这里已在循环中得到 current 即为最后一段连续长度
  return { currentStreak: current, longestStreak: longest };
}
