// src/components/Dashboard/EditTaskModal.jsx
import React, { useState, useEffect } from 'react';

function EditTaskModal({ task, onSave, onCancel, styles, getPriorityColor, getStatusColor, onEstimate }) {
  const [formData, setFormData] = useState(task);
  const [isSaving, setIsSaving] = useState(false);
  const [completedAtInput, setCompletedAtInput] = useState(''); // 👈 Новое состояние для даты завершения
  const [error, setError] = useState(null);

  // Синхронизация при открытии новой задачи
  useEffect(() => {
    setFormData(task);
    setError(null);
    setIsSaving(false);

    // Если задача уже завершена, подставляем её дату завершения в инпут
    if (task.status === 'DONE' && task.completedAt) {
      const date = new Date(task.completedAt);
      date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
      setCompletedAtInput(date.toISOString().slice(0, 16));
    } else {
      setCompletedAtInput('');
    }
  }, [task]);

  const toInputFormat = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  // Обработчик изменения даты завершения с авто-расчетом часов
  const handleCompletedAtChange = (e) => {
    const newDateStr = e.target.value;
    setCompletedAtInput(newDateStr);

    if (newDateStr && formData.startDateAt) {
      const start = new Date(formData.startDateAt);
      const end = new Date(newDateStr);

      // Считаем разницу в часах
      const diffMs = end - start;
      const hours = diffMs / (1000 * 60 * 60);

      // Обновляем actualHours в форме (округляем до 1 знака)
      if (hours >= 0) {
        handleChange('actualHours', Math.round(hours * 10) / 10);
      }
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // Если статус DONE и есть дата завершения, сохраняем её в formData
      if (formData.status === 'DONE' && completedAtInput) {
        const completedDate = new Date(completedAtInput);
        completedDate.setMinutes(completedDate.getMinutes() + completedDate.getTimezoneOffset());
        formData.completedAt = completedDate.toISOString();
      } else if (formData.status !== 'DONE') {
        // Если статус изменили с DONE на другой, сбрасываем дату завершения
        formData.completedAt = null;
        formData.actualHours = null;
      }

      await onSave(formData);
    } catch (err) {
      console.error("Ошибка в handleSubmit:", err);
      setError(err.response?.data?.message || "Ошибка при сохранении. Попробуйте еще раз.");
    } finally {
      setIsSaving(false);
    }
  };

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
        animation: 'fadeIn 0.2s ease-out', position: 'relative'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', color: '#172B4D' }}>
          Редактирование задачи
        </h3>

        {/* Сообщение об ошибке */}
        {error && (
          <div style={{
            background: '#FFEBE6', border: '1px solid #FFBDAD', color: '#DE350B',
            padding: '12px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Название */}
        <input
          value={formData.title || ''}
          onChange={e => handleChange('title', e.target.value)}
          style={{...styles.input, width: '100%', boxSizing: 'border-box', marginBottom: '16px'}}
          placeholder="Название задачи"
          disabled={isSaving}
        />

        {/* Описание */}
        <textarea
          value={formData.description || ''}
          onChange={e => handleChange('description', e.target.value)}
          style={{...styles.input, width: '100%', height: '80px', boxSizing: 'border-box', marginBottom: '16px', resize: 'vertical'}}
          placeholder="Описание"
          disabled={isSaving}
        />

        {/* Даты начала и дедлайна */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '11px', fontWeight: '600', color: '#5E6C84', marginBottom: '6px', display: 'block', textTransform: 'uppercase' }}>Начало</label>
            <input
              type="datetime-local"
              value={toInputFormat(formData.startDateAt)}
              onChange={e => handleChange('startDateAt', e.target.value)}
              style={{...styles.input, width: '100%', boxSizing: 'border-box'}}
              disabled={isSaving}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '11px', fontWeight: '600', color: '#5E6C84', marginBottom: '6px', display: 'block', textTransform: 'uppercase' }}>Дедлайн</label>
            <input
              type="datetime-local"
              value={toInputFormat(formData.deadlineAt)}
              onChange={e => handleChange('deadlineAt', e.target.value)}
              style={{...styles.input, width: '100%', boxSizing: 'border-box'}}
              disabled={isSaving}
            />
          </div>
        </div>

        {/* Приоритет и Статус */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <select
            value={formData.priority || 'MEDIUM'}
            onChange={e => handleChange('priority', e.target.value)}
            style={{...styles.input, flex: 1}}
            disabled={isSaving}
          >
            <option value="LOW"> Низкий</option>
            <option value="MEDIUM">🟡 Средний</option>
            <option value="HIGH">🔴 Высокий</option>
          </select>

          <select
            value={formData.status || 'TODO'}
            onChange={e => handleChange('status', e.target.value)}
            style={{...styles.input, flex: 1}}
            disabled={isSaving}
          >
            <option value="TODO">Новая</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="DONE">Готово</option>
          </select>
        </div>

        {/* 👇 НОВЫЙ БЛОК: Дата фактического завершения (появляется только при статусе DONE) */}
        {formData.status === 'DONE' && (
          <div style={{
            marginBottom: '24px',
            padding: '16px',
            background: '#E3FCEF',
            borderRadius: '8px',
            border: '1px solid #ABF5D1'
          }}>
            <label style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#006644',
              display: 'block',
              marginBottom: '8px',
              textTransform: 'uppercase'
            }}>
              📅 Фактическое время завершения
            </label>
            <input
              type="datetime-local"
              value={completedAtInput}
              onChange={handleCompletedAtChange}
              style={{...styles.input, width: '100%', boxSizing: 'border-box', borderColor: '#006644'}}
              disabled={isSaving}
            />
            <div style={{ fontSize: '11px', color: '#006644', marginTop: '6px' }}>
              ℹ️ Система автоматически рассчитает трудозатраты (Факт) на основе этой даты.
            </div>
          </div>
        )}

        {/* Прогресс */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ fontSize: '11px', fontWeight: '600', color: '#5E6C84', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>
            Прогресс выполнения: {formData.progressPercent || 0}%
          </label>
          <input
            type="range" min="0" max="100" step="5"
            value={formData.progressPercent || 0}
            onChange={e => handleChange('progressPercent', Number(e.target.value))}
            style={{ width: '100%', accentColor: '#0052CC', cursor: 'pointer' }}
            disabled={isSaving}
          />
        </div>

        {/* Виджет ИИ-оценки */}
        {task.aiEstimatedHours !== null && task.aiEstimatedHours !== undefined && (
          <div style={{ background: '#F0F7FF', border: '1px solid #B3D4FF', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#0052CC', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                ИИ-оценка сроков
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: '#172B4D' }}>Ожидалось: <b>{task.aiEstimatedHours} ч</b></span>
              <span style={{ fontSize: '13px', color: '#5E6C84' }}>Факт: <b>{formData.actualHours || '—'} ч</b></span>
            </div>
            <div style={{ height: '6px', background: '#EBECF0', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
              <div style={{
                height: '100%', background: '#6554C0', borderRadius: '3px',
                width: `${Math.min(((formData.actualHours || 0) / task.aiEstimatedHours) * 100, 100)}%`,
                transition: 'width 0.3s ease'
              }}></div>
            </div>
            <div style={{ marginTop: '8px', textAlign: 'right' }}>
              <button onClick={() => onEstimate(task.id)} style={{ background: 'transparent', border: 'none', color: '#0052CC', fontSize: '12px', cursor: 'pointer', fontWeight: '500', padding: 0 }}>
                🔄 Пересчитать оценку ИИ
              </button>
            </div>
          </div>
        )}

        {!task.aiEstimatedHours && (
          <button onClick={() => onEstimate(task.id)} style={{ width: '100%', padding: '10px', background: '#E3FCEF', color: '#006644', border: '1px solid #ABF5D1', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
             🤖 Оценить сроки через ИИ
          </button>
        )}

        {/* Кнопки действий */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            onClick={onCancel}
            disabled={isSaving}
            style={{ ...styles.btnPrimary, background: '#F4F5F7', color: '#172B4D', border: '1px solid #DFE1E6', fontWeight: '500' }}
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving}
            style={{ ...styles.btnPrimary, fontWeight: '600', opacity: isSaving ? 0.7 : 1 }}
          >
            {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditTaskModal;