// 全新的自定义日期时间选择器 - 优化版
import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface DateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showTimeSelect?: boolean;
  className?: string;
}

interface HolidayInfo {
  name: string;
  type: 'holiday' | 'workday';
}

// 节假日缓存键
const HOLIDAY_CACHE_KEY = 'daypath_holiday_cache';
const CACHE_EXPIRY_KEY = 'daypath_holiday_cache_expiry';
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7天

// 从缓存获取节假日数据
const getHolidayCache = (): Record<string, HolidayInfo> | null => {
  try {
    const expiry = localStorage.getItem(CACHE_EXPIRY_KEY);
    if (expiry && Date.now() > parseInt(expiry)) {
      // 缓存过期
      localStorage.removeItem(HOLIDAY_CACHE_KEY);
      localStorage.removeItem(CACHE_EXPIRY_KEY);
      return null;
    }
    
    const cached = localStorage.getItem(HOLIDAY_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {
    console.error('读取节假日缓存失败:', e);
  }
  return null;
};

// 保存节假日数据到缓存
const setHolidayCache = (data: Record<string, HolidayInfo>) => {
  try {
    localStorage.setItem(HOLIDAY_CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(CACHE_EXPIRY_KEY, String(Date.now() + CACHE_DURATION));
  } catch (e) {
    console.error('保存节假日缓存失败:', e);
  }
};

// 从API获取节假日数据
const fetchHolidayData = async (): Promise<Record<string, HolidayInfo>> => {
  const holidayData: Record<string, HolidayInfo> = {};
  const currentYear = new Date().getFullYear();
  
  try {
    // 获取当前年份及未来两年的节假日数据
    for (let year = currentYear; year <= currentYear + 2; year++) {
      try {
        const response = await fetch(`https://timor.tech/api/holiday/year/${year}`);
        
        if (!response.ok) {
          console.warn(`获取${year}年节假日数据失败: ${response.status}`);
          continue;
        }
        
        const data = await response.json();
        
        if (data.code === 0 && data.holiday && Object.keys(data.holiday).length > 0) {
          // 解析节假日数据
          Object.entries(data.holiday).forEach(([date, info]: [string, any]) => {
            // 确保日期格式为 YYYY-MM-DD
            let fullDate = date;
            
            // 如果日期不包含年份，添加年份
            if (!date.includes('-') || date.split('-').length === 2) {
              // MM-DD 格式，添加年份
              fullDate = `${year}-${date}`;
            }
            
            if (info.holiday === true) {
              // 节假日（放假）
              holidayData[fullDate] = {
                name: info.name || '节假日',
                type: 'holiday'
              };
            } else if (info.holiday === false) {
              // 补班日（调休）
              // API只返回节假日和补班日期，所以holiday为false就是补班
              holidayData[fullDate] = {
                name: '调休',
                type: 'workday'
              };
            }
          });
        }
      } catch (e) {
        console.error(`获取${year}年节假日数据失败:`, e);
      }
    }
    
    // 保存到缓存
    if (Object.keys(holidayData).length > 0) {
      setHolidayCache(holidayData);
      console.log(`✅ 成功获取 ${Object.keys(holidayData).length} 个节假日/调休信息`);
    }
    
    return holidayData;
  } catch (e) {
    console.error('获取节假日数据失败:', e);
    return {};
  }
};

export default function DateTimePicker({
  value,
  onChange,
  placeholder = '选择日期和时间',
  showTimeSelect = true,
  className = '',
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedHour, setSelectedHour] = useState<number>(23);
  const [selectedMinute, setSelectedMinute] = useState<number>(59);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [hourInput, setHourInput] = useState('23');
  const [minuteInput, setMinuteInput] = useState('59');
  const [holidayData, setHolidayData] = useState<Record<string, HolidayInfo>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  // 加载节假日数据
  useEffect(() => {
    const loadHolidayData = async () => {
      // 先尝试从缓存读取
      const cached = getHolidayCache();
      if (cached && Object.keys(cached).length > 0) {
        // 检查缓存数据格式是否正确（应该是 YYYY-MM-DD 格式）
        const firstKey = Object.keys(cached)[0];
        if (firstKey && firstKey.length > 5) {
          // 格式正确，使用缓存
          setHolidayData(cached);
          return;
        } else {
          // 旧格式缓存，清除并重新获取
          localStorage.removeItem(HOLIDAY_CACHE_KEY);
          localStorage.removeItem(CACHE_EXPIRY_KEY);
        }
      }
      
      // 缓存不存在或已过期，从API获取
      const data = await fetchHolidayData();
      setHolidayData(data);
    };
    
    loadHolidayData();
  }, []);

  // 解析传入的值
  useEffect(() => {
    if (value) {
      try {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          setSelectedDate(date);
          const hour = date.getHours();
          const minute = date.getMinutes();
          setSelectedHour(hour);
          setSelectedMinute(minute);
          setHourInput(String(hour).padStart(2, '0'));
          setMinuteInput(String(minute).padStart(2, '0'));
          setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));
        }
      } catch (e) {
        // 忽略无效日期
      }
    }
  }, [value]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowYearPicker(false);
        setShowMonthPicker(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // 格式化显示值
  const formatDisplayValue = () => {
    if (!selectedDate) return '';
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    if (showTimeSelect) {
      const hour = String(selectedHour).padStart(2, '0');
      const minute = String(selectedMinute).padStart(2, '0');
      return `${year}年${month}月${day}日 ${hour}:${minute}`;
    }
    return `${year}年${month}月${day}日`;
  };

  // 获取节日信息
  const getHolidayInfo = (year: number, month: number, day: number) => {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return holidayData[dateKey];
  };

  // 获取当月的日期数组
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // 周一为0

    const days: (number | null)[] = [];
    
    // 填充前面的空白
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // 填充当月日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  // 判断日期是否已过去
  const isPastDate = (day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  // 选择日期
  const handleDateClick = (day: number) => {
    if (isPastDate(day)) return; // 不允许选择过去的日期
    
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
    
    if (!showTimeSelect) {
      // 如果不需要选择时间，直接关闭并提交
      const formatted = formatDateTimeValue(newDate, selectedHour, selectedMinute);
      onChange(formatted);
      setIsOpen(false);
    }
  };

  // 格式化为ISO字符串
  const formatDateTimeValue = (date: Date, hour: number, minute: number): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const h = String(hour).padStart(2, '0');
    const m = String(minute).padStart(2, '0');
    return `${year}-${month}-${day}T${h}:${m}`;
  };

  // 确认选择
  const handleConfirm = () => {
    if (selectedDate) {
      const formatted = formatDateTimeValue(selectedDate, selectedHour, selectedMinute);
      onChange(formatted);
      setIsOpen(false);
    }
  };

  // 清除选择
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDate(null);
    onChange('');
  };

  // 切换月份
  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
    setShowYearPicker(false);
    setShowMonthPicker(false);
  };

  // 选择年份
  const selectYear = (year: number) => {
    setCurrentDate(new Date(year, currentDate.getMonth(), 1));
    setShowYearPicker(false);
  };

  // 选择月份
  const selectMonth = (month: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), month, 1));
    setShowMonthPicker(false);
  };

  // 获取年份列表（当前年份及未来两年）
  const getYearList = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 3; i++) {
      years.push(currentYear + i);
    }
    return years;
  };

  // 月份列表
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  // 处理时间输入
  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val === '') {
      setHourInput('');
      return;
    }
    const num = parseInt(val);
    if (num >= 0 && num <= 23) {
      setHourInput(val);
      setSelectedHour(num);
    }
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val === '') {
      setMinuteInput('');
      return;
    }
    const num = parseInt(val);
    if (num >= 0 && num <= 59) {
      setMinuteInput(val);
      setSelectedMinute(num);
    }
  };

  const handleHourBlur = () => {
    const num = parseInt(hourInput) || 0;
    const clamped = Math.max(0, Math.min(23, num));
    setSelectedHour(clamped);
    setHourInput(String(clamped).padStart(2, '0'));
  };

  const handleMinuteBlur = () => {
    const num = parseInt(minuteInput) || 0;
    const clamped = Math.max(0, Math.min(59, num));
    setSelectedMinute(clamped);
    setMinuteInput(String(clamped).padStart(2, '0'));
  };

  // 快捷时间设置
  const setQuickTime = (hour: number, minute: number) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    setHourInput(String(hour).padStart(2, '0'));
    setMinuteInput(String(minute).padStart(2, '0'));
  };

  // 判断是否是今天
  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  // 判断是否是选中的日期
  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return (
      day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear()
    );
  };

  const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
  const calendarDays = getCalendarDays();

  return (
    <div className="datetime-picker-container" ref={containerRef}>
      <div className={`datetime-picker-input ${className}`} onClick={() => setIsOpen(!isOpen)}>
        <input
          type="text"
          className="input input-lg"
          value={formatDisplayValue()}
          placeholder={placeholder}
          readOnly
          style={{ cursor: 'pointer', paddingRight: selectedDate ? '70px' : '40px' }}
        />
        {selectedDate && (
          <button
            className="datetime-picker-clear"
            onClick={handleClear}
            type="button"
          >
            <X size={16} />
          </button>
        )}
        <Calendar size={18} className="datetime-picker-icon" />
      </div>

      {isOpen && (
        <div className={`datetime-picker-dropdown ${showTimeSelect ? 'with-time' : ''}`}>
          <div className="datetime-picker-content">
            {/* 左侧：日历 */}
            <div className="datetime-picker-calendar">
              {/* 头部：年月 + 切换按钮 */}
              <div className="calendar-header">
                <button type="button" onClick={() => changeMonth(-1)} className="calendar-nav-btn">
                  <ChevronLeft size={20} />
                </button>
                <div className="calendar-title-group">
                  <button
                    type="button"
                    className="calendar-title-btn"
                    onClick={() => {
                      setShowYearPicker(!showYearPicker);
                      setShowMonthPicker(false);
                    }}
                  >
                    {currentDate.getFullYear()}年
                  </button>
                  <button
                    type="button"
                    className="calendar-title-btn"
                    onClick={() => {
                      setShowMonthPicker(!showMonthPicker);
                      setShowYearPicker(false);
                    }}
                  >
                    {currentDate.getMonth() + 1}月
                  </button>
                </div>
                <button type="button" onClick={() => changeMonth(1)} className="calendar-nav-btn">
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* 年份选择器 */}
              {showYearPicker && (
                <div className="picker-dropdown year-picker">
                  {getYearList().map((year) => (
                    <div
                      key={year}
                      className={`picker-item ${year === currentDate.getFullYear() ? 'active' : ''}`}
                      onClick={() => selectYear(year)}
                    >
                      {year}年
                    </div>
                  ))}
                </div>
              )}

              {/* 月份选择器 */}
              {showMonthPicker && (
                <div className="picker-dropdown month-picker">
                  {months.map((month, index) => (
                    <div
                      key={index}
                      className={`picker-item ${index === currentDate.getMonth() ? 'active' : ''}`}
                      onClick={() => selectMonth(index)}
                    >
                      {month}
                    </div>
                  ))}
                </div>
              )}

              {/* 星期标题 */}
              <div className="calendar-weekdays">
                {weekdays.map((day) => (
                  <div key={day} className="calendar-weekday">
                    {day}
                  </div>
                ))}
              </div>

              {/* 日期网格 */}
              <div className="calendar-days">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={index} className="calendar-day calendar-day-empty" />;
                  }
                  
                  const isPast = isPastDate(day);
                  const holiday = getHolidayInfo(currentDate.getFullYear(), currentDate.getMonth(), day);
                  
                  return (
                    <div
                      key={index}
                      className={`calendar-day ${isPast ? 'calendar-day-past' : ''} ${
                        isToday(day) ? 'calendar-day-today' : ''
                      } ${isSelected(day) ? 'calendar-day-selected' : ''} ${
                        holiday ? `calendar-day-${holiday.type}` : ''
                      }`}
                      onClick={() => !isPast && handleDateClick(day)}
                    >
                      <span className="calendar-day-number">{day}</span>
                      {holiday && (
                        <span className={`calendar-day-label ${holiday.type}`}>
                          {holiday.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 右侧：时间选择器 */}
            {showTimeSelect && (
              <div className="datetime-picker-time">
                <div className="time-header">
                  <Clock size={16} />
                  <span>时间</span>
                </div>

                {/* 时间输入 */}
                <div className="time-input-group">
                  <div className="time-input-wrapper">
                    <label>时</label>
                    <input
                      type="text"
                      className="time-input"
                      value={hourInput}
                      onChange={handleHourChange}
                      onBlur={handleHourBlur}
                      maxLength={2}
                      placeholder="00"
                    />
                  </div>
                  <span className="time-separator">:</span>
                  <div className="time-input-wrapper">
                    <label>分</label>
                    <input
                      type="text"
                      className="time-input"
                      value={minuteInput}
                      onChange={handleMinuteChange}
                      onBlur={handleMinuteBlur}
                      maxLength={2}
                      placeholder="00"
                    />
                  </div>
                </div>

                {/* 快捷时间 */}
                <div className="quick-time-section">
                  <div className="quick-time-label">快捷选择</div>
                  <div className="quick-time-buttons">
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(9, 0)}>
                      09:00
                    </button>
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(12, 0)}>
                      12:00
                    </button>
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(14, 0)}>
                      14:00
                    </button>
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(18, 0)}>
                      18:00
                    </button>
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(20, 0)}>
                      20:00
                    </button>
                    <button type="button" className="quick-time-btn" onClick={() => setQuickTime(23, 59)}>
                      23:59
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 底部按钮 */}
          <div className="datetime-picker-footer">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setIsOpen(false)}
            >
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleConfirm}
              disabled={!selectedDate}
            >
              确定
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
