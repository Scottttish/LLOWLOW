import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Account.css';

// Импортируем компоненты
import AccountSidebar from './components/AccountSidebar/AccountSidebar';
import AccountProfile from './components/AccountProfile/AccountProfile';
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

  // ДАННЫЕ ИЗ БАЗЫ ДАННЫХ - исходные данные (только для чтения)
  const [userDataFromDB, setUserDataFromDB] = useState({
    firstName: '',
    email: '',
    phone: '',
    city: ''
  });

  // ДАННЫЕ ДЛЯ РЕДАКТИРОВАНИЯ - временные изменения
  const [userDataEditing, setUserDataEditing] = useState({
    firstName: '',
    email: '',
    phone: '',
    city: ''
  });

  // API функции
  const apiRequest = async (url, options = {}) => {
    try {
      console.log(`🚀 API Request: ${url}`, options);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ API Response:', data);
      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      throw error;
    }
  };

  // Загрузка профиля пользователя ИЗ БАЗЫ ДАННЫХ
  const loadUserProfile = async () => {
    if (!user?.id) {
      console.log('❌ No user ID available');
      return;
    }
    
    try {
      setLoading(true);
      console.log('📥 Loading user profile from database for user ID:', user.id);
      
      const profile = await apiRequest(`http://localhost:8080/api/user/${user.id}`);
      
      // Сохраняем данные ИЗ БАЗЫ ДАННЫХ
      const dbData = {
        firstName: profile.firstName || profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        city: profile.city || ''
      };
      
      setUserDataFromDB(dbData);
      
      console.log('✅ Profile loaded successfully from DB:', dbData);
      
    } catch (error) {
      console.error('❌ Failed to load profile from database:', error);
      setError('Не удалось загрузить профиль из базы данных');
    } finally {
      setLoading(false);
    }
  };

  // Обновление профиля пользователя В БАЗУ ДАННЫХ
  const updateUserProfile = async (profileData) => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('📤 Updating profile in database:', profileData);
      
      // Преобразуем данные для бэкенда
      const updateData = {
        name: profileData.firstName, // firstName -> name для бэкенда
        email: profileData.email,
        phone: profileData.phone,
        city: profileData.city,
      };
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });

      // ОБНОВЛЯЕМ ДАННЫЕ ИЗ БАЗЫ ДАННЫХ после успешного сохранения
      const newDbData = {
        firstName: updatedUser.firstName || updatedUser.name || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        city: updatedUser.city || ''
      };
      
      setUserDataFromDB(newDbData);
      
      // Обновляем контекст аутентификации
      updateUser(updatedUser);
      
      console.log('✅ Profile updated successfully in DB');
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Failed to update profile in database:', error);
      setError('Не удалось обновить профиль в базе данных');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Загрузка данных при монтировании
  useEffect(() => {
    if (user && user.id) {
      console.log('🔍 User detected, loading profile...', user);
      loadUserProfile();
    } else {
      console.log('❌ No user or user ID found');
    }
  }, [user]);

  // Обработчики для профиля
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Обновляем только временные данные для редактирования
    // НЕ трогаем данные из базы!
    setUserDataEditing(prev => ({
      ...prev,
      [name]: value
    }));
    
    console.log('✏️ Editing field changed:', name, value);
  };

  const handleSave = async () => {
    try {
      console.log('💾 Saving profile changes...');
      
      // Сохраняем временные данные В БАЗУ ДАННЫХ
      await updateUserProfile(userDataEditing);
      setIsEditing(false);
      setError('');
      
      console.log('✅ Changes saved successfully');
    } catch (error) {
      console.error('❌ Failed to save changes:', error);
    }
  };

  const handleCancel = () => {
    // При отмене - сбрасываем временные данные и выходим из режима редактирования
    setUserDataEditing({
      firstName: '',
      email: '',
      phone: '',
      city: ''
    });
    setIsEditing(false);
    setError('');
    
    console.log('❌ Edit cancelled');
  };

  const handleStartEditing = () => {
    // При начале редактирования копируем данные из базы во временные
    setUserDataEditing({ ...userDataFromDB });
    setIsEditing(true);
    
    console.log('✏️ Started editing mode, copied DB data:', userDataFromDB);
  };

  // Обработчики для локации
  const handleAddLocation = async (latitude, longitude) => {
    try {
      setLoading(true);
      console.log('📍 Updating location:', latitude, longitude);
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/location?latitude=${latitude}&longitude=${longitude}`, {
        method: 'POST',
      });

      updateUser(updatedUser);
      setError('');
      return true;
    } catch (error) {
      setError('Не удалось обновить локацию');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveLocation = async () => {
    try {
      setLoading(true);
      console.log('🗑️ Removing location...');
      
      const updatedUser = await apiRequest(`http://localhost:8080/api/user/${user.id}/location`, {
        method: 'DELETE',
      });

      updateUser(updatedUser);
      setError('');
      return true;
    } catch (error) {
      setError('Не удалось удалить локацию');
      return false;
    } finally {
      setLoading(false);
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

  // Обработчик клика на аватар
  const handleAvatarClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Обработчик изменения файла
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('📁 Selected file:', file.name);
      // Здесь можно добавить логику загрузки файла на сервер
      alert(`Файл "${file.name}" выбран для загрузки`);
    }
  };

  // Рендер активной секции
  const renderActiveSection = () => {
    switch (activeSection) {
      case 'account':
        return (
          <AccountProfile
            user={user}
            userData={isEditing ? userDataEditing : userDataFromDB} // Передаем правильные данные
            isEditing={isEditing}
            setIsEditing={handleStartEditing} // Используем наш обработчик
            onInputChange={handleInputChange}
            onAvatarClick={handleAvatarClick}
            onFileChange={handleFileChange}
            onSave={handleSave}
            onCancel={handleCancel}
            fileInputRef={fileInputRef}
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
            userData={isEditing ? userDataEditing : userDataFromDB}
            isEditing={isEditing}
            setIsEditing={handleStartEditing}
            onInputChange={handleInputChange}
            onAvatarClick={handleAvatarClick}
            onFileChange={handleFileChange}
            onSave={handleSave}
            onCancel={handleCancel}
            fileInputRef={fileInputRef}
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