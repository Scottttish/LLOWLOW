import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';
import './Register.css';

// Импортируем изображения
import food1 from '../../assets/images/food1.jpg';
import food2 from '../../assets/images/food2.jpg';
import food3 from '../../assets/images/food3.jpg';
import food4 from '../../assets/images/food4.jpg';
import food5 from '../../assets/images/food5.jpg';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });

  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const navigate = useNavigate();
  const { login } = useAuth(); // Используем контекст
  const { handleGoogleAuth, loading: googleLoading } = useGoogleAuth();

  const images = [food1, food2, food3, food4, food5];

  // Автоматическая смена фоток
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Пароли не совпадают');
      return;
    }
    
    if (!formData.agreeTerms) {
      alert('Необходимо согласиться с условиями');
      return;
    }

    if (formData.password.length < 6) {
      alert('Пароль должен содержать минимум 6 символов');
      return;
    }

    setLoading(true);

    try {
      console.log('📤 Отправляю данные регистрации...');
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || '',
          password: formData.password,
          confirmPassword: formData.confirmPassword
        }),
      });
      
      console.log('📨 Статус ответа:', response.status);
      const data = await response.json();
      console.log('📊 Данные ответа:', data);
      
      if (data.success) {
        // Используем контекст для входа после регистрации
        login(data.user); // Это обновит состояние в AuthContext
        
        alert('✅ Регистрация успешна!');
        navigate('/');
      } else {
        alert('❌ ' + (data.message || 'Ошибка при регистрации'));
      }
    } catch (error) {
      console.error('💥 Registration error:', error);
      alert('❌ Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    try {
      await handleGoogleAuth();
    } catch (error) {
      console.error('Google registration error:', error);
      alert('Ошибка Google регистрации');
    }
  };

  const handleIndicatorClick = (index) => {
    setCurrentImage(index);
  };

  return (
    <div className="register-container">
      <div className="register-images-container">
        <div className="register-image-slider">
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

      <div className="form-container">
        <h1 className="register-title">Добро пожаловать</h1>
        <p className="register-subtitle">
          LOW.LOW - платформа, который спасает продукты перед сроком, продавая их дешевле
        </p>
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="input-group">
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Имя"
              required
              autoComplete="name"
            />
          </div>
          
          <div className="input-group">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Почта"
              required
              autoComplete="email"
            />
          </div>

          <div className="input-group">
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Телефон (необязательно)"
              autoComplete="tel"
            />
          </div>
          
          <div className="input-group">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Пароль"
              required
              autoComplete="new-password"
              minLength="6"
            />
          </div>
          
          <div className="input-group">
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Подтвердите пароль"
              required
              autoComplete="new-password"
            />
          </div>
          
          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
              />
              <span className="checkmark"></span>
              Я согласен с условиями пользовательского соглашения
            </label>
          </div>
          
          <button 
            type="submit" 
            className="register-button"
            disabled={loading}
          >
            {loading ? '📝 Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <div className="social-login">
          <button 
            type="button" 
            className="google-button"
            onClick={handleGoogleRegister}
            disabled={googleLoading}
          >
            <span className="google-icon">G</span>
            {googleLoading ? 'Подключение к Google...' : 'Зарегистрироваться через Google'}
          </button>
        </div>
        
        <p className="login-link">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;