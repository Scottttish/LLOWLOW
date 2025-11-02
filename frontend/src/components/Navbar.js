import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  // Проверяем есть ли пользователь в localStorage при загрузке
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Слушаем изменения localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const scrollToFooter = () => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const footer = document.getElementById('footer');
        if (footer) {
          footer.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);
    } else {
      const footer = document.getElementById('footer');
      if (footer) {
        footer.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  };

  const scrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);
    } else {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleProfileClick = () => {
    // Редирект в зависимости от роли пользователя
    if (user?.role === 'business') {
      navigate('/business-account');
    } else {
      navigate('/account');
    }
  };

  const handleLogoClick = () => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCatalogClick = (e) => {
    e.preventDefault();
    navigate('/restaurants');
  };

  const handleNewsClick = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const newsSection = document.getElementById('catalog');
        if (newsSection) {
          newsSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);
    } else {
      const newsSection = document.getElementById('catalog');
      if (newsSection) {
        newsSection.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="logo" onClick={handleLogoClick} style={{cursor: 'pointer'}}>
          //LOW<span className="logo-low">LOW</span>
        </div>
        
        <div className="nav-right-section">
          <div className="nav-links">
            <a href="#main" className="nav-link" onClick={(e) => {
              e.preventDefault();
              if (location.pathname !== '/') {
                navigate('/');
              } else {
                scrollToSection('main');
              }
            }}>Главная</a>
            <a href="#catalog" className="nav-link" onClick={handleNewsClick}>Новости</a>
            <a href="/restaurants" className="nav-link" onClick={handleCatalogClick}>Каталог</a>
            <a href="#contacts" className="nav-link" onClick={(e) => {
              e.preventDefault();
              scrollToFooter();
            }}>Контакты</a>
          </div>
          
          {user ? (
            <div className="user-profile">
              <div 
                className="user-info" 
                onClick={handleProfileClick}
                style={{cursor: 'pointer'}}
              >
                <div className="user-avatar">
                  <div className="avatar-placeholder">
                    {user.name ? user.name.charAt(0).toUpperCase() : 
                     user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                  </div>
                </div>
                <div className="user-greeting">
                  <span className="welcome-text">
                    {user.role === 'business' ? 'Бизнес-аккаунт' : 'С возвращением'}
                  </span>
                  <span className="username">
                    {user.name || user.email}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <button className="login-btn" onClick={handleLoginClick}>Войти</button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;