// 专业图表库（ECharts）：完成率环形图
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { TooltipComponent, TitleComponent, LegendComponent } from 'echarts/components';
import { PieChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([TooltipComponent, TitleComponent, LegendComponent, PieChart, CanvasRenderer]);

export default function DonutEChart({ completed, total, title }: { completed: number; total: number; title?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    const remain = Math.max(0, total - completed);
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: { show: false },
      series: [{
        name: '完成率',
        type: 'pie',
        radius: ['60%', '85%'],
        avoidLabelOverlap: true,
        label: { show: true, position: 'center', formatter: () => `${total === 0 ? 0 : Math.round((completed/total)*100)}%`, fontSize: 22, fontWeight: 800 },
        labelLine: { show: false },
        data: [
          { value: completed, name: '已完成', itemStyle: { color: '#0a84ff' } },
          { value: remain, name: '未完成', itemStyle: { color: 'rgba(0,0,0,0.08)' } },
        ],
      }],
    });
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.dispose(); };
  }, [completed, total, title]);

  return <div style={{ width: '100%', height: 260 }} ref={ref} />;
}
