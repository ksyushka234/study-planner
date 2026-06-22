// src/components/Dashboard/CreateTaskModal.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api'; // Убедись, что путь к твоему axios-клиенту верный

function CreateTaskModal({ newTask, setNewTask, employees, handleCreateTask, styles, onClose }) {
  const [aiSuggestedPriority, setAiSuggestedPriority] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);

  // Функция преобразования даты в формат для input type="datetime-local"
  const toInputFormat = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  };

  // Обработчик изменения описания с задержкой (debounce)
  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    setNewTask({ ...newTask, description: text });

    // Сбрасываем предыдущий таймер
    if (typingTimeout) clearTimeout(typingTimeout);

    // Если текст длиннее 15 символов, запускаем анализ через 800мс после последнего ввода
    if (text.length > 15) {
      setIsAnalyzing(true);
      const timeout = setTimeout(async () => {
        try {
          const response = await apiClient.post('/tasks/analyze', { description: text });
          const suggested = response.data.priority;

          // Подставляем HIGH автоматически, если ИИ так решил
          if (suggested === 'HIGH') {
            setNewTask(prev => ({ ...prev, priority: 'HIGH' }));
          }
          setAiSuggestedPriority(suggested);
        } catch (err) {
          console.error('Ошибка анализа ИИ:', err);
          setAiSuggestedPriority(null);
        } finally {
          setIsAnalyzing(false);
        }
      }, 800);

      setTypingTimeout(timeout);
    } else {
      setAiSuggestedPriority(null);
      setIsAnalyzing(false);
    }
  };

  // Очистка таймера при закрытии модалки
  useEffect(() => {
    return () => {
      if (typingTimeout) clearTimeout(typingTimeout);
    };
  }, [typingTimeout]);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(9,30,66,0.54)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(2px)'
    }}>
      <div style={{
        background: 'white', padding: '32px', borderRadius: '12px',
        width: '500px', maxWidth: '90vw', boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', color: '#172B4D' }}>
          Создание задачи
          <span style={{ display: 'block', fontSize: '12px', color: '#6B778C', fontWeight: '400', marginTop: '4px' }}>
            ИИ-анализ приоритета включен
          </span>
        </h3>

        {/* Название */}
        <input
          placeholder="Название задачи"
          value={newTask.title || ''}
          onChange={e => setNewTask({...newTask, title: e.target.value})}
          style={{...styles.input, width: '100%', boxSizing: 'border-box', marginBottom: '16px'}}
        />

        {/* Описание с live-анализом */}
        <textarea
          placeholder="Опишите задачу (ИИ оценит срочность по тексту)"
          value={newTask.description || ''}
          onChange={handleDescriptionChange} // 👈 Используем новый обработчик
          style={{...styles.input, width: '100%', height: '80px', boxSizing: 'border-box', marginBottom: '16px', resize: 'vertical'}}
        />

        {/* Даты в одну строку */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
           <div style={{ flex: 1 }}>
             <label style={{ fontSize: '11px', fontWeight: '600', color: '#5E6C84', marginBottom: '6px', display: 'block', textTransform: 'uppercase' }}>Начало</label>
             <input
                type="datetime-local"
                value={toInputFormat(newTask.startDateAt)}
                onChange={e => setNewTask({...newTask, startDateAt: e.target.value})}
                style={{...styles.input, width: '100%', boxSizing: 'border-box'}}
             />
           </div>
           <div style={{ flex: 1 }}>
             <label style={{ fontSize: '11px', fontWeight: '600', color: '#5E6C84', marginBottom: '6px', display: 'block', textTransform: 'uppercase' }}>Дедлайн</label>
             <input
                type="datetime-local"
                value={toInputFormat(newTask.deadlineAt)}
                onChange={e => setNewTask({...newTask, deadlineAt: e.target.value})}
                style={{...styles.input, width: '100%', boxSizing: 'border-box'}}
             />
           </div>
        </div>

        {/* Приоритет с индикатором ИИ */}
        <div style={{ marginBottom: '16px' }}>
          <select
            value={newTask.priority || 'MEDIUM'}
            onChange={e => setNewTask({...newTask, priority: e.target.value})}
            style={{...styles.input, width: '100%', boxSizing: 'border-box'}}
          >
            <option value="LOW"> Низкий</option>
            <option value="MEDIUM">🟡 Средний</option>
            <option value="HIGH">🔴 Высокий</option>
          </select>

          {/* Визуальная подсказка от ИИ */}
          <div style={{ marginTop: '6px', minHeight: '18px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isAnalyzing && <span style={{ color: '#6B778C' }}> Анализирую описание...</span>}
            {!isAnalyzing && aiSuggestedPriority === 'HIGH' && (
              <span style={{ color: '#FF5630', fontWeight: '600' }}>✨ ИИ рекомендует высокий приоритет</span>
            )}
            {!isAnalyzing && aiSuggestedPriority && aiSuggestedPriority !== 'HIGH' && (
              <span style={{ color: '#6B778C' }}>ℹ️ ИИ определил приоритет: {aiSuggestedPriority}</span>
            )}
          </div>
        </div>

        {/* Исполнитель */}
        <select
          value={newTask.assigneeUserId || ''}
          onChange={e => setNewTask({...newTask, assigneeUserId: Number(e.target.value)})}
          style={{...styles.input, width: '100%', boxSizing: 'border-box', marginBottom: '24px'}}
        >
          <option value="">Выберите исполнителя...</option>
          {employees.map(emp => (
            <option key={emp.userId} value={emp.userId}>
              {emp.fullName}
            </option>
          ))}
        </select>

        {/* Кнопки */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            onClick={onClose}
            style={{
              ...styles.btnPrimary, background: '#F4F5F7', color: '#172B4D',
              border: '1px solid #DFE1E6', fontWeight: '500'
            }}
          >
            Отмена
          </button>
          <button
            onClick={handleCreateTask}
            style={{...styles.btnPrimary, fontWeight: '600'}}
          >
            Создать задачу
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateTaskModal;