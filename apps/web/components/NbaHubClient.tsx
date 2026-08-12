'use client';

import React, { useState } from 'react';
import { AdvanceSeasonButton } from './AdvanceSeasonButton';
import { ResetButton } from './ResetButton';

interface NewsArticle {
  id: string | number;
  headline?: string;
  content: string;
  author?: string;
  authorHandle?: string;
  category?: string;
}

interface NbaHubClientProps {
  leagueState: {
    season: number;
    currentDay: number;
  };
  news: NewsArticle[];
}

export function NbaHubClient({ leagueState, news }: NbaHubClientProps) {
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const articles = news || [];
  const featured = articles[0];
  const sideArticles = articles.slice(1, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* BRANDING HEADER WITH SEASON STATUS & BUTTONS */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #2563eb', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ backgroundColor: '#2563eb', color: '#fff', fontWeight: '900', padding: '0.3rem 0.6rem', borderRadius: '4px', fontSize: '1.1rem', letterSpacing: '1px' }}>
            NBA.com
          </span>
          <h2 style={{ fontSize: '1.4rem', margin: 0, fontWeight: '800', color: '#f8fafc' }}>
            OFFICIAL LEAGUE MEDIA HUB
          </h2>
        </div>

        {/* HEADER CONTROLS */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 'bold' }}>
            {leagueState.season} SEASON — DAY {leagueState.currentDay}
          </span>
          <AdvanceSeasonButton />
          <ResetButton />
        </div>
      </div>

      {/* MAIN CONTENT GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        
        {/* FEATURED STORY CARD */}
        <div 
          onClick={() => featured && setSelectedArticle(featured)}
          style={{ 
            backgroundColor: '#1e293b', 
            borderRadius: '12px', 
            padding: '2rem', 
            border: '1px solid #334155',
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: featured ? 'pointer' : 'default'
          }}
        >
          <div>
            <span style={{ backgroundColor: '#cc0000', color: '#fff', fontSize: '0.7rem', fontWeight: 'bold', padding: '0.25rem 0.6rem', borderRadius: '4px', textTransform: 'uppercase' }}>
              BREAKING NEWS
            </span>
            <h1 style={{ fontSize: '2rem', marginTop: '1rem', marginBottom: '1rem', color: '#f8fafc', lineHeight: '1.2' }}>
              {featured ? (featured.headline || featured.content) : `${leagueState.season} Season Officially Tips Off Across the Nation!`}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>
              {featured ? featured.content : 'All teams have locked in their rosters. GMs around the league are preparing for an intense campaign.'}
            </p>
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '0.85rem' }}>
            <span>
              Author: <strong style={{ color: '#f8fafc' }}>{featured?.author || 'NBA.com Insider'}</strong> {featured?.authorHandle ? `(${featured.authorHandle})` : ''}
            </span>
            <span>Category: <strong style={{ color: '#38bdf8' }}>{featured?.category || 'General'}</strong></span>
          </div>
        </div>

        {/* RUMORS & ARTICLES SIDEBAR */}
        <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.25rem', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#38bdf8', borderBottom: '1px solid #334155', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🔥 Latest Headlines & Rumors
          </h3>

          {sideArticles.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Simulate days or publish news in Journalist Studio to populate league rumors!</p>
          ) : (
            sideArticles.map((article) => (
              <div 
                key={article.id} 
                onClick={() => setSelectedArticle(article)}
                style={{ borderBottom: '1px solid #334155', paddingBottom: '0.75rem', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: '#38bdf8', fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {article.category}
                  </span>
                  {article.authorHandle && (
                    <span style={{ fontSize: '0.65rem', color: '#64748b' }}>{article.authorHandle}</span>
                  )}
                </div>
                <h4 style={{ margin: '0.2rem 0', fontSize: '0.95rem', color: '#f1f5f9' }}>{article.headline || article.content.slice(0, 45) + '...'}</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>{article.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RECENT GAME RECAP TICKER SECTION */}
      <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.5rem', border: '1px solid #334155' }}>
        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.2rem', color: '#f8fafc' }}>📊 Game Recaps & Score Wire</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {articles.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setSelectedArticle(item)}
              style={{ padding: '1rem', backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', borderLeft: '4px solid #2563eb', cursor: 'pointer' }}
            >
              <h4 style={{ margin: '0 0 0.4rem 0', fontSize: '0.95rem', color: '#38bdf8' }}>{item.headline || item.content.slice(0, 50)}</h4>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>{item.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ARTICLE MODAL / POPUP */}
      {selectedArticle && (
        <div 
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setSelectedArticle(null)}
        >
          <div 
            style={{ backgroundColor: '#1e293b', padding: '2rem', borderRadius: '12px', maxWidth: '600px', width: '90%', border: '1px solid #334155', color: '#f8fafc' }}
            onClick={(e) => e.stopPropagation()}
          >
            <span style={{ backgroundColor: '#2563eb', color: '#fff', fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              {selectedArticle.category || 'NEWS'}
            </span>
            <h2 style={{ fontSize: '1.5rem', marginTop: '0.75rem' }}>{selectedArticle.headline || 'League Update'}</h2>
            <p style={{ color: '#cbd5e1', lineHeight: '1.6', margin: '1rem 0' }}>{selectedArticle.content}</p>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', borderTop: '1px solid #334155', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Author: {selectedArticle.author || 'Insider'} {selectedArticle.authorHandle ? `(${selectedArticle.authorHandle})` : ''}</span>
              <button 
                onClick={() => setSelectedArticle(null)}
                style={{ backgroundColor: '#cc0000', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}