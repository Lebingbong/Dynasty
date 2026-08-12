'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createJournalistContent } from '@/app/actions/journalist';
import { ArticleCategory, NewsSeverity } from '@prisma/client';

const DEFAULT_REPORTER = {
  name: 'Shams Charania',
  handle: '@ShamsCharania',
  avatar: 'https://unavatar.io/twitter/ShamsCharania',
};

const REPORTER_PRESETS = [
  DEFAULT_REPORTER,
  { name: 'Adrian Wojnarowski', handle: '@wojespn', avatar: 'https://unavatar.io/twitter/wojespn' },
  { name: 'Chris Haynes', handle: '@ChrisBHaynes', avatar: 'https://unavatar.io/twitter/ChrisBHaynes' },
  { name: 'League Wire', handle: '@LeagueWire', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=LeagueWire' },
];

export default function JournalistPage() {
  const router = useRouter();

  const [format, setFormat] = useState<'ARTICLE' | 'TWEET'>('TWEET');
  const [author, setAuthor] = useState(DEFAULT_REPORTER.name);
  const [authorHandle, setAuthorHandle] = useState(DEFAULT_REPORTER.handle);
  const [authorAvatar, setAuthorAvatar] = useState(DEFAULT_REPORTER.avatar);
  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('TRADE_RUMOR');
  const [severity, setSeverity] = useState<NewsSeverity>('BREAKING');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 16));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  
  const applyPreset = (preset: typeof REPORTER_PRESETS[0]) => {
    setAuthor(preset.name);
    setAuthorHandle(preset.handle);
    setAuthorAvatar(preset.avatar);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const res = await createJournalistContent({
      format,
      headline: format === 'TWEET' ? (headline || content.slice(0, 40) + '...') : headline,
      subheadline,
      content,
      author,
      authorHandle,
      authorAvatar,
      category,
      severity,
      publishDate,
    });

    setIsSubmitting(false);

    if (res.success) {
      setStatus('Published successfully! Redirecting to Hub...');
      setHeadline('');
      setSubheadline('');
      setContent('');

      // Redirect to the NBA Hub and force fresh data fetch
      router.push('/');
      router.refresh();
    } else {
      setStatus('Failed to publish content.');
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '2rem auto', color: '#fff', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1rem' }}>🎙️ Journalist & Reporter Studio</h1>

      {status && <div style={{ padding: '0.75rem', background: '#059669', borderRadius: '0.375rem', marginBottom: '1rem' }}>{status}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: '#0f172a', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #1e293b' }}>
        
        {/* Format Toggle */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => setFormat('TWEET')}
            style={{ flex: 1, padding: '0.65rem', borderRadius: '0.25rem', background: format === 'TWEET' ? '#0284c7' : '#1e293b', color: '#fff', border: '1px solid #334155', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🐦 Tweet / Social Post
          </button>
          <button
            type="button"
            onClick={() => setFormat('ARTICLE')}
            style={{ flex: 1, padding: '0.65rem', borderRadius: '0.25rem', background: format === 'ARTICLE' ? '#0284c7' : '#1e293b', color: '#fff', border: '1px solid #334155', fontWeight: 'bold', cursor: 'pointer' }}
          >
            📰 Full Article
          </button>
        </div>

        {/* Presets */}
        <div>
          <label style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block', marginBottom: '0.4rem' }}>Quick Reporter Presets:</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {REPORTER_PRESETS.map((p) => (
              <button key={p.handle} type="button" onClick={() => applyPreset(p)} style={{ background: '#334155', color: '#fff', border: 'none', padding: '0.35rem 0.7rem', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Reporter Meta */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Author Name</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>@Handle</label>
            <input type="text" value={authorHandle} onChange={(e) => setAuthorHandle(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Avatar Image URL</label>
            <input type="text" value={authorAvatar} onChange={(e) => setAuthorAvatar(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
          </div>
        </div>

        {/* Category & Date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as ArticleCategory)} style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }}>
              <option value="TRADE_RUMOR">TRADE_RUMOR</option>
              <option value="CONFIRMED_TRADE">CONFIRMED_TRADE</option>
              <option value="FREE_AGENCY">FREE_AGENCY</option>
              <option value="INJURY_REPORT">INJURY_REPORT</option>
              <option value="GAME_RESULT">GAME_RESULT</option>
              <option value="LOCKER_ROOM_DRAMA">LOCKER_ROOM_DRAMA</option>
              <option value="OWNER_STATEMENT">OWNER_STATEMENT</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Severity</label>
            <select value={severity} onChange={(e) => setSeverity(e.target.value as NewsSeverity)} style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }}>
              <option value="BREAKING">BREAKING</option>
              <option value="HISTORIC">HISTORIC</option>
              <option value="MAJOR">MAJOR</option>
              <option value="SIGNIFICANT">SIGNIFICANT</option>
              <option value="INTERESTING">INTERESTING</option>
              <option value="ROUTINE">ROUTINE</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Custom Timestamp</label>
            <input type="datetime-local" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
          </div>
        </div>

        {format === 'ARTICLE' && (
          <>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Headline</label>
              <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Subheadline</label>
              <input type="text" value={subheadline} onChange={(e) => setSubheadline(e.target.value)} style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
            </div>
          </>
        )}

        <div>
          <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{format === 'TWEET' ? 'Tweet Text' : 'Article Body'}</label>
          <textarea rows={format === 'TWEET' ? 3 : 6} value={content} onChange={(e) => setContent(e.target.value)} required style={{ width: '100%', padding: '0.4rem', background: '#1e293b', border: '1px solid #334155', color: '#fff', borderRadius: '0.25rem' }} />
        </div>

        <button type="submit" disabled={isSubmitting} style={{ padding: '0.75rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.25rem', fontWeight: 'bold', cursor: 'pointer' }}>
          {isSubmitting ? 'Publishing...' : 'Publish Item'}
        </button>
      </form>
    </div>
  );
}