import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { homestayApi } from '../../utils/api';
import type { Homestay } from '../../types';

/**
 * 民宿列表页
 * - 展示民宿卡片网格
 * - 支持按名称搜索
 * - 支持分页
 * - 处理 loading / empty / error 状态
 */
export default function HomePage() {
  const navigate = useNavigate();

  const [list, setList] = useState<Homestay[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchList = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await homestayApi.list({
        page,
        pageSize,
        keyword: searchKeyword || undefined,
      });
      setList(result.list);
      setTotal(result.total);
    } catch (err: any) {
      setError(err.message || '加载失败，请稍后重试');
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [page, searchKeyword]);

  const handleSearch = () => {
    setPage(1);
    setSearchKeyword(keyword);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const totalPages = Math.ceil(total / pageSize);

  // 生成五角星评分显示
  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    const stars = '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
    return stars;
  };

  return (
    <div>
      {/* 搜索栏 */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="搜索民宿名称、地址..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="btn btn-primary" onClick={handleSearch}>
          搜索
        </button>
      </div>

      {/* Loading 状态 */}
      {loading && (
        <div className="loading">正在加载民宿数据</div>
      )}

      {/* 错误状态 */}
      {error && !loading && (
        <div className="error">
          <p style={{ fontSize: 24, marginBottom: 8 }}>⚠️</p>
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={fetchList}>
            重试
          </button>
        </div>
      )}

      {/* 空状态 */}
      {!loading && !error && list.length === 0 && (
        <div className="empty">
          <div className="empty-icon">🏠</div>
          <p>暂无民宿数据</p>
          {searchKeyword && (
            <p style={{ marginTop: 8, color: '#999' }}>
              未找到包含「{searchKeyword}」的民宿，请尝试其他关键词
            </p>
          )}
        </div>
      )}

      {/* 民宿列表 */}
      {!loading && !error && list.length > 0 && (
        <>
          <p style={{ color: '#999', marginBottom: 16 }}>
            共找到 {total} 家民宿
          </p>
          <div className="homestay-grid">
            {list.map((item) => (
              <div
                key={item.id}
                className="card"
                onClick={() => navigate(`/detail/${item.id}`)}
              >
                <img
                  className="card-image"
                  src={item.coverImage || 'https://picsum.photos/seed/default/800/400'}
                  alt={item.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/800/400';
                  }}
                />
                <div className="card-body">
                  <div className="card-title">
                    <span>{item.name}</span>
                    <span className="card-stars">{renderStars(item.starRating)}</span>
                  </div>
                  <div className="card-address">📍 {item.address}</div>
                  <div className="card-tags">
                    {item.status === 1 ? (
                      <span className="tag" style={{ background: '#e8f5e9', color: '#2e7d32' }}>
                        营业中
                      </span>
                    ) : (
                      <span className="tag" style={{ background: '#fbe9e7', color: '#c62828' }}>
                        已停业
                      </span>
                    )}
                    {item.phone && <span className="tag">📞 {item.phone}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={p === page ? 'active' : ''}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
