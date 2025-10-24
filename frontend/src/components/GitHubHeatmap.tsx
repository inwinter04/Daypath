// GitHub风格的习惯打卡热力图
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface HeatmapData {
  date: string;
  count: number;
}

interface GitHubHeatmapProps {
  data: HeatmapData[];
  days?: number; // 显示的天数，默认365天
  onDayClick?: (date: string, count: number) => void;
}

export default function GitHubHeatmap({ data, days = 365, onDayClick }: GitHubHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number; x: number; y: number } | null>(null);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);
  const leaveTimeoutRef = useRef<number | null>(null);
  
  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      // 强制重新计算，确保使用最新的容器宽度
      if (containerRef) {
        setContainerRef(containerRef);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [containerRef]);
  
  // 当容器挂载后，触发一次计算以使用实际宽度
  useEffect(() => {
    if (containerRef) {
      // 延迟一帧确保DOM已更新
      requestAnimationFrame(() => {
        setWindowWidth(window.innerWidth);
      });
    }
  }, [containerRef]);
  
  // 清理定时器
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);
  
  // 根据窗口宽度和实际容器宽度计算响应式参数
  const responsive = useMemo(() => {
    // 估算需要多少周（365天大约53周）
    const estimatedWeeks = Math.ceil(days / 7) + 1; // 加1确保有足够空间
    
    // 获取实际可用宽度（考虑padding）
    let availableWidth: number;
    let showWeekLabels: boolean;
    let weekLabelWidth: number;
    
    if (windowWidth < 640) {
      // 手机端
      availableWidth = containerRef?.clientWidth || (windowWidth - 32); // 减去左右padding 16px*2
      showWeekLabels = false;
      weekLabelWidth = 0;
    } else if (windowWidth < 1024) {
      // 平板端
      availableWidth = containerRef?.clientWidth || (windowWidth - 40);
      showWeekLabels = true;
      weekLabelWidth = 24;
    } else {
      // 桌面端
      availableWidth = containerRef?.clientWidth || (windowWidth - 100);
      showWeekLabels = true;
      weekLabelWidth = 24;
    }
    
    // 减去星期标签和内部gap的宽度
    const innerGap = windowWidth < 640 ? 6 : 10;
    const usableWidth = availableWidth - weekLabelWidth - innerGap;
    
    // 计算格子大小和间距
    // 公式：totalWidth = weeks * cellSize + (weeks - 1) * cellGap
    // 设 cellGap = cellSize * ratio
    // totalWidth = weeks * cellSize + (weeks - 1) * cellSize * ratio
    // totalWidth = cellSize * (weeks + (weeks - 1) * ratio)
    // cellSize = totalWidth / (weeks + (weeks - 1) * ratio)
    
    let cellSize: number;
    let cellGap: number;
    
    if (windowWidth < 640) {
      // 手机端：使用更小的gap比例
      const ratio = 0.2;
      const calculatedSize = usableWidth / (estimatedWeeks + (estimatedWeeks - 1) * ratio);
      cellSize = Math.floor(calculatedSize);
      cellSize = Math.max(4, Math.min(8, cellSize));
      cellGap = Math.floor(cellSize * ratio);
      // 确保至少有1px的gap
      if (cellGap < 1) cellGap = 1;
      
      // 验证总宽度是否超出，如果超出则减小cellSize
      const totalWidth = estimatedWeeks * cellSize + (estimatedWeeks - 1) * cellGap;
      if (totalWidth > usableWidth && cellSize > 4) {
        cellSize -= 1;
        cellGap = Math.max(1, Math.floor(cellSize * ratio));
      }
    } else if (windowWidth < 1024) {
      // 平板端
      const ratio = 0.27;
      cellSize = Math.floor(usableWidth / (estimatedWeeks + (estimatedWeeks - 1) * ratio));
      cellSize = Math.max(8, Math.min(12, cellSize));
      cellGap = Math.max(2, Math.floor(cellSize * ratio));
    } else {
      // 桌面端
      const ratio = 0.28;
      cellSize = Math.floor(usableWidth / (estimatedWeeks + (estimatedWeeks - 1) * ratio));
      cellSize = Math.max(11, Math.min(16, cellSize));
      cellGap = Math.max(3, Math.floor(cellSize * ratio));
    }
    
    // 调试信息
    if (process.env.NODE_ENV === 'development') {
      const totalWidth = estimatedWeeks * cellSize + (estimatedWeeks - 1) * cellGap;
      console.log('热力图自适应计算:', {
        windowWidth,
        availableWidth,
        usableWidth,
        estimatedWeeks,
        cellSize,
        cellGap,
        totalWidth,
        overflow: totalWidth > usableWidth ? '超出' : '正常',
      });
    }
    
    return {
      cellSize,
      cellGap,
      fontSize: Math.max(10, Math.floor(cellSize * 0.8)),
      labelFontSize: Math.max(9, Math.floor(cellSize * 0.7)),
      showWeekLabels,
      monthLabelHeight: Math.max(14, cellSize + 3),
      legendCellSize: cellSize,
    };
  }, [windowWidth, containerRef, days]);
  
  const { weeks, maxCount, monthLabels } = useMemo(() => {
    // 计算开始日期（往前推days天）
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - days + 1);
    
    // 将startDate调整到周日
    const startDay = startDate.getDay();
    if (startDay !== 0) {
      startDate.setDate(startDate.getDate() - startDay);
    }
    
    // 创建数据映射
    const dataMap = new Map(data.map(d => [d.date, d.count]));
    
    // 计算最大值
    let maxCount = 0;
    data.forEach(d => {
      if (d.count > maxCount) maxCount = d.count;
    });
    
    // 按周组织数据
    const weeks: Array<Array<{ date: string; count: number; isToday: boolean }>> = [];
    const monthLabels: Array<{ week: number; label: string }> = [];
    let currentWeek: Array<{ date: string; count: number; isToday: boolean }> = [];
    let lastMonth = -1;
    
    const today = now.toISOString().slice(0, 10);
    const currentDate = new Date(startDate);
    
    // 生成所有格子（包括空白的开始周日）
    let weekIndex = 0;
    while (currentDate <= now) {
      const dateStr = currentDate.toISOString().slice(0, 10);
      const count = dataMap.get(dateStr) || 0;
      const isToday = dateStr === today;
      
      currentWeek.push({ date: dateStr, count, isToday });
      
      // 检查是否需要添加月份标签
      const month = currentDate.getMonth();
      if (month !== lastMonth && currentWeek.length === 1) {
        monthLabels.push({
          week: weekIndex,
          label: currentDate.toLocaleDateString('zh-CN', { month: 'short' }),
        });
        lastMonth = month;
      }
      
      // 周六收集完当周数据
      if (currentDate.getDay() === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
        weekIndex++;
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // 添加最后一周（如果不完整）
    if (currentWeek.length > 0) {
      // 填充到周六
      while (currentWeek.length < 7) {
        currentWeek.push({ date: '', count: 0, isToday: false });
      }
      weeks.push(currentWeek);
    }
    
    return { weeks, maxCount, monthLabels };
  }, [data, days]);
  
  // 根据打卡数量获取颜色
  const getColor = (count: number): string => {
    if (count === 0) return 'var(--bg-tertiary)';
    if (maxCount === 0) return 'var(--accent-bg)';
    
    const intensity = count / maxCount;
    if (intensity < 0.25) return 'rgba(0, 122, 255, 0.2)';
    if (intensity < 0.5) return 'rgba(0, 122, 255, 0.4)';
    if (intensity < 0.75) return 'rgba(0, 122, 255, 0.6)';
    return 'var(--accent)';
  };
  
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  
  // Tooltip组件
  const tooltipElement = hoveredDay && createPortal(
    <div
      style={{
        position: 'fixed',
        left: hoveredDay.x,
        top: hoveredDay.y - (windowWidth < 640 ? 65 : 75),
        background: 'var(--card)',
        border: '1.5px solid var(--border-strong)',
        borderRadius: 'var(--radius)',
        padding: windowWidth < 640 ? '8px 10px' : '10px 14px',
        boxShadow: 'var(--shadow-xl)',
        zIndex: 99999,
        pointerEvents: 'none',
        fontSize: windowWidth < 640 ? 11 : 13,
        whiteSpace: 'nowrap',
        transform: 'translateX(-50%)',
        backdropFilter: 'blur(8px)',
        maxWidth: windowWidth < 640 ? '200px' : 'none',
      }}
    >
      <div style={{ 
        fontWeight: 700, 
        color: 'var(--text-primary)', 
        marginBottom: windowWidth < 640 ? 3 : 4, 
        fontSize: windowWidth < 640 ? 12 : 14 
      }}>
        {new Date(hoveredDay.date + 'T00:00:00').toLocaleDateString('zh-CN', {
          year: windowWidth < 640 ? undefined : 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: windowWidth < 640 ? 11 : 13 }}>
        {hoveredDay.count === 0 ? '📭 未打卡' : `✅ 打卡 ${hoveredDay.count} 次`}
      </div>
      {/* 小三角指示器 */}
      <div style={{
        position: 'absolute',
        bottom: -6,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 0,
        height: 0,
        borderLeft: '6px solid transparent',
        borderRight: '6px solid transparent',
        borderTop: '6px solid var(--border-strong)',
      }} />
      <div style={{
        position: 'absolute',
        bottom: -4.5,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 0,
        height: 0,
        borderLeft: '5px solid transparent',
        borderRight: '5px solid transparent',
        borderTop: '5px solid var(--card)',
      }} />
    </div>,
    document.body
  );
  
  return (
    <>
      {/* Portal渲染的Tooltip */}
      {tooltipElement}

      <div 
        ref={setContainerRef}
        style={{ 
          width: '100%', 
          overflowX: 'hidden',
          overflowY: 'hidden',
          padding: windowWidth < 640 ? '12px 16px' : '16px 20px',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'inline-flex', gap: windowWidth < 640 ? 6 : 10, maxWidth: '100%' }}>
          {/* 星期标签 */}
          {responsive.showWeekLabels && (
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: responsive.cellGap, 
              paddingTop: responsive.monthLabelHeight + 4, 
              justifyContent: 'flex-start' 
            }}>
              {weekDays.map((day, i) => (
                <div
                  key={day}
                  style={{
                    height: responsive.cellSize,
                    fontSize: responsive.labelFontSize,
                    color: 'var(--text-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    fontWeight: 500,
                    opacity: i % 2 === 0 ? 0 : 1, // 只显示奇数行
                    minWidth: 14,
                  }}
                >
                  {day}
                </div>
              ))}
            </div>
          )}
          
          {/* 热力图主体 */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* 月份标签 */}
            <div style={{ 
              height: responsive.monthLabelHeight, 
              marginBottom: 4, 
              position: 'relative', 
              minWidth: weeks.length * (responsive.cellSize + responsive.cellGap) 
            }}>
              {monthLabels.map(({ week, label }) => (
                <div
                  key={`${week}-${label}`}
                  style={{
                    position: 'absolute',
                    left: week * (responsive.cellSize + responsive.cellGap),
                    fontSize: responsive.labelFontSize,
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
            
            {/* 周格子 */}
            <div style={{ display: 'flex', gap: responsive.cellGap }}>
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} style={{ display: 'flex', flexDirection: 'column', gap: responsive.cellGap }}>
                  {week.map((day, dayIdx) => {
                    if (!day.date) {
                      return <div key={dayIdx} style={{ width: responsive.cellSize, height: responsive.cellSize }} />;
                    }
                    
                    return (
                      <div
                        key={day.date}
                        style={{
                          width: responsive.cellSize,
                          height: responsive.cellSize,
                          borderRadius: windowWidth < 640 ? 2 : 3,
                          backgroundColor: getColor(day.count),
                          border: day.isToday ? `${windowWidth < 640 ? 1.5 : 2}px solid var(--accent)` : 'none',
                          cursor: day.count > 0 ? 'pointer' : 'default',
                          transition: 'all 0.15s ease',
                          position: 'relative',
                        }}
                        onClick={() => {
                          if (day.count > 0 && onDayClick) {
                            onDayClick(day.date, day.count);
                          }
                        }}
                        onMouseEnter={(e) => {
                          // 清除离开的定时器
                          if (leaveTimeoutRef.current) {
                            clearTimeout(leaveTimeoutRef.current);
                            leaveTimeoutRef.current = null;
                          }
                          
                          // 清除之前的hover定时器
                          if (hoverTimeoutRef.current) {
                            clearTimeout(hoverTimeoutRef.current);
                          }
                          
                          const currentTarget = e.currentTarget;
                          const rect = currentTarget.getBoundingClientRect();
                          const scale = windowWidth < 640 ? 1.8 : 1.5;
                          
                          // 立即应用视觉效果
                          currentTarget.style.transform = `scale(${scale})`;
                          currentTarget.style.zIndex = '10';
                          currentTarget.style.boxShadow = 'var(--shadow)';
                          
                          // 防抖显示tooltip (延迟150ms)
                          hoverTimeoutRef.current = window.setTimeout(() => {
                            setHoveredDay({
                              date: day.date,
                              count: day.count,
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                            });
                          }, 150);
                        }}
                        onMouseLeave={(e) => {
                          // 清除hover定时器
                          if (hoverTimeoutRef.current) {
                            clearTimeout(hoverTimeoutRef.current);
                            hoverTimeoutRef.current = null;
                          }
                          
                          const currentTarget = e.currentTarget;
                          
                          // 立即恢复视觉效果
                          currentTarget.style.transform = 'scale(1)';
                          currentTarget.style.zIndex = '1';
                          currentTarget.style.boxShadow = 'none';
                          
                          // 延迟隐藏tooltip (50ms)，避免闪烁
                          leaveTimeoutRef.current = window.setTimeout(() => {
                            setHoveredDay(null);
                          }, 50);
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            
            {/* 图例 */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'flex-end', 
              gap: windowWidth < 640 ? 4 : 8, 
              marginTop: windowWidth < 640 ? 10 : 14, 
              fontSize: responsive.labelFontSize, 
              color: 'var(--text-secondary)', 
              fontWeight: 500 
            }}>
              <span>少</span>
              <div style={{ display: 'flex', gap: windowWidth < 640 ? 2 : 3 }}>
                <div style={{ width: responsive.legendCellSize, height: responsive.legendCellSize, borderRadius: windowWidth < 640 ? 2 : 3, backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border)' }} />
                <div style={{ width: responsive.legendCellSize, height: responsive.legendCellSize, borderRadius: windowWidth < 640 ? 2 : 3, backgroundColor: 'rgba(0, 122, 255, 0.2)' }} />
                <div style={{ width: responsive.legendCellSize, height: responsive.legendCellSize, borderRadius: windowWidth < 640 ? 2 : 3, backgroundColor: 'rgba(0, 122, 255, 0.4)' }} />
                <div style={{ width: responsive.legendCellSize, height: responsive.legendCellSize, borderRadius: windowWidth < 640 ? 2 : 3, backgroundColor: 'rgba(0, 122, 255, 0.6)' }} />
                <div style={{ width: responsive.legendCellSize, height: responsive.legendCellSize, borderRadius: windowWidth < 640 ? 2 : 3, backgroundColor: 'var(--accent)' }} />
              </div>
              <span>多</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

