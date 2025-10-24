// 专业图表库（ECharts）：近7日/本周任务完成趋势折线面积图
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { GridComponent, TooltipComponent, TitleComponent } from 'echarts/components';
import { LineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([GridComponent, TooltipComponent, TitleComponent, LineChart, CanvasRenderer]);

export default function TrendEChart({ points, labels, title }: { points: { date: string; count: number }[]; labels?: string[]; title?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    const data = points.map(p => p.count);
    const xLabels = labels && labels.length === points.length ? labels : points.map(p => p.date);
    chart.setOption({
      backgroundColor: 'transparent',
      title: title ? { text: title, left: 'left', textStyle: { color: 'var(--text)' } } : undefined,
      tooltip: { trigger: 'axis' },
      grid: { left: 24, right: 16, top: 32, bottom: 24 },
      xAxis: { type: 'category', data: xLabels, axisLine: { lineStyle: { color: 'var(--border)' } }, axisLabel: { color: 'var(--text-secondary)' } },
      yAxis: { type: 'value', min: 0, axisLine: { show: false }, splitLine: { lineStyle: { color: 'rgba(0,0,0,0.08)' } }, axisLabel: { color: 'var(--text-secondary)' } },
      series: [{
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data,
        lineStyle: { width: 3, color: '#0a84ff' },
        areaStyle: { color: 'rgba(10,132,255,0.18)' },
      }],
    });
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.dispose(); };
  }, [points, labels, title]);

  return <div style={{ width: '100%', height: 280 }} ref={ref} />;
}
