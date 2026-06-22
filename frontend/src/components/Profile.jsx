// src/components/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api';
import { toast } from 'react-toastify';

function Profile() {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const userId = localStorage.getItem('userId');

  // Берем имя из localStorage
const storedName = localStorage.getItem('fullName');
// Если fullName нет или это заглушка "Пользователь", берем логин (email) и чистим его
const fallbackName = localStorage.getItem('login')
    ? localStorage.getItem('login').split('@')[0]
    : 'Пользователь';

const [userName, setUserName] = useState(
    (storedName && storedName !== 'Пользователь') ? storedName : fallbackName
);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Состояния для формы смены пароля
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    Promise.all([
      apiClient.get('/tasks').catch(() => ({data: []})),
      apiClient.get('/users/employees').catch(() => ({data: []}))
    ])
    .then(([tasksRes, empRes]) => {
      setTasks(tasksRes.data || []);
      setEmployees(empRes.data || []);
      setLoading(false);
    })
    .catch(err => {
      console.error("Ошибка загрузки:", err);
      setLoading(false);
    });
  }, [userId, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Функция смены пароля
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPass || !newPass) return;

    setIsChangingPass(true);
    try {
      // Убедись, что эндпоинт совпадает с тем, что есть на бэкенде
      await apiClient.put('/users/change-password', {
        oldPassword: oldPass,
        newPassword: newPass
      });

      toast.success('Пароль успешно изменен!');
      setShowPasswordForm(false);
      setOldPass('');
      setNewPass('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ошибка смены пароля. Проверьте старый пароль.');
    } finally {
      setIsChangingPass(false);
    }
  };

  if (loading) return <div style={{padding: '40px', textAlign: 'center'}}>Загрузка профиля...</div>;

  // --- АНАЛИТИКА МЕНЕДЖЕРА ---
  const teamWorkload = employees.map(emp => {
    const activeCount = tasks.filter(t =>
      t.assignee?.id === emp.id &&
      (t.status === 'IN_PROGRESS' || t.status === 'TODO')
    ).length;
    return { ...emp, activeCount };
  }).sort((a, b) => b.activeCount - a.activeCount);

  const criticalTasks = tasks.filter(t => {
    const isHighPriority = t.priority === 'HIGH' && t.status !== 'DONE';
    const isOverdue = t.deadlineAt && new Date(t.deadlineAt) < new Date() && t.status !== 'DONE';
    return isHighPriority || isOverdue;
  }).slice(0, 5);

  const totalActive = tasks.filter(t => t.status !== 'DONE').length;
  const overdueCount = tasks.filter(t => t.deadlineAt && new Date(t.deadlineAt) < new Date() && t.status !== 'DONE').length;

  // --- АНАЛИТИКА СОТРУДНИКА ---
  const getEmployeeStats = () => {
    const myTasks = tasks.filter(t => t.assignee?.userId == userId);
    const activeCount = myTasks.filter(t => t.status !== 'DONE').length;
    const doneCount = myTasks.filter(t => t.status === 'DONE').length;
    const overdue = myTasks.filter(t => t.status !== 'DONE' && t.deadlineAt && new Date(t.deadlineAt) < new Date()).length;

    // ✅ ПРАВИЛЬНЫЙ РАСЧЕТ ТОЧНОСТИ ИИ
    let totalAccuracy = 0;
    let tasksWithTime = 0;

    myTasks.forEach(t => {
        // Считаем только завершенные задачи, где есть и прогноз, и факт
        if (t.status === 'DONE' && t.aiEstimatedHours > 0 && t.actualHours > 0) {
            tasksWithTime++;

            // Считаем ошибку: насколько % факт отличается от прогноза
            const errorPercent = Math.abs(t.actualHours - t.aiEstimatedHours) / t.aiEstimatedHours * 100;

            // Точность = 100% минус ошибка (но не меньше 0%)
            const taskAccuracy = Math.max(0, 100 - errorPercent);

            totalAccuracy += taskAccuracy;
        }
    });

    // Если есть данные, считаем среднее. Если нет — ставим заглушку 0%
    const aiAccuracy = tasksWithTime > 0 ? Math.round(totalAccuracy / tasksWithTime) : 0;

    return { activeCount, doneCount, overdue, aiAccuracy, myTasks };
  };

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto', fontFamily: '-apple-system, sans-serif' }}>
        <button
                onClick={() => navigate('/dashboard')}
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  color: '#5E6C84', fontSize: '14px', fontWeight: '500',
                  marginBottom: '24px', padding: '0', transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#172B4D'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#5E6C84'}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Вернуться на доску
              </button>

      {/* ШАПКА ПРОФИЛЯ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px', background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#0052CC', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '700' }}>
          {userName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '24px', color: '#172B4D' }}>{userName}</h2>
          <p style={{ margin: 0, color: '#5E6C84', fontSize: '14px' }}>
            {role === 'MANAGER' ? 'Руководитель проекта' : 'Сотрудник'}
          </p>
        </div>
      </div>

      {/* БЛОК МЕНЕДЖЕРА */}
      {role === 'MANAGER' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <div style={styles.card}>
              <div style={styles.label}>Активных задач</div>
              <div style={{...styles.value, color: '#0052CC'}}>{totalActive}</div>
            </div>
            <div style={styles.card}>
              <div style={styles.label}>Просрочено</div>
              <div style={{...styles.value, color: overdueCount > 0 ? '#FF5630' : '#006644'}}>{overdueCount}</div>
            </div>
            <div style={styles.card}>
              <div style={styles.label}>Сотрудников</div>
              <div style={{...styles.value, color: '#172B4D'}}>{employees.length}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div style={styles.card}>
              <h3 style={{marginTop: 0, fontSize: '16px', color: '#172B4D', marginBottom: '16px'}}> Загрузка команды</h3>
              {teamWorkload.length === 0 ? <p style={{color:'#A5ADBA'}}>Нет данных о сотрудниках</p> : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                  {teamWorkload.map(emp => (
                    <div key={emp.id} style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                      <div style={{width: '32px', height: '32px', borderRadius: '50%', background: '#EBECF0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600'}}>
                        {(emp.fullName || '?').charAt(0)}
                      </div>
                      <div style={{flex: 1}}>
                        <div style={{fontSize: '14px', fontWeight: '500', marginBottom: '4px'}}>{emp.fullName}</div>
                        <div style={{height: '6px', background: '#EBECF0', borderRadius: '3px', overflow: 'hidden'}}>
                          <div style={{
                            height: '100%',
                            width: `${Math.min((emp.activeCount / 5) * 100, 100)}%`,
                            background: emp.activeCount > 4 ? '#FF5630' : emp.activeCount > 2 ? '#FF8B00' : '#006644',
                            transition: 'width 0.3s ease'
                          }} />
                        </div>
                      </div>
                      <div style={{fontSize: '12px', fontWeight: '600', color: '#5E6C84', width: '60px', textAlign: 'right'}}>
                        {emp.activeCount} зад.
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.card}>
              <h3 style={{marginTop: 0, fontSize: '16px', color: '#172B4D', marginBottom: '16px'}}>️ Требуют внимания</h3>
              {criticalTasks.length === 0 ? <p style={{color:'#A5ADBA'}}>Все задачи в порядке!</p> : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                  {criticalTasks.map(task => (
                    <div key={task.id} style={{padding: '12px', background: '#FFEBE6', borderRadius: '8px', borderLeft: '4px solid #FF5630'}}>
                      <div style={{fontSize: '14px', fontWeight: '600', color: '#DE350B', marginBottom: '4px'}}>{task.title}</div>
                      <div style={{fontSize: '12px', color: '#BF2600'}}>
                        {task.priority === 'HIGH' ? 'Высокий приоритет' : 'Просрочен дедлайн'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* БЛОК СОТРУДНИКА */}
      {role !== 'MANAGER' && (() => {
        const stats = getEmployeeStats();
        return (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div style={styles.card}>
                <div style={styles.label}>Активные задачи</div>
                <div style={{...styles.value, color: '#0052CC'}}>{stats.activeCount}</div>
              </div>
              <div style={styles.card}>
                <div style={styles.label}>Выполнено</div>
                <div style={{...styles.value, color: '#006644'}}>{stats.doneCount}</div>
              </div>
              <div style={styles.card}>
                <div style={styles.label}>Просрочено</div>
                <div style={{...styles.value, color: stats.overdue > 0 ? '#FF5630' : '#006644'}}>{stats.overdue}</div>
              </div>
              <div style={styles.card}>
                <div style={styles.label}>Точность ИИ</div>
                <div style={{...styles.value, color: '#6554C0'}}>{stats.aiAccuracy}%</div>
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={{marginTop: 0, fontSize: '16px', color: '#172B4D', marginBottom: '16px'}}>Мои текущие задачи</h3>
              {stats.myTasks.filter(t => t.status !== 'DONE').length === 0 ? (
                <p style={{color:'#A5ADBA'}}>Нет активных задач. Отличная работа!</p>
              ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                  {stats.myTasks.filter(t => t.status !== 'DONE').slice(0, 5).map(task => (
                    <div key={task.id} style={{padding: '12px', background: '#F4F5F7', borderRadius: '8px', borderLeft: '4px solid #0052CC'}}>
                      <div style={{fontSize: '14px', fontWeight: '600', color: '#172B4D', marginBottom: '4px'}}>{task.title}</div>
                      <div style={{fontSize: '12px', color: '#5E6C84'}}>
                        Статус: {task.status === 'TODO' ? 'Новая' : 'В работе'} • Дедлайн: {task.deadlineAt ? new Date(task.deadlineAt).toLocaleDateString('ru-RU') : '-'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        );
      })()}

      {/* ️ БЛОК СМЕНЫ ПАРОЛЯ (Общий для всех ролей) */}
      <div style={{...styles.card, marginTop: '24px'}}>
        <h3 style={{marginTop: 0, fontSize: '16px', color: '#172B4D', marginBottom: '16px'}}>Безопасность аккаунта</h3>

        {!showPasswordForm ? (
          <button
            onClick={() => setShowPasswordForm(true)}
            style={{
              background: '#F4F5F7', border: 'none', borderRadius: '6px',
              padding: '10px 16px', cursor: 'pointer', fontWeight: '500', color: '#172B4D',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = '#EBECF0'}
            onMouseLeave={(e) => e.target.style.background = '#F4F5F7'}
          >
            Изменить пароль
          </button>
        ) : (
          <form onSubmit={handleChangePassword} style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
            <input
              type="password"
              placeholder="Текущий пароль"
              value={oldPass}
              onChange={e => setOldPass(e.target.value)}
              required
              style={styles.input}
            />
            <input
              type="password"
              placeholder="Новый пароль"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              required
              minLength={6}
              style={styles.input}
            />
            <div style={{display: 'flex', gap: '8px'}}>
              <button
                type="submit"
                disabled={!oldPass || !newPass || isChangingPass}
                style={{
                  ...styles.button,
                  opacity: (!oldPass || !newPass || isChangingPass) ? 0.5 : 1,
                  flex: 1
                }}
              >
                {isChangingPass ? 'Сохранение...' : 'Сохранить новый пароль'}
              </button>
              <button
                type="button"
                onClick={() => {setShowPasswordForm(false); setOldPass(''); setNewPass('')}}
                style={{...styles.button, background: '#DFE1E6', color: '#172B4D', flex: 1}}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>

      {/* КНОПКА ВЫХОДА */}
      <button
        onClick={handleLogout}
        style={{
          width: '100%', marginTop: '32px', padding: '14px', border: 'none', borderRadius: '8px',
          background: '#FFEBE6', color: '#DE350B', fontWeight: '600', cursor: 'pointer',
          fontSize: '16px', transition: 'background 0.2s'
        }}
        onMouseEnter={(e) => e.target.style.background = '#FFBDAD'}
        onMouseLeave={(e) => e.target.style.background = '#FFEBE6'}
      >
        Выйти из аккаунта
      </button>

    </div>
  );
}

const styles = {
  card: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  label: { fontSize: '12px', color: '#5E6C84', textTransform: 'uppercase', fontWeight: '600', marginBottom: '8px' },
  value: { fontSize: '32px', fontWeight: '700', lineHeight: '1' },
  input: {
    width: '100%', padding: '12px 16px', border: '1px solid #DFE1E6', borderRadius: '8px',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s'
  },
  button: {
    padding: '12px', border: 'none', borderRadius: '8px', cursor: 'pointer',
    fontWeight: '600', fontSize: '14px', transition: 'opacity 0.2s', background: '#0052CC', color: 'white'
  }
};

export default Profile;