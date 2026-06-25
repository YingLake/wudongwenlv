import { useState, useEffect } from 'react';
import {
  Card, Select, DatePicker, Button, Table, InputNumber, message, Space, Spin, Tag, Popconfirm,
} from 'antd';
import { SaveOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { calendarApi, roomTypeApi, homestayApi } from '../../utils/api';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

/**
 * 房态日历管理页
 * - 按民宿 → 房型筛选
 * - 按月展示日历网格
 * - 每个日期可编辑库存和价格
 * - 批量保存
 */
export default function RoomCalendarPage() {
  const [homestays, setHomestays] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [selectedHomestay, setSelectedHomestay] = useState<number | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<number | null>(null);
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [calendarData, setCalendarData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  // 加载民宿列表
  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await homestayApi.list({ page: 1, pageSize: 100 });
        setHomestays(result.list);
      } catch {}
    };
    fetch();
  }, []);

  // 选择民宿后加载其房型
  const handleHomestayChange = async (homestayId: number) => {
    setSelectedHomestay(homestayId);
    setSelectedRoomType(null);
    setCalendarData({});
    try {
      const result = await roomTypeApi.list({ page: 1, pageSize: 100, homestayId });
      setRoomTypes(result.list);
    } catch {}
  };

  // 选择房型后加载日历数据
  const fetchCalendar = async (roomTypeId: number) => {
    setSelectedRoomType(roomTypeId);
    setLoading(true);

    const startDate = currentMonth.startOf('month').format('YYYY-MM-DD');
    const endDate = currentMonth.endOf('month').format('YYYY-MM-DD');

    try {
      const data = await calendarApi.query(roomTypeId, startDate, endDate);
      const map: Record<string, any> = {};
      data.forEach((item: any) => {
        map[item.date] = { stock: item.stock, price: Number(item.price), id: item.id };
      });
      setCalendarData(map);
    } catch {
      setCalendarData({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRoomType) {
      fetchCalendar(selectedRoomType);
    }
  }, [selectedRoomType, currentMonth]);

  // 编辑单元格
  const handleCellChange = (date: string, field: 'stock' | 'price', value: number) => {
    setEditing(true);
    setCalendarData((prev) => ({
      ...prev,
      [date]: { ...prev[date], [field]: value },
    }));
  };

  // 批量保存
  const handleSave = async () => {
    if (!selectedRoomType) return;

    const entries = Object.entries(calendarData).map(([date, data]: [string, any]) => ({
      date,
      stock: data.stock ?? 0,
      price: data.price ?? 0,
    }));

    if (entries.length === 0) {
      message.warning('没有需要保存的数据');
      return;
    }

    try {
      await calendarApi.batchSet(selectedRoomType, entries);
      message.success('房态日历保存成功');
      setEditing(false);
    } catch {
      message.error('保存失败');
    }
  };

  // 生成日历网格
  const generateCalendarGrid = () => {
    const startDate = currentMonth.startOf('month');
    const endDate = currentMonth.endOf('month');
    const startDay = startDate.day(); // 0=Sun, 1=Mon...

    const days: Array<{ date: string; day: number; isCurrentMonth: boolean }> = [];

    // 上月补齐
    for (let i = 0; i < startDay; i++) {
      const d = startDate.subtract(startDay - i, 'day');
      days.push({ date: d.format('YYYY-MM-DD'), day: d.date(), isCurrentMonth: false });
    }

    // 本月
    for (let d = 1; d <= endDate.date(); d++) {
      const date = currentMonth.date(d).format('YYYY-MM-DD');
      days.push({ date, day: d, isCurrentMonth: true });
    }

    // 下月补齐（凑满6行=42格）
    while (days.length < 42) {
      const lastDate = dayjs(days[days.length - 1].date).add(1, 'day');
      days.push({ date: lastDate.format('YYYY-MM-DD'), day: lastDate.date(), isCurrentMonth: false });
    }

    return days;
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const grid = generateCalendarGrid();
  const weeks = [];
  for (let i = 0; i < grid.length; i += 7) {
    weeks.push(grid.slice(i, i + 7));
  }

  const cellStyle = (date: string, isCurrentMonth: boolean): React.CSSProperties => ({
    border: '1px solid #f0f0f0',
    padding: 6,
    minHeight: 90,
    background: isCurrentMonth ? '#fff' : '#fafafa',
    opacity: isCurrentMonth ? 1 : 0.4,
    borderRadius: 4,
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>房态日历管理 ⭐</h2>
        {editing && (
          <Popconfirm title="确认保存当前所有修改？" onConfirm={handleSave}>
            <Button type="primary" icon={<SaveOutlined />} size="large" style={{ background: '#52c41a', borderColor: '#52c41a' }}>
              保存修改
            </Button>
          </Popconfirm>
        )}
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space size="large" wrap>
          <div>
            <span style={{ marginRight: 8 }}>选择民宿：</span>
            <Select
              placeholder="请选择民宿"
              style={{ width: 200 }}
              value={selectedHomestay}
              onChange={handleHomestayChange}
              options={homestays.map((h) => ({ label: h.name, value: h.id }))}
            />
          </div>
          <div>
            <span style={{ marginRight: 8 }}>选择房型：</span>
            <Select
              placeholder="请先选择民宿"
              style={{ width: 200 }}
              value={selectedRoomType}
              onChange={fetchCalendar}
              options={roomTypes.map((r) => ({ label: `${r.name} (¥${r.basePrice})`, value: r.id }))}
              disabled={!selectedHomestay}
            />
          </div>
          <Button
            icon={<LeftOutlined />}
            onClick={() => setCurrentMonth(currentMonth.subtract(1, 'month'))}
          />
          <span style={{ fontSize: 16, fontWeight: 'bold', minWidth: 140, textAlign: 'center', display: 'inline-block' }}>
            {currentMonth.format('YYYY年 M月')}
          </span>
          <Button
            icon={<RightOutlined />}
            onClick={() => setCurrentMonth(currentMonth.add(1, 'month'))}
          />
        </Space>
      </Card>

      {!selectedRoomType ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            请先选择民宿和房型以查看房态日历
          </div>
        </Card>
      ) : (
        <Spin spinning={loading}>
          <div style={{ background: '#fff', borderRadius: 8, padding: 16, overflow: 'auto' }}>
            {/* 星期头 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
              {weekDays.map((d) => (
                <div key={d} style={{ textAlign: 'center', fontWeight: 'bold', padding: '8px 0', color: d === '日' ? '#ff4d4f' : '#333', background: '#fafafa' }}>
                  {d}
                </div>
              ))}
            </div>

            {/* 日历网格 */}
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 2 }}>
                {week.map((day) => {
                  const data = calendarData[day.date];
                  return (
                    <div key={day.date} style={cellStyle(day.date, day.isCurrentMonth)}>
                      <div style={{ fontSize: 12, color: day.isCurrentMonth ? '#333' : '#ccc', marginBottom: 4 }}>
                        {day.day}
                      </div>
                      <div style={{ marginBottom: 4 }}>
                        <div style={{ fontSize: 11, color: '#999' }}>库存</div>
                        <InputNumber
                          size="small"
                          min={0}
                          value={data?.stock ?? 0}
                          onChange={(v) => handleCellChange(day.date, 'stock', v ?? 0)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: '#999' }}>价格</div>
                        <InputNumber
                          size="small"
                          min={0}
                          step={10}
                          value={data?.price ?? 0}
                          onChange={(v) => handleCellChange(day.date, 'price', v ?? 0)}
                          style={{ width: '100%' }}
                          prefix="¥"
                        />
                      </div>
                      {data && data.stock <= 0 && (
                        <Tag color="red" style={{ marginTop: 2, fontSize: 10, transform: 'scale(0.8)', transformOrigin: 'left center' }}>
                          售罄
                        </Tag>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{ marginTop: 16, padding: 12, background: '#fef9f4', borderRadius: 8, fontSize: 13, color: '#666' }}>
              <span>💡 操作提示：直接在日历格中修改库存和价格，点击「保存修改」批量生效。库存为0时显示售罄。</span>
            </div>
          </div>
        </Spin>
      )}
    </div>
  );
}
