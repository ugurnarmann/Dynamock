// React import'unu kaldır

const Logo = () => (
  <div className="logo-container">
    <svg width="180" height="40" viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Elmaslar */}
      <path d="M10 8L14 4L18 8L14 12L10 8Z" fill="#0091EA" className="diamond primary"/>
      <path d="M18 16L22 12L26 16L22 20L18 16Z" fill="#49CC90" className="diamond secondary"/>
      <path d="M10 24L14 20L18 24L14 28L10 24Z" fill="#F93E3E" className="diamond tertiary"/>
      
      {/* DYNA yazısı */}
      <g className="brand-text">
        <text x="34" y="24" className="logo-text brand-dyna" 
          style={{
            fontFamily: 'Inter',
            fontWeight: '800',
            fontSize: '24px',
            letterSpacing: '-0.04em'
          }}>
          DYNA
        </text>
        
        {/* MOCK yazısı */}
        <text x="88" y="24" className="logo-text brand-mock"
          style={{
            fontFamily: 'Inter',
            fontWeight: '800',
            fontSize: '24px',
            letterSpacing: '-0.02em'
          }}>
          MOCK
        </text>
      </g>

      {/* Alt çizgi efekti */}
      <path d="M34 26h80" stroke="url(#gradient)" strokeWidth="2" strokeLinecap="round" opacity="0.3"/>
      
      {/* Gradient tanımı */}
      <defs>
        <linearGradient id="gradient" x1="34" y1="26" x2="114" y2="26">
          <stop offset="0%" stopColor="#0091EA"/>
          <stop offset="50%" stopColor="#49CC90"/>
          <stop offset="100%" stopColor="#F93E3E"/>
        </linearGradient>
      </defs>
    </svg>
  </div>
);

export default Logo; 