import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { FileText, Archive, Globe, Sparkles, Tag, Clock, Loader2 } from 'lucide-react';
import api from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import './DashboardPage.css';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="stat-card">
    <div className="stat-card__icon" style={{ '--icon-color': color }}>
      <Icon size={20} />
    </div>
    <div className="stat-card__content">
      <div className="stat-card__value">{value ?? '—'}</div>
      <div className="stat-card__label">{label}</div>
    </div>
  </div>
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/insights')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load insights'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard dashboard--loading">
        <Loader2 size={32} className="animate-spin" />
        <p>Loading insights…</p>
      </div>
    );
  }

  if (!data) return null;

  const { overview, recentNotes, topTags, categories, weeklyActivity } = data;

  const chartColors = ['#d47c2a', '#5a7a5e', '#4a7fa5', '#b85c6e', '#8b6fa5', '#d4a832', '#6b5c4e'];

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <h1 className="dashboard__title">Insights</h1>
        <p className="dashboard__sub">Your productivity at a glance</p>
      </div>

      <div className="dashboard__content">
        {/* Stats row */}
        <div className="dashboard__stats">
          <StatCard icon={FileText} label="Active Notes" value={overview.totalNotes} color="#d47c2a" />
          <StatCard icon={Archive} label="Archived" value={overview.archivedNotes} color="#5a7a5e" />
          <StatCard icon={Globe} label="Public Notes" value={overview.publicNotes} color="#4a7fa5" />
          <StatCard icon={Sparkles} label="AI Summaries" value={overview.aiSummariesGenerated} color="#b85c6e" />
        </div>

        <div className="dashboard__grid">
          {/* Weekly activity chart */}
          <div className="dashboard__card dashboard__card--wide">
            <div className="dashboard__card-header">
              <Clock size={16} />
              <h3>Weekly Activity</h3>
              <span className="dashboard__card-sub">Notes created per day</span>
            </div>
            <div className="dashboard__chart">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={weeklyActivity} barSize={28}>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#a89383', fontFamily: 'DM Sans' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#a89383' }}
                    width={24}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#1a1410',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fdfaf5',
                      fontSize: 12,
                      fontFamily: 'DM Sans',
                    }}
                    labelStyle={{ color: '#a89383' }}
                    cursor={{ fill: 'rgba(212,124,42,0.08)' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {weeklyActivity.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.count > 0 ? '#d47c2a' : '#e8e0d6'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent notes */}
          <div className="dashboard__card">
            <div className="dashboard__card-header">
              <FileText size={16} />
              <h3>Recent Notes</h3>
            </div>
            <div className="dashboard__recent-list">
              {recentNotes.length === 0 ? (
                <p className="dashboard__empty">No notes yet</p>
              ) : recentNotes.map((note) => (
                <div key={note._id} className="dashboard__recent-item">
                  <div className="dashboard__recent-title">{note.title || 'Untitled'}</div>
                  <div className="dashboard__recent-meta">
                    <span>{note.category}</span>
                    <span>{formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top tags */}
          <div className="dashboard__card">
            <div className="dashboard__card-header">
              <Tag size={16} />
              <h3>Top Tags</h3>
            </div>
            {topTags.length === 0 ? (
              <p className="dashboard__empty">No tags yet</p>
            ) : (
              <div className="dashboard__tags-list">
                {topTags.map(({ tag, count }, i) => (
                  <div key={tag} className="dashboard__tag-row">
                    <div className="dashboard__tag-info">
                      <span className="tag" style={{ background: chartColors[i % chartColors.length] + '20', borderColor: chartColors[i % chartColors.length] + '40', color: chartColors[i % chartColors.length] }}>
                        {tag}
                      </span>
                      <span className="dashboard__tag-count">{count} note{count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="dashboard__tag-bar-wrap">
                      <div
                        className="dashboard__tag-bar"
                        style={{
                          width: `${(count / topTags[0].count) * 100}%`,
                          background: chartColors[i % chartColors.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Categories */}
          <div className="dashboard__card">
            <div className="dashboard__card-header">
              <FileText size={16} />
              <h3>By Category</h3>
            </div>
            {categories.length === 0 ? (
              <p className="dashboard__empty">No categories yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={categories} layout="vertical" barSize={16}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="category"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6b5c4e', fontFamily: 'DM Sans' }}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#1a1410',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fdfaf5',
                      fontSize: 12,
                    }}
                    cursor={{ fill: 'rgba(212,124,42,0.08)' }}
                  />
                  <Bar dataKey="count" fill="#d47c2a" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* AI Usage */}
        <div className="dashboard__ai-banner">
          <Sparkles size={20} />
          <div>
            <div className="dashboard__ai-title">AI Usage</div>
            <div className="dashboard__ai-sub">
              You've generated <strong>{overview.aiUsageCount}</strong> AI summaries in total, with{' '}
              <strong>{overview.aiSummariesGenerated}</strong> notes currently having AI insights.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
