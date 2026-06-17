// [kiran] Hero Showcase Section displaying slogans and brand identity
import React from 'react';

const Hero: React.FC = () => {
  return (
    <div style={{
      position: 'relative',
      padding: '60px 20px',
      margin: '24px 0',
      borderRadius: 'var(--radius-lg)',
      background: 'linear-gradient(135deg, hsl(14, 85%, 25%) 0%, hsl(20, 85%, 15%) 100%)',
      color: 'white',
      overflow: 'hidden',
      boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
      animation: 'fadeIn 0.8s ease-out'
    }}>
      {/* Decorative background spice glows */}
      <div style={{
        position: 'absolute',
        top: '-50px',
        right: '-50px',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
        opacity: 0.35,
        filter: 'blur(30px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-80px',
        left: '-80px',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, var(--secondary) 0%, transparent 70%)',
        opacity: 0.25,
        filter: 'blur(30px)',
        pointerEvents: 'none'
      }} />

      <div className="container" style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '800px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px'
      }}>
        {/* Brand Badge */}
        <span style={{
          backgroundColor: 'rgba(255,255,255,0.15)',
          backdropFilter: 'blur(4px)',
          padding: '6px 16px',
          borderRadius: '50px',
          fontSize: '13px',
          fontWeight: 700,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          🌶️ कोल्हापूरची खरी चव 🌶️
        </span>

        {/* Title */}
        <h2 style={{
          fontSize: 'calc(24px + 2vw)',
          fontWeight: 800,
          color: 'white',
          textShadow: '0 2px 10px rgba(0,0,0,0.3)',
          fontFamily: 'var(--font-display)',
          lineHeight: 1.15
        }}>
          ⭐ सुप्रसिद्ध RK मसाले ⭐
        </h2>

        {/* Marathi Slogan */}
        <h3 style={{
          fontSize: 'calc(16px + 0.8vw)',
          fontWeight: 600,
          color: 'var(--secondary)',
          textShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          "एकदा वापरा… कायम RK च मागा!"
        </h3>

        {/* Description */}
        <p style={{
          fontSize: 'calc(13px + 0.2vw)',
          lineHeight: 1.6,
          color: 'rgba(255, 255, 255, 0.85)',
          maxWidth: '600px',
          margin: '8px 0'
        }}>
          कोल्हापूरची खरी तिखट, रंग आणि दरवळ आता तुमच्या स्वयंपाकघरात! 
          घरगुती पद्धतीने आणि शुद्ध घटकांपासून बनवलेल्या मसाल्यांनी बनवा हॉटेलसारखी चव – अगदी घरातच!
        </p>

        {/* Trust Badges */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginTop: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>
            <span>✅</span> 100% शुद्ध (Pure)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>
            <span>✅</span> कोणतीही भेसळ नाही
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>
            <span>🚚</span> ऑल इंडिया डिलिव्हरी
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
