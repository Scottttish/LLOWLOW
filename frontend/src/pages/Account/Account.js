import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Account.css';

// Импортируем компоненты
import AccountSidebar from './components/AccountSidebar/AccountSidebar';
import AccountProfile from './components/AccountProfile/AccountProfile';
import AccountCards from './components/AccountCards/AccountCards';
import AccountLocation from './components/AccountLocation/AccountLocation';
import AccountOrders from './components/AccountOrders/AccountOrders';
import AccountDialogs from './components/AccountDialogs/AccountDialogs';

const Account = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Состояния
  const [activeSection, setActiveSection] = useState('account');
  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Данные пользователя
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  // API функции
  const apiRequest = async (url, options = {}) => {
    try {
      console.log(`🚀 API Request: ${url}`, options);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      console.log('✅ API Response:', data);
      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      throw error;
    }
  };

  // Загрузка профиля пользователя
  const loadUserProfile = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('📥 Loading user profile...');
      
      const profile = await apiRequest(`http://localhost:8080/api/user/${user.id}`);
      
      setUserData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || ''
      });

      // Обновляем контекст аутентификации
      updateUser(profile);
      
      console.log('✅ Profile loaded successfully');
      
    } catch (error) {
      console.error('❌ Failed to load profile:', error);
      setError('Не удалось загрузить профиль: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Обновление профиля пользователя
  const updateUserProfile = async (profileData) => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('📤 Updating profile:', profileData);
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });

      // Обновляем локальное состояние
      setUserData(profileData);
      
      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Profile updated successfully');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to update profile:', error);
      setError('Не удалось обновить профиль: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Добавление/обновление карты
  const addOrUpdateCard = async (cardData) => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('💳 Updating card:', cardData);
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/card`, {
        method: 'POST',
        body: JSON.stringify(cardData),
      });

      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Card updated successfully');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to update card:', error);
      setError('Не удалось обновить карту: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Удаление карты
  const removeCard = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('🗑️ Removing card...');
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/card`, {
        method: 'DELETE',
      });

      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Card removed successfully');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to remove card:', error);
      setError('Не удалось удалить карту: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Добавление/обновление локации
  const addOrUpdateLocation = async (latitude, longitude) => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('📍 Updating location:', latitude, longitude);
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/location`, {
        method: 'POST',
        body: JSON.stringify({ latitude, longitude }),
      });

      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Location updated successfully');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to update location:', error);
      setError('Не удалось обновить локацию: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Удаление локации
  const removeLocation = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('🗑️ Removing location...');
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/location`, {
        method: 'DELETE',
      });

      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Location removed successfully');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to remove location:', error);
      setError('Не удалось удалить локацию: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Загрузка данных при монтировании
  useEffect(() => {
    if (user) {
      loadUserProfile();
    }
  }, [user]);

  // Обработчики для профиля
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      await updateUserProfile(userData);
      setIsEditing(false);
      setError('');
    } catch (error) {
      // Ошибка уже обработана в updateUserProfile
    }
  };

  const handleCancel = () => {
    loadUserProfile(); // Перезагружаем данные с сервера
    setIsEditing(false);
    setError('');
  };

  // Обработчики для карт
  const handleAddCard = async (cardData) => {
    try {
      await addOrUpdateCard(cardData);
      setError('');
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleDeleteCard = async () => {
    try {
      await removeCard();
      setError('');
      return true;
    } catch (error) {
      return false;
    }
  };

  // Обработчики для локации
  const handleAddLocation = async (latitude, longitude) => {
    try {
      await addOrUpdateLocation(latitude, longitude);
      setError('');
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleRemoveLocation = async () => {
    try {
      await removeLocation();
      setError('');
      return true;
    } catch (error) {
      return false;
    }
  };

  // Обработчики для диалогов
  const handleLogoutClick = () => {
    setShowLogoutDialog(true);
  };

  const handleDeleteAccountClick = () => {
    setShowDeleteDialog(true);
  };

  const handleLogoutConfirm = () => {
    logout();
    navigate('/');
    setShowLogoutDialog(false);
  };

  const handleDeleteConfirm = () => {
    logout();
    navigate('/');
    setShowDeleteDialog(false);
  };

  const handleCancelDialog = () => {
    setShowLogoutDialog(false);
    setShowDeleteDialog(false);
  };

  // Рендер активной секции
  const renderActiveSection = () => {
    switch (activeSection) {
      case 'account':
        return (
          <AccountProfile
            user={user}
            userData={userData}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            onInputChange={handleInputChange}
            onSave={handleSave}
            onCancel={handleCancel}
            loading={loading}
            error={error}
          />
        );
      
      case 'cards':
        return (
          <AccountCards 
            user={user}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            loading={loading}
            error={error}
          />
        );
      
      case 'location':
        return (
          <AccountLocation 
            user={user}
            onAddLocation={handleAddLocation}
            onRemoveLocation={handleRemoveLocation}
            loading={loading}
            error={error}
          />
        );
      
      case 'orders':
        return <AccountOrders />;
      
      case 'delete':
        return (
          <div className="account-section">
            <h2 className="section-title">Удаление аккаунта</h2>
            <div className="delete-warning">
              <p className="warning-text">
                Внимание: Удаление аккаунта приведет к полной потере всех ваших данных. 
                Это действие нельзя отменить.
              </p>
              <button className="delete-account-btn" onClick={handleDeleteAccountClick}>
                Удалить аккаунт
              </button>
            </div>
          </div>
        );
      
      default:
        return (
          <AccountProfile
            user={user}
            userData={userData}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            onInputChange={handleInputChange}
            onSave={handleSave}
            onCancel={handleCancel}
            loading={loading}
            error={error}
          />
        );
    }
  };

  return (
    <div className="account-page">
      {/* Ошибка */}
      {error && (
        <div className="error-notification">
          <div className="error-content">
            <p>{error}</p>
            <button 
              className="error-close"
              onClick={() => setError('')}
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      {/* Основной контент */}
      <div className="account-container">
        <AccountSidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          user={user}
          onLogout={handleLogoutClick}
          onDeleteAccount={handleDeleteAccountClick}
        />
        
        <div className="account-content">
          {loading && (
            <div className="loading-overlay">
              <div className="loading-spinner"></div>
              <p>Загрузка...</p>
            </div>
          )}
          {renderActiveSection()}
        </div>
      </div>

      {/* Диалоговые окна */}
      <AccountDialogs
        showLogoutDialog={showLogoutDialog}
        showDeleteDialog={showDeleteDialog}
        onLogoutConfirm={handleLogoutConfirm}
        onDeleteConfirm={handleDeleteConfirm}
        onCancelDialog={handleCancelDialog}
      />
    </div>
  );
};

export default Account;