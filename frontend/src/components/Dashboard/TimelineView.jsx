// src/components/Dashboard/TimelineView.jsx
import React from 'react';

function TimelineView({ tasks, getPriorityColor }) {
  // Генерируем диапазон дат (30 дней, начиная с 5 дней назад)
  const days = 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 5);
  startDate.setHours(0, 0, 0, 0);

  const timelineDays = Array.from({ length: days }, (_, i) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    return d;
  });

  // Форматирование даты для тултипа
  const formatDateRu = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: 'numeric', month: 'short'
    });
  };

  // Определяем диапазон дней для задачи
  const getTaskRange = (task) => {
    // Дата начала: createdAt или fallback на deadlineAt
    const start = new Date(task.createdAt || task.deadlineAt);
    start.setHours(0, 0, 0, 0);

    // Дата окончания: deadlineAt
    const end = new Date(task.deadlineAt || task.createdAt);
    end.setHours(0, 0, 0, 0);

    // Вычисляем индексы относительно startDate календаря
    const msPerDay = 1000 * 60 * 60 * 24;
    const startIndex = Math.floor((start.getTime() - startDate.getTime()) / msPerDay);
    const endIndex = Math.floor((end.getTime() - startDate.getTime()) / msPerDay);

    return { startIndex, endIndex };
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: 'calc(100vh - 250px)',
      background: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden'
    }}>

      {/* ШАПКА: CSS GRID */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `300px repeat(${days}, minmax(60px, 1fr))`,
        borderBottom: '1px solid #EBECF0', background: '#FAFBFC',
        position: 'sticky', top: 0, zIndex: 20, flexShrink: 0
      }}>
        <div style={{
          padding: '12px 16px', fontWeight: '700', fontSize: '12px', color: '#5E6C84',
          borderRight: '1px solid #EBECF0', position: 'sticky', left: 0, background: '#FAFBFC'
        }}>
          ЗАДАЧА
        </div>

        {timelineDays.map((d, i) => (
          <div key={i} style={{
            textAlign: 'center', fontSize: '11px', padding: '12px 0',
            borderRight: '1px solid #f0f0f0', color: '#5E6C84',
            display: 'flex', flexDirection: 'column', justifyContent: 'center'
          }}>
            <div style={{ fontWeight: '600' }}>{d.getDate()}</div>
            <div style={{ fontSize: '9px', textTransform: 'uppercase' }}>
              {d.toLocaleString('ru', { month: 'short' })}
            </div>
          </div>
        ))}
      </div>

      {/* ТЕЛО ТАБЛИЦЫ */}
      <div style={{ overflow: 'auto', flex: 1 }}>
        {tasks.map(t => {
          const { startIndex, endIndex } = getTaskRange(t);

          // Проверяем видимость задачи в диапазоне календаря
          const isVisible = endIndex >= 0 && startIndex < days;
          if (!isVisible) return null;

          const pCol = getPriorityColor(t.priority);
          const statusLabel = t.status === 'TODO' ? 'НОВАЯ' : t.status === 'IN_PROGRESS' ? 'В РАБОТЕ' : 'ГОТОВО';

          return (
            <div key={t.id} style={{
              display: 'grid',
              gridTemplateColumns: `300px repeat(${days}, minmax(60px, 1fr))`,
              height: '50px', alignItems: 'center',
              borderBottom: '1px solid #f9f9f9'
            }}>
              {/* Название задачи (Sticky Left) */}
              <div style={{
                padding: '0 16px', fontSize: '13px', fontWeight: '500',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                borderRight: '1px solid #EBECF0', position: 'sticky', left: 0,
                background: 'white', zIndex: 10
              }}>
                {t.title}
              </div>

              {/* Ячейки дней */}
              {timelineDays.map((_, cellIndex) => {
                const isInRange = cellIndex >= startIndex && cellIndex <= endIndex;
                const isFirstCell = cellIndex === startIndex;

                return (
                  <div key={cellIndex} style={{
                    height: '100%',
                    borderRight: '1px solid #f9f9f9',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {isInRange && (
                      <div
                        style={{
                          width: '100%', height: '28px',
                          borderRadius: isFirstCell ? '4px 0 0 4px' : cellIndex === endIndex ? '0 4px 4px 0' : '0',
                          background: pCol.bar || '#0052CC',
                          display: 'flex', alignItems: 'center',
                          paddingLeft: isFirstCell ? '8px' : '0',
                          fontSize: '11px', color: 'white', whiteSpace: 'nowrap',
                          overflow: 'hidden', textOverflow: 'ellipsis',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                          cursor: 'pointer', zIndex: 5, position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                          // Создаем кастомный тултип
                          const tooltip = document.createElement('div');
                          tooltip.id = 'custom-timeline-tooltip';
                          tooltip.style.cssText = `
                            position: fixed; z-index: 1000; background: #172B4D; color: white;
                            padding: 8px 12px; border-radius: 6px; font-size: 12px; line-height: 1.4;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.15); pointer-events: none;
                            transform: translate(-50%, -100%); margin-top: -8px; white-space: nowrap;
                          `;

                          const startDateStr = formatDateRu(t.createdAt || t.deadlineAt);
                          const endDateStr = formatDateRu(t.deadlineAt);

                          tooltip.innerHTML = `
                            <div style="font-weight: 700; margin-bottom: 4px;">${t.title}</div>
                            <div style="opacity: 0.9;">📅 ${startDateStr} — ${endDateStr}</div>
                            <div style="margin-top: 4px; opacity: 0.7; font-size: 11px;">Статус: ${statusLabel}</div>
                          `;

                          document.body.appendChild(tooltip);

                          // Позиционируем относительно элемента
                          const rect = e.currentTarget.getBoundingClientRect();
                          tooltip.style.left = `${rect.left + rect.width / 2}px`;
                          tooltip.style.top = `${rect.top}px`;
                        }}
                        onMouseLeave={() => {
                          const existing = document.getElementById('custom-timeline-tooltip');
                          if (existing) existing.remove();
                        }}
                      >
                        {isFirstCell && statusLabel}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TimelineView;