import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Lock, Unlock } from 'lucide-react';

export default function CourseSections({ sections, pages, isLocked, onToggleLock, onMove, onReorder }) {
  const [dragged, setDragged] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const resetDrag = () => {
    setDragged(null);
    setDragOver(null);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Course Sections</h2>
        {isLocked ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-900">
            <Lock className="w-3 h-3 text-moringa-orange" /> Locked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2 py-0.5 text-xs text-gray-500">
            <Unlock className="w-3 h-3" /> Editable
          </span>
        )}
      </div>

      {sections.length === 0 ? (
        <div className="rounded-md border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
          Import data to see course sections.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border border-gray-200">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="w-6" />
                  <th className="px-1 py-2 text-left font-medium w-16">Order</th>
                  <th className="px-2 py-2 text-left font-medium">Course</th>
                  <th className="px-2 py-2 text-right font-medium">Names</th>
                  <th className="px-2 py-2 text-right font-medium">Pages</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((section, index) => {
                  const name = section.courseName;
                  const pageCount = pages.filter((page) => page.courseName === name).length;
                  const isDropTarget = !isLocked && dragOver === name && dragged !== name;
                  return (
                    <tr
                      key={name}
                      draggable={!isLocked}
                      onDragStart={(e) => {
                        if (isLocked) return e.preventDefault();
                        setDragged(name);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', name);
                      }}
                      onDragOver={(e) => {
                        if (isLocked) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        setDragOver(name);
                      }}
                      onDragLeave={() => setDragOver((current) => (current === name ? null : current))}
                      onDrop={(e) => {
                        if (isLocked) return;
                        e.preventDefault();
                        const source = dragged || e.dataTransfer.getData('text/plain');
                        if (source) onReorder(source, name);
                        resetDrag();
                      }}
                      onDragEnd={resetDrag}
                      className={`border-t border-gray-100 ${
                        isLocked ? '' : 'cursor-grab'
                      } ${isDropTarget ? 'border-t-2 border-t-moringa-orange bg-orange-50' : ''} ${
                        dragged === name ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="pl-2 text-gray-400">
                        <GripVertical className={`w-4 h-4 ${isLocked ? 'opacity-30' : ''}`} />
                      </td>
                      <td className="px-1 py-1.5">
                        <div className="flex gap-0.5">
                          <IconButton
                            label={`Move ${name} up`}
                            disabled={isLocked || index === 0}
                            onClick={() => onMove(name, -1)}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </IconButton>
                          <IconButton
                            label={`Move ${name} down`}
                            disabled={isLocked || index === sections.length - 1}
                            onClick={() => onMove(name, 1)}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </IconButton>
                        </div>
                      </td>
                      <td className="px-2 py-1.5 font-medium text-gray-700 select-none">{name}</td>
                      <td className="px-2 py-1.5 text-right">{section.students.length}</td>
                      <td className="px-2 py-1.5 text-right">
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 font-medium">{pageCount}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50/70 p-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-bg">
                {isLocked ? (
                  <Lock className="w-3.5 h-3.5 text-moringa-orange" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-gray-500" />
                )}
                Lock Course Arrangement
              </div>
              <p className="text-[11px] leading-tight text-gray-500 mt-0.5">
                {isLocked
                  ? 'Course order is locked and preserved for document generation.'
                  : 'Lock this section to preserve the exact order on the generated document.'}
              </p>
            </div>
            <input
              type="checkbox"
              role="switch"
              checked={isLocked}
              onChange={(e) => onToggleLock(e.target.checked)}
              className="peer sr-only"
              aria-label="Lock course arrangement"
            />
            <span className="relative h-5 w-9 flex-shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-moringa-orange peer-focus-visible:ring-2 peer-focus-visible:ring-moringa-orange after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
          </label>
        </>
      )}
    </div>
  );
}

function IconButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={disabled ? undefined : label}
      disabled={disabled}
      onClick={onClick}
      className="p-1 rounded text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
