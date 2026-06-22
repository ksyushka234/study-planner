// src/components/Dashboard/TaskBoard.jsx
import React, { useState } from 'react';
import EditTaskModal from './EditTaskModal'; // 👈 Импортируем модалку редактирования
import apiClient from '../../api';           // 👈 Импортируем настроенный axios-клиент
import { toast } from 'react-toastify';      // 👈 Для уведомлений об успехе/ошибке

/**
 * Карточка задачи (Jira-style)
 */
const TaskCard = ({
  task,
  role,
  onEdit,
  getPriorityColor,
  getStatusColor,
  setDeleteConfirmId,
  onUpdateStatus,
  onUpdateProgress
}) => {
  const pCol = getPriorityColor(task.priority);
  const sCol = getStatusColor(task.status);

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '6px',
        padding: '12px',
        marginBottom: '8px',
        boxShadow: '0 1px 2px rgba(9,30,66,0.15)',
        cursor: role === 'MANAGER' ? 'pointer' : 'default',
        borderLeft: `4px solid ${pCol.bar}`,
        transition: 'box-shadow 0.2s ease'
      }}
      onClick={() => role === 'MANAGER' && onEdit(task)}
      onMouseEnter={(e) => {
        if (role === 'MANAGER') e.currentTarget.style.boxShadow = '0 4px 8px rgba(9,30,66,0.2)';
      }}
      onMouseLeave={(e) => {
        if (role === 'MANAGER') e.currentTarget.style.boxShadow = '0 1px 2px rgba(9,30,66,0.15)';
      }}
    >
      {/* Заголовок задачи */}
      <div style={{
        fontSize: '14px',
        fontWeight: '500',
        marginBottom: '8px',
        lineHeight: '1.4',
        color: '#172B4D'
      }}>
        {task.title}
      </div>

      {/* Бейдж ИИ-оценки времени */}
      {task.aiEstimatedHours && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          background: '#E3FCEF',
          color: '#006644',
          padding: '2px 8px',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: '600',
          marginBottom: '8px'
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a10 10 0 1 0 10 10H12V2z"></path>
            <path d="M12 12L2.5 9.5"></path>
          </svg>
          ~{task.aiEstimatedHours} ч
        </div>
      )}

      {/* Секция прогресса (только для задач "В работе") */}
      {task.status === 'IN_PROGRESS' && (
        <div style={{ marginTop: '8px', marginBottom: '12px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: '#5E6C84',
            marginBottom: '4px'
          }}>
            <span>Прогресс</span>
            <span style={{ fontWeight: '600', color: '#172B4D' }}>{task.progressPercent || 0}%</span>
          </div>

          {/* Визуальная полоска прогресса */}
          <div style={{
            height: '4px',
            background: '#EBECF0',
            borderRadius: '2px',
            overflow: 'hidden',
            marginBottom: '8px'
          }}>
            <div style={{
              height: '100%',
              width: `${task.progressPercent || 0}%`,
              background: '#0052CC',
              borderRadius: '2px',
              transition: 'width 0.3s ease'
            }} />
          </div>

          {/* Ползунок изменения прогресса (только для сотрудника) */}
          {role !== 'MANAGER' && onUpdateProgress && (
            <div style={{ marginTop: '4px' }}>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={task.progressPercent || 0}
                onChange={(e) => {
                  const newPercent = Number(e.target.value);
                  onUpdateProgress(task.id, newPercent);
                }}
                style={{
                  width: '100%',
                  margin: '0',
                  padding: '0',
                  boxSizing: 'border-box',
                  accentColor: '#0052CC',
                  cursor: 'pointer',
                  height: '6px',
                  background: 'transparent'
                }}
                title="Перетащи, чтобы изменить прогресс"
              />
            </div>
          )}
        </div>
      )}

      {/* Нижняя панель: Теги, Кнопки, Аватар, Дата */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '11px',
        color: '#6B778C'
      }}>

        {/* Теги приоритета и статуса */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <span style={{
            padding: '2px 6px',
            borderRadius: '3px',
            fontWeight: '700',
            fontSize: '10px',
            background: pCol.bg,
            color: pCol.color,
            textTransform: 'uppercase'
          }}>
            {task.priority === 'HIGH' ? 'Высокий' : task.priority === 'LOW' ? 'Низкий' : 'Средний'}
          </span>
          <span style={{
            padding: '2px 6px',
            borderRadius: '3px',
            fontWeight: '700',
            fontSize: '10px',
            background: sCol.bg,
            color: sCol.color,
            textTransform: 'uppercase'
          }}>
            {task.status === 'TODO' ? 'Новая' : task.status === 'IN_PROGRESS' ? 'В работе' : 'Готово'}
          </span>
        </div>

        {/* Правая часть: Кнопки действий, Аватар, Дедлайн, Удаление */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

          {/* Кнопки смены статуса для сотрудника */}
          {role !== 'MANAGER' && onUpdateStatus && (
            <>
              {task.status === 'TODO' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateStatus(task.id, 'IN_PROGRESS');
                  }}
                  title="Взять в работу"
                  style={{
                    border: 'none',
                    background: '#DEEBFF',
                    color: '#0052CC',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  ▶ В работу
                </button>
              )}

              {task.status === 'IN_PROGRESS' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateStatus(task.id, 'DONE');
                  }}
                  title="Завершить задачу"
                  style={{
                    border: 'none',
                    background: '#E3FCEF',
                    color: '#006644',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  ✅ Готово
                </button>
              )}
            </>
          )}

          {/* Аватар исполнителя */}
          {task.assignee?.fullName && (
            <div
              title={task.assignee.fullName}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#0052CC',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: '600'
              }}
            >
              {task.assignee.fullName.charAt(0).toUpperCase()}
            </div>
          )}

          {/* Дата дедлайна */}
          {task.deadlineAt && (
            <span style={{ fontWeight: '500', fontSize: '11px', color: '#6B778C' }}>
              {new Date(task.deadlineAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
            </span>
          )}

          {/* Кнопка удаления (только для менеджера) */}
          {role === 'MANAGER' && setDeleteConfirmId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDeleteConfirmId(task.id);
              }}
              style={{
                marginLeft: '4px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#FF5630',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                borderRadius: '4px',
                opacity: 0.7,
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
              onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
              title="Удалить задачу"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Основной компонент Канбан-доски
 */
function TaskBoard({
  tasks,
  role,
  styles,
  getPriorityColor,
  getStatusColor,
  setDeleteConfirmId,
  handleUpdateStatus,
  handleUpdateProgress,
  onTasksChange
}) {
  // Состояние для управления открытием модалки редактирования
  const [editingTask, setEditingTask] = useState(null);

  /**
   * Функция сохранения изменений задачи через API
   */
  const handleSaveTask = async (updatedTaskData) => {
    try {
      console.log("Отправляем обновление задачи:", updatedTaskData);

      // PUT запрос на бэкенд
const response = await apiClient.put(`/tasks/${updatedTaskData.id}`, updatedTaskData);

      // Обновляем локальный стейт задач через колбэк родителя
      if (onTasksChange) {
        onTasksChange(prevTasks =>
          prevTasks.map(t => t.id === updatedTaskData.id ? response.data : t)
        );
      }

      toast.success("Задача успешно обновлена!");
      setEditingTask(null); // Закрываем модалку при успехе
    } catch (err) {
      console.error("Ошибка при сохранении задачи:", err);
      // Пробрасываем ошибку дальше, чтобы EditTaskModal показал сообщение пользователю
      throw err;
    }
  };

  /**
   * Функция пересчета ИИ-оценки времени
   */
  const handleEstimateTask = async (taskId) => {
    try {
      await apiClient.post(`/tasks/${taskId}/estimate`);
      toast.success("ИИ пересчитал оценку времени!");

      // Перезагружаем весь список задач, чтобы получить актуальные данные
      if (onTasksChange) {
        // В идеале здесь должен быть отдельный fetch одной задачи,
        // но для простоты можно вызвать глобальную перезагрузку или просто закрыть модалку
        window.location.reload();
      }
    } catch (err) {
      console.error("Ошибка при оценке задачи:", err);
      toast.error("Не удалось пересчитать оценку");
    }
  };

  // Конфигурация колонок Канбан-доски
  const columns = [
    { id: 'TODO', title: 'НОВЫЕ / BACKLOG' },
    { id: 'IN_PROGRESS', title: 'В РАБОТЕ' },
    { id: 'DONE', title: 'ГОТОВО' }
  ];

  return (
    <>
      {/* Контейнер колонок */}
      <div style={{
        display: 'flex',
        gap: '16px',
        height: 'calc(100vh - 200px)',
        overflowX: 'auto',
        paddingBottom: '20px',
        alignItems: 'flex-start'
      }}>
        {columns.map(status => (
          <div
            key={status.id}
            style={{
              flex: '1 1 300px',
              minWidth: '300px',
              background: '#EBECF0',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '100%'
            }}
          >
            {/* Заголовок колонки со счетчиком */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              padding: '0 4px'
            }}>
              <span style={{
                fontSize: '12px',
                fontWeight: '700',
                color: '#5E6C84',
                textTransform: 'uppercase'
              }}>
                {status.title}
              </span>
              <span style={{
                background: '#DFE1E6',
                color: '#5E6C84',
                borderRadius: '10px',
                padding: '2px 8px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {tasks.filter(t => t.status === status.id).length}
              </span>
            </div>

            {/* Список задач в колонке */}
            <div style={{
              overflowY: 'auto',
              flex: 1,
              paddingRight: '4px',
              minHeight: '50px'
            }}>
              {tasks
                .filter(t => t.status === status.id)
                .map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    role={role}
                    onEdit={setEditingTask}
                    onUpdateStatus={handleUpdateStatus}
                    onUpdateProgress={handleUpdateProgress}
                    getPriorityColor={getPriorityColor}
                    getStatusColor={getStatusColor}
                    setDeleteConfirmId={setDeleteConfirmId}
                  />
                ))}

              {/* Пустое состояние колонки */}
              {tasks.filter(t => t.status === status.id).length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#A5ADBA',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#DFE1E6" strokeWidth="1.5">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                  </svg>
                  <div>
                    <div style={{fontSize: '14px', fontWeight: '500', marginBottom: '4px'}}>
                      Задач пока нет
                    </div>
                    {role === 'MANAGER' ? (
                      <div style={{fontSize: '12px'}}>
                        Нажмите «+ Создать», чтобы добавить первую задачу
                      </div>
                    ) : (
                      <div style={{fontSize: '12px'}}>
                        Менеджер еще не назначил вам задачи
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Модальное окно редактирования задачи (рендерится условно) */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onSave={handleSaveTask}
          onCancel={() => setEditingTask(null)}
          styles={styles}
          getPriorityColor={getPriorityColor}
          getStatusColor={getStatusColor}
          onEstimate={handleEstimateTask}
        />
      )}
    </>
  );
}

export default TaskBoard;