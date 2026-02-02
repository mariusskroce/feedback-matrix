import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MessageSquare, Plus, X, Send, Loader2 } from 'lucide-react';

const SUPABASE_URL = "https://bpfrnwdcuhtrhjqwsacm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2yQlnPB5HuDzmUg9Y5dkWg_sSLtCwLt";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingPoint, setPendingPoint] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [hoveredFeedback, setHoveredFeedback] = useState(null);

  const containerRef = useRef(null);

  useEffect(() => {
    fetchFeedbacks();
    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feedbacks' }, 
      payload => setFeedbacks(prev => [...prev, payload.new]))
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  async function fetchFeedbacks() {
    try {
      const { data, error } = await supabase.from('feedbacks').select('*');
      if (error) throw error;
      if (data) setFeedbacks(data);
    } catch (err) {
      console.error("Fehler beim Laden:", err.message);
    }
  }

  const handleCanvasClick = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    setPendingPoint({ x, y });
    setError(null);
    setIsModalOpen(true);
  };

  const saveFeedback = async () => {
    if (!feedbackText.trim() || isSaving) return;
    setIsSaving(true);
    setError(null);

    try {
      const { error: supabaseError } = await supabase
        .from('feedbacks')
        .insert([{ 
          x_position: pendingPoint.x, 
          y_position: pendingPoint.y, 
          comment: feedbackText 
        }]);

      if (supabaseError) throw supabaseError;
      await fetchFeedbacks(); 
      setIsModalOpen(false);
      setFeedbackText('');
    } catch (err) {
      setError("Verbindung fehlgeschlagen. Bitte versuche es erneut.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8faff', minHeight: '100vh', padding: '20px', fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#1e293b' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
        
        .main-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 30px;
          align-items: start;
          max-width: 1200px;
          margin: 0 auto;
        }

        @media (min-width: 900px) {
          .main-grid { grid-template-columns: 1.8fr 1fr; }
        }

/* Pulsierende Animation für den Badge-Punkt */
.pulse-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  background-color: #4f46e5;
  border-radius: 50%;
  margin-right: 8px;
  position: relative; /* Bezugspunkt für ::after */
}

.pulse-dot::after {
  content: "";
  position: absolute;
  /* Exakte Zentrierung über dem Ursprungspunkt */
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  background-color: #4f46e5;
  border-radius: 50%;
  /* Startet mittig und dehnt sich nach außen aus */
  transform: translate(-50%, -50%) scale(1);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { 
    transform: translate(-50%, -50%) scale(1); 
    opacity: 0.8; 
  }
  100% { 
    transform: translate(-50%, -50%) scale(3.5); 
    opacity: 0; 
  }
}

        .spin { animation: spin 1s linear infinite; }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translate(-50%, 5px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
      
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '40px' }}>
          {/* Badge mit pulsierendem Punkt */}
          <div style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: '#eef2ff', color: '#4f46e5', padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '700', marginBottom: '20px' }}>
            <span className="pulse-dot"></span> Unterrichtstool
          </div>
          
          <h1 style={{ fontSize: 'clamp(32px, 6vw, 30px)', fontWeight: '800', margin: '0 0 16px 0', letterSpacing: '-1px' }}>
            Feedback-Matrix für <span style={{ color: '#4f46e5' }}>Web-Tools</span> im Unterricht
          </h1>
          
          {/* Dein gewünschter Textblock */}
          <p style={{ color: '#64748b', fontSize: 'clamp(10px, 2vw, 16px)', lineHeight: '1.6', maxWidth: '700px', margin: '0 auto' }}>
            Nach der Vorstellung und deinen ersten Versuchen einer Erstellung von Web-Apps, freue ich mich über Feedback. Klicke ins Raster, um deine Gedanken zu positionieren.
          </p>
        </header>

        <div className="main-grid">
          {/* MATRIX CONTAINER */}
          <div 
            ref={containerRef}
            onClick={handleCanvasClick}
            style={{ 
              aspectRatio: '1/1', backgroundColor: 'white', position: 'relative', 
              borderRadius: '24px', cursor: 'crosshair', border: '1px solid #f1f5f9',
              backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
              backgroundSize: '25px 25px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)'
            }}
          >
            <div style={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '1px', backgroundColor: '#e2e8f0' }}></div>
            <div style={{ position: 'absolute', left: '50%', top: 0, width: '1px', height: '100%', backgroundColor: '#e2e8f0' }}></div>
            
            <div style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', background: 'white', color: '#16a34a', padding: '6px 16px', borderRadius: '20px', fontSize: '15px', fontWeight: '800', border: '1.5px solid #dcfce7', zIndex: 5 }}>POSITIV</div>
            <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: 'white', color: '#e11d48', padding: '6px 16px', borderRadius: '20px', fontSize: '15px', fontWeight: '800', border: '1.5px solid #ffe4e6', zIndex: 5 }}>NEGATIV</div>
            <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', background: 'white', color: '#2563eb', padding: '6px 16px', borderRadius: '20px', fontSize: '15px', fontWeight: '800', border: '1.5px solid #dbeafe', zIndex: 5 }}>HILFREICH</div>
            <div style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'white', color: '#d97706', padding: '6px 16px', borderRadius: '20px', fontSize: '15px', fontWeight: '800', border: '1.5px solid #fef3c7', zIndex: 5 }}>HINDERLICH</div>

            {feedbacks.map(f => (
              <div 
                key={f.id}
                onMouseEnter={() => setHoveredFeedback(f)}
                onMouseLeave={() => setHoveredFeedback(null)}
                style={{
                  position: 'absolute',
                  left: `${((f.x_position + 1) / 2) * 100}%`,
                  top: `${((-f.y_position + 1) / 2) * 100}%`,
                  width: hoveredFeedback?.id === f.id ? '16px' : '12px',
                  height: hoveredFeedback?.id === f.id ? '16px' : '12px',
                  backgroundColor: '#4f46e5',
                  borderRadius: '50%', transform: 'translate(-50%, -50%)',
                  border: '2px solid white', 
                  boxShadow: hoveredFeedback?.id === f.id ? '0 0 15px rgba(79, 70, 229, 0.6)' : '0 0 10px rgba(79, 70, 229, 0.3)',
                  zIndex: hoveredFeedback?.id === f.id ? 100 : 10,
                  transition: 'all 0.2s ease-out',
                  cursor: 'pointer'
                }}
              >
                {hoveredFeedback?.id === f.id && (
                  <div style={{
                    position: 'absolute', bottom: '25px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '10px',
                    fontSize: '12px', whiteSpace: 'nowrap', pointerEvents: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)', zIndex: 101,
                    animation: 'fadeInUp 0.2s ease-out'
                  }}>
                    {f.comment}
                    <div style={{ position: 'absolute', bottom: '-4px', left: '50%', transform: 'translateX(-50%) rotate(45deg)', width: '8px', height: '8px', backgroundColor: '#1e293b' }}></div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* SIDEBAR */}
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
               <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '20px', fontWeight: '700' }}>
                <MessageSquare size={22} color="#4f46e5" /> Beiträge
              </h3>
              <span style={{ background: '#f1f5f9', padding: '4px 12px', borderRadius: '10px', fontSize: '14px', fontWeight: '700' }}>{feedbacks.length}</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
              {feedbacks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#cbd5e1' }}>
                   <div style={{ width: '64px', height: '64px', backgroundColor: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: '1px dashed #e2e8f0' }}>
                    <Plus size={24} />
                  </div>
                  <p style={{ fontSize: '15px', fontWeight: '500' }}>Noch keine Einträge.<br/>Klicke ins Raster, um den ersten Punkt zu setzen.</p>
                </div>
              ) : (
                feedbacks.map(f => (
                  <div key={f.id} style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '16px', fontSize: '14px', borderLeft: '4px solid #4f46e5', transition: 'transform 0.2s' }}>
                    {f.comment}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '800' }}>Dein Feedback</h2>
              <button onClick={() => !isSaving && setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X /></button>
            </div>
            {error && <div style={{ backgroundColor: '#fff1f2', color: '#e11d48', padding: '12px', borderRadius: '12px', fontSize: '14px', marginBottom: '15px' }}>{error}</div>}
            <textarea 
              disabled={isSaving}
              style={{ width: '100%', height: '120px', borderRadius: '16px', border: '2px solid #f1f5f9', padding: '16px', outline: 'none', fontSize: '16px', backgroundColor: '#f8fafc', resize: 'none', boxSizing: 'border-box' }}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Was denkst du hierzu?"
              autoFocus
            />
            <button 
              onClick={saveFeedback}
              disabled={isSaving || !feedbackText.trim()}
              style={{ 
                width: '100%', marginTop: '20px', padding: '16px', 
                backgroundColor: isSaving ? '#94a3b8' : '#4f46e5', 
                color: 'white', border: 'none', borderRadius: '16px', fontWeight: '700', 
                cursor: isSaving ? 'not-allowed' : 'pointer', fontSize: '16px', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
              }}
            >
              {isSaving ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
              {isSaving ? 'Wird gespeichert...' : 'Punkt setzen'}
            </button>
          </div>
        </div>
      )}
{/* FOOTER / HINWEIS */}
<footer style={{ 
  textAlign: 'center', 
  marginTop: '60px', 
  padding: '20px 0', 
  borderTop: '1px solid #e2e8f0',
  color: '#94a3b8',
  fontSize: '13px'
}}>
  <p style={{ margin: '0 0 8px 0' }}>
    Erstellt von <a href="https://github.com/mariusskroce" target="_blank" rel="noopener noreferrer" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>@mariusskroce</a>
  </p>
  <p style={{ margin: 0, opacity: 0.8 }}>
    Workshop zur Erstellung von Web-Apps • SET Februar 2026 • JBS Pinneberg
  </p>
</footer>    
</div>
  );
}