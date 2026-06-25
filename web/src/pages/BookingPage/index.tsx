import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { roomTypeApi, orderApi } from '../../utils/api';
import { isLoggedIn } from '../../utils/auth';
import type { RoomType } from '../../types';

/**
 * 预订提交页
 * - 未登录时提示跳转到登录页
 * - 展示预订信息摘要
 * - 填写入住人数和备注
 * - 提交订单
 */
export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // ❗ 每次渲染都检查登录状态，避免登录后返回时 still not logged in
  if (!isLoggedIn()) {
    navigate('/login', { state: { from: `/booking/${id}?${searchParams.toString()}` }, replace: true });
    return null;
  }

  const roomTypeId = Number(id);
  const checkinDate = searchParams.get('checkinDate') || '';
  const checkoutDate = searchParams.get('checkoutDate') || '';
  const nights = Number(searchParams.get('nights')) || 1;
  const homestayId = Number(searchParams.get('homestayId'));
  const homestayName = searchParams.get('homestayName') || '';

  const [roomType, setRoomType] = useState<RoomType | null>(null);
  const [guests, setGuests] = useState(1);
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const data = await roomTypeApi.detail(roomTypeId);
        setRoomType(data);
        setGuests(Math.min(1, data.maxGuests));
      } catch (err: any) {
        setError('加载房型信息失败');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomTypeId]);

  const totalPrice = roomType ? Number(roomType.basePrice) * nights : 0;

  const handleSubmit = async () => {
    if (!roomType) return;
    if (!checkinDate || !checkoutDate) {
      alert('请选择入住和离店日期');
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderApi.create({
        homestayId,
        homestayName,
        roomTypeId,
        roomTypeName: roomType.name,
        checkinDate,
        checkoutDate,
        guests,
        nights,
        totalPrice,
        remark,
      });
      alert(`预订成功！订单编号：${order.orderNo}`);
      navigate(`/detail/${homestayId}`);
    } catch (err: any) {
      alert(err.message || '预订失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">加载预订信息中</div>;
  if (error) return <div className="error">⚠️ {error}</div>;
  if (!roomType) return <div className="empty"><p>房型信息不存在</p></div>;

  return (
    <div className="booking-page">
      <h1 style={{ fontSize: 22, marginBottom: 24 }}>提交预订</h1>

      {/* 预订信息摘要 */}
      <div className="detail-section" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>预订信息</h2>
        <div className="price-item"><span>民宿</span><span>{homestayName}</span></div>
        <div className="price-item"><span>房型</span><span>{roomType.name}</span></div>
        <div className="price-item"><span>入住</span><span>{checkinDate}</span></div>
        <div className="price-item"><span>离店</span><span>{checkoutDate}</span></div>
        <div className="price-item"><span>共 {nights} 晚</span><span>¥{Number(roomType.basePrice)} × {nights} 晚</span></div>
      </div>

      {/* 表单 */}
      <div className="form-group">
        <label>入住人数</label>
        <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
          {Array.from({ length: roomType.maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n} 人</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>备注（选填）</label>
        <textarea
          placeholder="如有特殊需求请在此说明，如：需要加床、带宠物等"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
        />
      </div>

      {/* 价格汇总 */}
      <div className="price-summary">
        <div className="price-item">
          <span>房费（{roomType.name}）</span>
          <span>¥{Number(roomType.basePrice)} × {nights} 晚</span>
        </div>
        <div className="price-total">
          <span>合计</span>
          <span>¥{totalPrice.toFixed(2)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          className="btn btn-primary"
          style={{ flex: 1, padding: 14, fontSize: 16 }}
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '提交中...' : '确认预订'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => navigate(`/detail/${homestayId}`)}
        >
          返回
        </button>
      </div>
    </div>
  );
}
