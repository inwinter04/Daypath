// 专业图表库（ECharts）：近7日习惯打卡热力图
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { GridComponent, TooltipComponent, VisualMapComponent } from 'echarts/components';
import { HeatmapChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([GridComponent, TooltipComponent, VisualMapComponent, HeatmapChart, CanvasRenderer]);

export default function HeatmapEChart({ days, items }: { days: string[]; items: { name: string; days: number[] }[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);

    // 将数据转为 [x(dayIdx), y(habitIdx), value]
    const data: Array<[number, number, number]> = [];
    items.forEach((h, i) => {
      h.days.forEach((v, j) => { data.push([j, i, v]); });
    });

    chart.setOption({
      tooltip: { position: 'top' },
      grid: { left: 100, right: 20, top: 20, bottom: 20 },
      xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: 'var(--border)' } }, axisLabel: { color: 'var(--text-secondary)' } },
      yAxis: { type: 'category', data: items.map(i => i.name), axisLine: { lineStyle: { color: 'var(--border)' } }, axisLabel: { color: 'var(--text)' } },
      visualMap: { min: 0, max: 1, calculable: false, show: false, inRange: { color: ['rgba(0,0,0,0.06)', 'rgba(10,132,255,0.75)'] } },
      series: [{ name: '打卡', type: 'heatmap', data, emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.2)' } } }],
    });

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.dispose(); };
  }, [days, items]);

  return <div style={{ width: '100%', height: Math.max(180, items.length * 36) }} ref={ref} />;
}
