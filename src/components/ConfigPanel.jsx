import { useState } from 'react';
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react';

export default function ConfigPanel({ config, setConfig, customCourseOrder, setCustomCourseOrder }) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    
    if (type === 'file' && files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setConfig(prev => ({ ...prev, [name]: event.target.result }));
      };
      reader.readAsDataURL(files[0]);
    } else {
      setConfig(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
    }
  };

  const moveCourse = (index, direction) => {
    const newOrder = [...customCourseOrder];
    const swapIndex = index + direction;
    if (swapIndex >= 0 && swapIndex < newOrder.length) {
      const temp = newOrder[index];
      newOrder[index] = newOrder[swapIndex];
      newOrder[swapIndex] = temp;
      setCustomCourseOrder(newOrder);
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    setDragOverIndex(null);
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    const newOrder = [...customCourseOrder];
    const [draggedItem] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);
    
    setCustomCourseOrder(newOrder);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">2. Configuration</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">School Name</label>
          <input 
            type="text" 
            name="schoolName" 
            value={config.schoolName} 
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Event Title</label>
          <input 
            type="text" 
            name="eventTitle" 
            value={config.eventTitle} 
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Ceremony Date / Subtitle</label>
          <input 
            type="text" 
            name="dateSubtitle" 
            value={config.dateSubtitle} 
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Custom Logo (Optional)</label>
          <input 
            type="file" 
            name="logoUrl" 
            accept="image/*"
            onChange={handleChange}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-gray-50 file:text-navy-bg hover:file:bg-gray-100 cursor-pointer border border-gray-300 rounded-md p-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Names / Page</label>
            <input 
              type="number" 
              name="namesPerPage" 
              value={config.namesPerPage} 
              onChange={handleChange}
              min="20" max="80"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Columns</label>
            <select 
              name="columns" 
              value={config.columns} 
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none bg-white"
            >
              <option value="2">2 Columns</option>
              <option value="3">3 Columns</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Font Size (px)</label>
            <input 
              type="number" 
              name="nameFontSize" 
              value={config.nameFontSize || 11} 
              onChange={handleChange}
              min="8" max="18"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Line Spacing (px)</label>
            <input 
              type="number" 
              name="lineSpacing" 
              value={config.lineSpacing || 6} 
              onChange={handleChange}
              min="0" max="24"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
            />
          </div>
        </div>

        {customCourseOrder && customCourseOrder.length > 1 && (
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-xs font-medium text-gray-700 mb-2">Reorder Courses (Drag & Drop)</label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 pb-1">
              {customCourseOrder.map((course, idx) => {
                // Determine styling based on drag state
                let itemStyles = 'bg-gray-50 border-gray-200 hover:border-gray-300';
                if (draggedIndex === idx) {
                  itemStyles = 'opacity-50 bg-orange-50 border-orange-200';
                } else if (dragOverIndex === idx) {
                  // Highlight the drop target
                  itemStyles = 'border-moringa-orange border-2 shadow-sm bg-orange-50 scale-[1.02] transform z-10';
                }

                return (
                  <div 
                    key={course} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`flex items-center justify-between px-2 py-1.5 border rounded text-xs cursor-move transition-all ${itemStyles}`}
                  >
                     <div className="flex items-center gap-2 flex-1 overflow-hidden pointer-events-none">
                       <GripVertical className="w-3 h-3 text-gray-400 flex-shrink-0" />
                       <span className="truncate font-medium text-gray-700 select-none">{course}</span>
                     </div>
                     <div className="flex gap-1 ml-2">
                       <button 
                         onClick={() => moveCourse(idx, -1)}
                         disabled={idx === 0}
                         className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 transition-colors cursor-pointer"
                         title="Move Up"
                       ><ChevronUp className="w-3 h-3 text-gray-600" /></button>
                       <button 
                         onClick={() => moveCourse(idx, 1)}
                         disabled={idx === customCourseOrder.length - 1}
                         className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 transition-colors cursor-pointer"
                         title="Move Down"
                       ><ChevronDown className="w-3 h-3 text-gray-600" /></button>
                     </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
