// src/components/Login.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api';
import { toast } from 'react-toastify';

function Login() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.post('/auth/login', { login, password });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('login', res.data.login);

// Внутри handleLogin, после получения res.data.token:
try {
    const payload = JSON.parse(atob(res.data.token.split('.')[1]));
    console.log("Payload токена:", payload);

    // 1. Сохраняем ID
    const userId = payload.id || payload.sub || payload.userId;
    if (userId) localStorage.setItem('userId', String(userId));


    let nameToSave = 'Пользователь';

    if (payload.fullName && payload.fullName !== 'undefined') {
        nameToSave = payload.fullName;
    } else if (res.data.fullName && res.data.fullName !== 'undefined') {

        nameToSave = res.data.fullName;
    } else if (login && login.includes('@')) {

        nameToSave = login.split('@')[0];
    }

    localStorage.setItem('fullName', nameToSave);
    console.log(" fullName сохранен:", nameToSave);

} catch (decodeErr) {
    console.error(" Ошибка декодирования:", decodeErr);
    localStorage.setItem('userId', '1');
    localStorage.setItem('fullName', 'Пользователь');
}

      toast.success('Добро пожаловать!');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Неверный логин или пароль');
    }
  };

  // СТИЛИ В СТИЛЕ APPLE
  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#FFFFFF',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      padding: '20px'
    },
    formWrapper: {
      width: '100%',
      maxWidth: '400px',
      textAlign: 'center'
    },
    title: {
      fontSize: '28px',
      fontWeight: '600',
      color: '#1D1D1F',
      marginBottom: '40px',
      letterSpacing: '-0.5px'
    },
    inputGroup: {
      marginBottom: '16px',
      position: 'relative'
    },
    input: {
      width: '100%',
      padding: '16px',
      paddingRight: showPassword ? '48px' : '16px',
      fontSize: '17px',
      border: '1px solid #D2D2D7',
      borderRadius: '12px',
      outline: 'none',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s',
      background: '#FFFFFF'
    },
    eyeButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      padding: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#86868B'
    },
    button: {
      width: '100%',
      padding: '16px',
      fontSize: '17px',
      fontWeight: '500',
      color: '#FFFFFF',
      background: '#0071E3',
      border: 'none',
      borderRadius: '12px',
      cursor: 'pointer',
      marginTop: '10px',
      transition: 'background 0.2s'
    },
    link: {
      marginTop: '24px',
      fontSize: '14px',
      color: '#0071E3',
      textDecoration: 'none',
      display: 'inline-block'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formWrapper}>
        <h1 style={styles.title}>Task Manager</h1>

        <form onSubmit={handleLogin}>
          <div style={styles.inputGroup}>
            <input
              type="text"
              placeholder="Email или логин"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          {/* Поле пароля с глазком */}
          <div style={styles.inputGroup}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
              title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            >
              {showPassword ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>

          <button type="submit" style={styles.button}>
            Войти
          </button>
        </form>

        <Link to="/register" style={styles.link}>
          Нет аккаунта? Зарегистрироваться
        </Link>
      </div>
    </div>
  );
}

export default Login;