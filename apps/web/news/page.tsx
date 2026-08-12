import { prisma } from '@/db'; // Use @/db alias (or adjust to your db location)
import { NewsArticle } from '@prisma/client';

export const revalidate = 0; // Fresh updates on load

export default async function NewsPage() {
  const newsArticles: NewsArticle[] = await prisma.newsArticle.findMany({
    orderBy: [{ score: 'desc' }, { publishDate: 'desc' }],
    take: 20,
  });

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'HISTORIC':
        return { bg: '#7c3aed', color: '#fff' };
      case 'MAJOR':
        return { bg: '#dc2626', color: '#fff' };
      case 'SIGNIFICANT':
        return { bg: '#ea580c', color: '#fff' };
      case 'INTERESTING':
        return { bg: '#0284c7', color: '#fff' };
      default:
        return { bg: '#334155', color: '#94a3b8' };
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', color: '#fff' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        Central League News Feed
      </h1>

      {newsArticles.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>No news reported yet. Simulate a day to generate headlines!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {newsArticles.map((article: NewsArticle) => {
            const badgeStyle = getSeverityBadgeColor(article.severity);

            return (
              <div
                key={article.id}
                style={{
                  backgroundColor: '#1e293b',
                  padding: '1.25rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #334155',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span
                    style={{
                      backgroundColor: badgeStyle.bg,
                      color: badgeStyle.color,
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '0.25rem',
                      textTransform: 'uppercase',
                    }}
                  >
                    {article.severity}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Season {article.season} • Day {article.day}
                  </span>
                </div>

                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                  {article.headline}
                </h2>

                {article.subheadline && (
                  <h3 style={{ fontSize: '1rem', color: '#cbd5e1', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {article.subheadline}
                  </h3>
                )}

                <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
                  {article.content}
                </p>

                {article.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {article.tags.map((tag: string, idx: number) => (
                      <span
                        key={`${tag}-${idx}`}
                        style={{
                          backgroundColor: '#0f172a',
                          color: '#38bdf8',
                          fontSize: '0.75rem',
                          padding: '0.15rem 0.4rem',
                          borderRadius: '0.2rem',
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}