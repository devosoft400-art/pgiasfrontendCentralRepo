import React, { useState } from 'react';
import { LogIn, ShieldCheck, ChevronRight, Activity, Target, TrendingUp, XCircle, AlertCircle, X } from 'lucide-react';

/**
 * PGIAS Login/Home Page - Shows landing page with login modal popup
 */
const LoginPageComponent = ({ 
  isLoading = false,
  loginError = '',
  values = { loginId: '', password: '' },
  errors = {},
  touched = {},
  handleChange = () => {},
  handleBlur = () => {},
  handleLogin = () => {},
  handleKeyPress = () => {},
  generateCASLoginURL = () => '#',
}) => {
  const [showLoginModal, setShowLoginModal] = useState(false);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: '#1a202c',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Subtle Grid Background Pattern */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `radial-gradient(#e2e8f0 0.8px, transparent 0.8px)`,
        backgroundSize: '24px 24px',
        opacity: 0.5,
        zIndex: 0
      }}></div>

      {/* Navigation Bar */}
      <nav style={{
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 8%',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #eef2f6'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ backgroundColor: '#0066cc', padding: '6px', borderRadius: '8px' }}>
            <ShieldCheck size={24} color="white" />
          </div>
          <span style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px' }}>PGIAS</span>
        </div>

        <button
          onClick={() => setShowLoginModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#0066cc',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(0, 102, 204, 0.2)'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0052a3'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0066cc'}
        >
          <LogIn size={18} />
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <main style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '100px 20px',
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        <h2 style={{
          fontSize: 'clamp(32px, 5vw, 56px)',
          fontWeight: '800',
          color: '#0f172a',
          marginBottom: '24px',
          lineHeight: '1.1'
        }}>
          Welcome to <span style={{ color: '#0066cc' }}>PGIAS</span>
        </h2>

        <p style={{
          fontSize: 'clamp(16px, 2vw, 19px)',
          color: '#64748b',
          lineHeight: '1.6',
          marginBottom: '40px',
          maxWidth: '750px'
        }}>
          The platform facilitates the establishment of performance targets, 
          the update progress of the targets, and the assessment of achievements 
          to determine the percentage of PRIS Group Incentive (GI) earned by 
          the respective centres.
        </p>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => setShowLoginModal(true)}
            style={{
              padding: '16px 32px',
              fontSize: '16px',
              fontWeight: '600',
              backgroundColor: '#0066cc',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0052a3'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0066cc'}
          >
            Get Started <ChevronRight size={20} />
          </button>
        </div>

        {/* Feature Cards Snippet */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px',
          marginTop: '80px',
          width: '100%'
        }}>
          <div style={cardStyle}>
            <Target color="#0066cc" size={32} />
            <h4 style={cardTitleStyle}>Target Setting</h4>
            <p style={cardTextStyle}>Define and align performance benchmarks for your department.</p>
          </div>
          <div style={cardStyle}>
            <Activity color="#0066cc" size={32} />
            <h4 style={cardTitleStyle}>Progress Tracking</h4>
            <p style={cardTextStyle}>Real-time monitoring of achievement updates and milestones.</p>
          </div>
          <div style={cardStyle}>
            <TrendingUp color="#0066cc" size={32} />
            <h4 style={cardTitleStyle}>GI Analytics</h4>
            <p style={cardTextStyle}>Automated assessment of Group Incentive percentages.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '40px 20px',
        fontSize: '14px',
        color: '#94a3b8',
        borderTop: '1px solid #f1f5f9',
        position: 'relative',
        zIndex: 1
      }}>
        © 2026 Indian Space Research Organisation. All rights reserved.
      </footer>

      {/* Login Modal Backdrop */}
      {showLoginModal && (
        <div
          onClick={() => setShowLoginModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          {/* Modal Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              width: '100%',
              maxWidth: '420px',
              padding: '0',
              position: 'relative',
              animation: 'slideUp 0.3s ease'
            }}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '28px 32px',
              borderBottom: '1px solid #f0f0f0',
              background: 'linear-gradient(135deg, #f5f9ff 0%, #ffffff 100%)'
            }}>
              <div>
                <h2 style={{ margin: '0 0 4px 0', fontSize: '22px', fontWeight: '700', color: '#0066cc' }}>
                  Welcome to PGIAS
                </h2>
                <p style={{ margin: '0', fontSize: '13px', color: '#666' }}>
                  Sign in with your CAS credentials
                </p>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999',
                  transition: 'color 0.2s',
                }}
                onMouseOver={(e) => e.currentTarget.style.color = '#333'}
                onMouseOut={(e) => e.currentTarget.style.color = '#999'}
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '32px' }}>
              {/* Error Alert */}
              {loginError && (
                <div style={{ marginBottom: '20px', padding: '12px 16px', backgroundColor: '#fee', borderLeft: '4px solid #dc3545', borderRadius: '6px' }}>
                  <div style={{ fontSize: '13px', color: '#721c24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <XCircle size={18} style={{ flexShrink: 0 }} />
                    <span>{loginError}</span>
                  </div>
                </div>
              )}

              {/* Form */}
              <form onSubmit={(e) => { e.preventDefault(); }}>
                {/* Comment this while deploying to Live Production Server */}
                  <div className="mb-3">
                  <label className="form-label fw-semibold">Login ID</label>
                  <input
                    type="text"
                    className={`form-control form-control-lg ${touched.loginId && errors.loginId ? 'is-invalid' : touched.loginId ? 'is-valid' : ''}`}
                    placeholder="Enter your login ID"
                    value={values.loginId}
                    onChange={(e) => handleChange('loginId', e.target.value)}
                    onBlur={() => handleBlur('loginId')}
                    onKeyPress={handleKeyPress}
                  />
                  {touched.loginId && errors.loginId && (
                    <div className="invalid-feedback d-flex align-items-center">
                      <AlertCircle size={16} className="me-1" />
                      {errors.loginId}
                    </div>
                  )}
                </div>
                 

                <div className="mb-4">
                  <label className="form-label fw-semibold text-muted small">
                    <i>Password field disabled for testing - Login ID only required</i>
                  </label>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="btn btn-primary btn-lg w-100 mb-2"
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </button>
                {/* UNCOMMENT THIS WHILE DEPLOYING IN LIVE PRODUCTION SERVER */}
                {/* CAS Login Message */}
                {/* <div style={{ marginBottom: '28px', padding: '20px', backgroundColor: '#f0f8ff', borderRadius: '10px', borderLeft: '5px solid #0066cc', textAlign: 'center' }}>
                  <p style={{ fontSize: '14px', color: '#0052a3', margin: '0', fontWeight: '600' }}>
                    🔐 Central Authentication Service (CAS)
                  </p>
                  <p style={{ fontSize: '12px', color: '#0066cc', margin: '8px 0 0 0' }}>
                    Secure login using your ISRO credentials
                  </p>
                </div> */}

                {/* CAS Login Button - Primary */}
                {/* <a
                  href={generateCASLoginURL()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    padding: '16px 24px',
                    fontSize: '16px',
                    fontWeight: '700',
                    color: '#fff',
                    backgroundColor: '#0066cc',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 4px 15px rgba(0, 102, 204, 0.25)',
                    gap: '12px',
                    letterSpacing: '0.3px'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = '#0052a3';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 102, 204, 0.4)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = '#0066cc';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 102, 204, 0.25)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <LogIn size={20} />
                  <span>Continue with CAS</span>
                </a> */}
              </form>

              {/* Footer Help Section */}
              <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '24px', marginTop: '28px' }}>
                <div style={{ fontSize: '13px', textAlign: 'center', lineHeight: '1.8', color: '#666' }}>
                  <div style={{ marginBottom: '12px', fontWeight: '500', color: '#333' }}>Need help with CAS login?</div>
                  <div>
                    <a href="https://central-authentication.isro.dos.gov.in/CASClient/forgotpass.html" target="_blank" rel="noopener noreferrer" style={{ color: '#0066cc', textDecoration: 'none', fontWeight: '600', marginRight: '12px' }}>
                      Forgot Password?
                    </a>
                    <span style={{ color: '#ddd' }}>•</span>
                    <a href="https://central-authentication.isro.dos.gov.in/CASClient/signup.html" target="_blank" rel="noopener noreferrer" style={{ color: '#0066cc', textDecoration: 'none', fontWeight: '600', marginLeft: '12px' }}>
                      Sign Up
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// Reusable Styles
const cardStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.7)',
  padding: '32px',
  borderRadius: '16px',
  border: '1px solid #eef2f6',
  textAlign: 'left',
  transition: 'transform 0.3s ease',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
};

const cardTitleStyle = {
  fontSize: '18px',
  fontWeight: '700',
  margin: '16px 0 8px 0',
  color: '#1e293b'
};

const cardTextStyle = {
  fontSize: '14px',
  color: '#64748b',
  margin: 0,
  lineHeight: '1.5'
};

export default LoginPageComponent;



//    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
//       <div className="container">
//         <div className="row justify-content-center">
//           <div className="col-md-5 col-lg-4">
//             <div className="card shadow-lg border-0 rounded-4">
//               <div className="card-body p-5">
//                 <div className="text-center mb-4">
//                   {/* <div className="bg-primary bg-opacity-10 d-inline-flex p-3 rounded-circle mb-3">
//                     <IndianRupeeIcon size={40} className="text-primary" />
//                   </div> */}
//                   <h2 className="fw-bold text-dark mb-2">Welcome to PGIAS</h2>
//                   <p className="text-muted">The platform facilitates the establishment of performance targets, the update progress of the targets, and the assessment of achievements to determine the percentage of PRIS Group Incentive (GI) earned by the respective Centres</p>
//                 </div>

//                 {loginError && (
//                   <div className="alert alert-danger d-flex align-items-center" role="alert">
//                     <XCircle size={20} className="me-2" />
//                     <div>{loginError}</div>
//                   </div>
//                 )}

                // <div className="mb-3">
                //   <label className="form-label fw-semibold">Login ID</label>
                //   <input
                //     type="text"
                //     className={`form-control form-control-lg ${touched.loginId && errors.loginId ? 'is-invalid' : touched.loginId ? 'is-valid' : ''}`}
                //     placeholder="Enter your login ID"
                //     value={values.loginId}
                //     onChange={(e) => handleChange('loginId', e.target.value)}
                //     onBlur={() => handleBlur('loginId')}
                //     onKeyPress={handleKeyPress}
                //   />
                //   {touched.loginId && errors.loginId && (
                //     <div className="invalid-feedback d-flex align-items-center">
                //       <AlertCircle size={16} className="me-1" />
                //       {errors.loginId}
                //     </div>
                //   )}
                // </div>

//                 <div className="mb-4">
//                   <label className="form-label fw-semibold text-muted small">
//                     <i>Password field disabled for testing - Login ID only required</i>
//                   </label>
//                 </div>

//                 <button
//                   onClick={handleLogin}
//                   disabled={isLoading}
//                   className="btn btn-primary btn-lg w-100 mb-2"
//                 >
//                   {isLoading ? (
//                     <>
//                       <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
//                       Logging in...
//                     </>
//                   ) : (
//                     'Login to Dashboard'
//                   )}
//                 </button>

//                 <a
//                   href={generateCASLoginURL()}
//                   disabled={isLoading}
//                   className="btn btn-outline-primary btn-lg w-100 mb-3 text-decoration-none"
//                 >
//                   Login via CAS
//                 </a>

//                 <div className="mt-3 pt-3 border-top">
//                   <div className="small text-center">
//                     <div className="mb-2">
//                       <a href="https://central-authentication.isro.dos.gov.in/CASClient/forgotpass.html" target="_blank" rel="noopener noreferrer" className="text-primary text-decoration-none fw-semibold">
//                         Forgot Password?
//                       </a>
//                     </div>
//                     <div>
//                       Don't have an account?
//                       <a href="https://central-authentication.isro.dos.gov.in/CASClient/signup.html" target="_blank" rel="noopener noreferrer" className="text-primary text-decoration-none fw-semibold ms-1">
//                         Sign Up Here
//                       </a>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>