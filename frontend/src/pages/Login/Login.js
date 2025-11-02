import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';
import './Login.css';

// Импортируем изображения
import food1 from '../../assets/images/food1.jpg';
import food2 from '../../assets/images/food2.jpg';
import food3 from '../../assets/images/food3.jpg';
import food4 from '../../assets/images/food4.jpg';
import food5 from '../../assets/images/food5.jpg';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { handleGoogleAuth, loading: googleLoading } = useGoogleAuth();
  const googleButtonRef = useRef(null);

  const images = [food1, food2, food3, food4, food5];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  // Инициализация Google Auth при монтировании
  useEffect(() => {
    const initGoogleAuth = async () => {
      const result = await handleGoogleAuth();
      if (result && googleButtonRef.current) {
        googleButtonRef.current.appendChild(result.googleButton);
      }
    };

    initGoogleAuth();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      alert('Пожалуйста, заполните все поля');
      return;
    }

    setLoading(true);

    try {
      console.log('📤 Отправляю данные входа...');
      
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });
      
      console.log('📨 Статус ответа:', response.status);
      const data = await response.json();
      console.log('📊 Данные ответа:', data);
      
      if (data.success) {
        // Используем контекст для входа
        login(data.user);
        
        if (formData.rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        
        alert('✅ Вход выполнен успешно!');
        navigate('/');
      } else {
        alert('❌ ' + (data.message || 'Неверный email или пароль'));
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      alert('❌ Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  const handleIndicatorClick = (index) => {
    setCurrentImage(index);
  };

  return (
    <div className="login-container">
      <div className="form-container">
        <h1 className="login-title">Войти</h1>
        <p className="login-subtitle">
          Войдите, чтобы получить доступ к своей учетной записи
        </p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <div className="input-with-label">
              <span className="field-label">Почта</span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Введите вашу почту"
                required
                autoComplete="email"
              />
            </div>
          </div>
          
          <div className="input-group">
            <div className="input-with-label">
              <span className="field-label">Пароль</span>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Введите ваш пароль"
                required
                autoComplete="current-password"
              />
            </div>
          </div>
          
          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span className="checkmark"></span>
              Запомни меня
            </label>
            <a href="/forgot-password" className="forgot-password">
              Забыли пароль?
            </a>
          </div>
          
          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? '🔐 Вход...' : 'Войти'}
          </button>
        </form>
        
        <div className="social-login">
          <div 
            ref={googleButtonRef}
            className="google-button-container"
            style={{ position: 'relative', width: '100%' }}
          >
            <button 
              type="button" 
              className="google-button-custom"
              disabled={googleLoading}
            >
              <span className="google-icon">G</span>
              {googleLoading ? 'Подключение...' : 'Войти через Google'}
            </button>
          </div>
        </div>
        
        <p className="signup-link">
          Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
        </p>
      </div>

      <div className="login-images-container">
        <div className="login-image-slider">
          {images.map((image, index) => (
            <div 
              key={index} 
              className={`image-slide ${index === currentImage ? 'active' : ''}`}
            >
              <img src={image} alt={`Food ${index + 1}`} />
            </div>
          ))}
        </div>
        
        <div className="image-indicators">
          {images.map((_, index) => (
            <div
              key={index}
              className={`image-indicator ${index === currentImage ? 'active' : ''}`}
              onClick={() => handleIndicatorClick(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Login;