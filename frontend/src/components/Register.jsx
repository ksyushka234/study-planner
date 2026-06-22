// frontend/src/components/Register.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

function Register() {
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    fullName: '',
    position: '',
    role: 'EMPLOYEE',
    departmentId: ''
  });

  const [departments, setDepartments] = useState([]);
  const [showPassword, setShowPassword] = useState(false); // 👈 Состояние для глазка
  const navigate = useNavigate();

  useEffect(() => {
    apiClient.get('/departments')
      .then(res => setDepartments(res.data))
      .catch(err => console.error("Не удалось загрузить отделы:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        departmentId: formData.departmentId ? Number(formData.departmentId) : null
      };

      await apiClient.post('/auth/register', payload);
      toast.success('Регистрация успешна! Теперь войдите.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ошибка регистрации');
    }
  };

  // Стили в стиле Apple/Jira
  const styles = {
    container: { maxWidth: '400px', margin: '50px auto', padding: '30px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' },
    title: { textAlign: 'center', marginBottom: '24px', fontSize: '24px', fontWeight: '600', color: '#172B4D' },
    inputGroup: { marginBottom: '16px', position: 'relative' },
    input: { width: '100%', padding: '12px 16px', border: '1px solid #DFE1E6', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' },
    eyeButton: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5E6C84' },
    select: { width: '100%', padding: '12px 16px', border: '1px solid #DFE1E6', borderRadius: '8px', fontSize: '14px', outline: 'none', background: 'white', appearance: 'none', cursor: 'pointer' },
    button: { width: '100%', padding: '14px', background: '#0052CC', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '15px', marginTop: '8px', transition: 'background 0.2s' },
    link: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#0052CC' }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Создать аккаунт</h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>

        <div style={styles.inputGroup}>
          <input name="login" placeholder="Email" value={formData.login} onChange={handleChange} required style={styles.input} />
        </div>

        {/* Поле пароля с глазком */}
        <div style={styles.inputGroup}>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Пароль"
            value={formData.password}
            onChange={handleChange}
            required
            style={{...styles.input, paddingRight: showPassword ? '48px' : '16px'}}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            )}
          </button>
        </div>

        <div style={styles.inputGroup}>
          <input name="fullName" placeholder="ФИО" value={formData.fullName} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.inputGroup}>
          <input name="position" placeholder="Должность" value={formData.position} onChange={handleChange} style={styles.input} />
        </div>

        <div style={styles.inputGroup}>
          <select name="departmentId" value={formData.departmentId} onChange={handleChange} style={styles.select} required>
            <option value="">-- Выберите отдел --</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        </div>

        <div style={styles.inputGroup}>
          <select name="role" value={formData.role} onChange={handleChange} style={styles.select}>
            <option value="EMPLOYEE">Сотрудник</option>
            <option value="MANAGER">Руководитель</option>
          </select>
        </div>

        <button type="submit" style={styles.button}>Зарегистрироваться</button>
      </form>

      <p style={styles.link}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
}

export default Register;