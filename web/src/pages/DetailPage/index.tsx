import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { homestayApi, roomTypeApi, checkinApi, calendarApi } from '../../utils/api';
import type { Homestay, RoomType, CheckinInfo, RoomCalendar } from '../../types';

/**
 * 民宿详情页
 * - 展示民宿基本信息、设施
 * - 展示所有房型及价格
 * - 展示入住须知
 * - 日期筛选 + 查看是否有空房
 */
export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [homestay, setHomestay] = useState<Homestay | null>(null);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [checkinInfo, setCheckinInfo] = useState<CheckinInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [checkinDate, setCheckinDate] = useState('');
  const [checkoutDate, setCheckoutDate] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const numericId = Number(id);
        const [homestayData, roomTypesData, checkinData] = await Promise.all([
          homestayApi.detail(numericId),
          roomTypeApi.byHomestay(numericId),
          checkinApi.detail(numericId).catch(() => null),
        ]);
        setHomestay(homestayData);
        setRoomTypes(roomTypesData);
        setCheckinInfo(checkinData);
      } catch (err: any) {
        setError(err.message || '加载民宿详情失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // 渲染星级
  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  };

  // 渲染设施标签
  const amenityLabels: Record<string, string> = {
    wifi: 'Wi-Fi',
    parking: '停车场',
    breakfast: '早餐',
    ac: '空调',
    hotWater: '热水',
  };

  // 处理预订
  const handleBook = (room: RoomType) => {
    setSelectedRoom(room);
    // 设置默认日期（明天入住，后天离店）
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    setCheckinDate(tomorrow.toISOString().split('T')[0]);
    setCheckoutDate(dayAfter.toISOString().split('T')[0]);
  };

  const handleConfirmBooking = () => {
    if (!selectedRoom || !checkinDate || !checkoutDate) return;
    const nights = Math.ceil(
      (new Date(checkoutDate).getTime() - new Date(checkinDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (nights <= 0) {
      alert('离店日期必须晚于入住日期');
      return;
    }
    navigate(
      `/booking/${selectedRoom.id}?checkinDate=${checkinDate}&checkoutDate=${checkoutDate}&nights=${nights}&homestayId=${homestay?.id}&homestayName=${encodeURIComponent(homestay?.name || '')}`
    );
  };

  if (loading) return <div className="loading">加载民宿详情中</div>;
  if (error) return <div className="error">⚠️ {error}</div>;
  if (!homestay) return <div className="empty"><div className="empty-icon">🏠</div><p>民宿不存在</p></div>;

  return (
    <div className="detail-page">
      {/* 封面图 */}
      <img
        className="detail-cover"
        src={homestay.coverImage || 'https://picsum.photos/seed/default/800/400'}
        alt={homestay.name}
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/800/400';
        }}
      />

      {/* 基本信息 */}
      <h1 className="detail-title">{homestay.name}</h1>
      <div className="detail-meta">
        <span>{renderStars(homestay.starRating)}</span>
        <span>📍 {homestay.address}</span>
        {homestay.phone && <span>📞 {homestay.phone}</span>}
        <span>{homestay.status === 1 ? '🟢 营业中' : '🔴 已停业'}</span>
      </div>

      {/* 简介 */}
      {homestay.description && (
        <div className="detail-section">
          <h2>民宿简介</h2>
          <p style={{ lineHeight: 1.8, color: '#555' }}>{homestay.description}</p>
        </div>
      )}

      {/* 设施服务 */}
      {homestay.amenities && Object.keys(homestay.amenities).length > 0 && (
        <div className="detail-section">
          <h2>设施服务</h2>
          <div className="card-tags">
            {Object.entries(homestay.amenities).map(([key, val]) =>
              val ? (
                <span key={key} className="tag" style={{ background: '#e8f5e9', color: '#2e7d32' }}>
                  ✅ {amenityLabels[key] || key}
                </span>
              ) : (
                <span key={key} className="tag" style={{ background: '#f5f5f5', color: '#999' }}>
                  ❌ {amenityLabels[key] || key}
                </span>
              )
            )}
          </div>
        </div>
      )}

      {/* 房型列表 */}
      <div className="detail-section">
        <h2>房型选择</h2>
        {roomTypes.length === 0 ? (
          <p style={{ color: '#999' }}>暂无可用房型</p>
        ) : (
          <div className="room-list">
            {roomTypes.map((room) => (
              <div key={room.id} className="room-card">
                <div className="room-card-title">{room.name}</div>
                <div className="room-card-info">🛏️ {room.bedType || '未指定床型'}</div>
                <div className="room-card-info">👥 最多 {room.maxGuests} 人入住</div>
                {room.area && <div className="room-card-info">📐 {room.area}㎡</div>}
                {room.amenities && (
                  <div className="room-card-info" style={{ marginTop: 4 }}>
                    {room.amenities.join(' · ')}
                  </div>
                )}
                <div className="room-card-price">
                  ¥{room.basePrice} <small>/ 晚</small>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleBook(room)}
                  >
                    立即预订
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 快捷预订面板 */}
      {selectedRoom && (
        <div className="detail-section" style={{ background: '#fef9f4', padding: 20, borderRadius: 8 }}>
          <h2 style={{ border: 'none', marginBottom: 16 }}>
            预订：{selectedRoom.name}（¥{selectedRoom.basePrice}/晚）
          </h2>
          <div className="date-inputs">
            <div className="form-group">
              <label>入住日期</label>
              <input
                type="date"
                value={checkinDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setCheckinDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>离店日期</label>
              <input
                type="date"
                value={checkoutDate}
                min={checkinDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setCheckoutDate(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={handleConfirmBooking}>
              提交预订
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedRoom(null)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 入住须知 */}
      {checkinInfo && (
        <div className="detail-section">
          <h2>入住须知</h2>
          <div style={{ background: '#f9f9f9', padding: 16, borderRadius: 8, whiteSpace: 'pre-line' }}>
            <p style={{ marginBottom: 8 }}>
              <strong>入住时间：</strong>{checkinInfo.checkinTime} &nbsp;|&nbsp;
              <strong>退房时间：</strong>{checkinInfo.checkoutTime}
            </p>
            {checkinInfo.cancellationPolicy && (
              <p style={{ marginBottom: 8 }}>
                <strong>退订政策：</strong>{checkinInfo.cancellationPolicy}
              </p>
            )}
            {checkinInfo.content && (
              <div style={{ marginTop: 8, color: '#555' }}>
                {checkinInfo.content}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 返回 */}
      <div style={{ marginTop: 24 }}>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          ← 返回列表
        </button>
      </div>
    </div>
  );
}
