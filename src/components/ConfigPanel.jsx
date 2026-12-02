import { FileText, Palette, Settings2 } from 'lucide-react';

const inputClass =
  'w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none bg-white';

export default function ConfigPanel({ settings, onSettingChange, onNumberChange, onLogoUpload, logoName }) {
  return (
    <>
      <Card icon={Settings2} title="Basic Settings">
        <TextField
          id="school-name"
          label="School Name"
          value={settings.schoolName}
          onChange={(value) => onSettingChange('schoolName', value)}
        />
        <TextField
          id="event-title"
          label="Event Title"
          value={settings.eventTitle}
          onChange={(value) => onSettingChange('eventTitle', value)}
        />
        <TextField
          id="ceremony-subtitle"
          label="Ceremony Date / Subtitle"
          value={settings.ceremonySubtitle}
          onChange={(value) => onSettingChange('ceremonySubtitle', value)}
        />
        <div>
          <label htmlFor="custom-logo" className="block text-xs font-medium text-gray-700 mb-1">
            Custom Logo (Optional)
          </label>
          <input
            id="custom-logo"
            type="file"
            accept="image/*"
            onChange={onLogoUpload}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-gray-50 file:text-navy-bg hover:file:bg-gray-100 cursor-pointer border border-gray-300 rounded-md p-1"
          />
          <p className="text-xs text-gray-500 mt-1">{logoName || 'No logo uploaded; the logo boxes will be blank.'}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <NumberField
            id="font-size"
            label="Font Size (px)"
            value={settings.fontSizePx}
            min={6}
            onChange={(value) => onNumberChange('fontSizePx', value)}
          />
          <NumberField
            id="line-spacing"
            label="Line Spacing (px)"
            value={settings.lineSpacingPx}
            min={0}
            onChange={(value) => onNumberChange('lineSpacingPx', value)}
          />
        </div>
      </Card>

      <Card icon={FileText} title="Page 1 Settings">
        <div className="grid grid-cols-2 gap-4">
          <NumberField
            id="page1-names"
            label="Names per Page 1"
            value={settings.page1NamesPerPage}
            min={1}
            onChange={(value) => onNumberChange('page1NamesPerPage', value)}
          />
          <ColumnSelect
            id="page1-columns"
            label="Columns on Page 1"
            value={settings.page1Columns}
            onChange={(value) => onSettingChange('page1Columns', value)}
          />
        </div>
      </Card>

      <Card icon={Palette} title="Page 2+ Settings">
        <div className="grid grid-cols-2 gap-4">
          <NumberField
            id="page2-names"
            label="Names per Page 2+"
            value={settings.page2NamesPerPage}
            min={1}
            onChange={(value) => onNumberChange('page2NamesPerPage', value)}
          />
          <ColumnSelect
            id="page2-columns"
            label="Columns on Page 2+"
            value={settings.page2Columns}
            onChange={(value) => onSettingChange('page2Columns', value)}
          />
        </div>
      </Card>
    </>
  );
}

function Card({ icon: Icon, title, children }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Icon className="w-5 h-5 text-moringa-orange" />
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function TextField({ id, label, value, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </div>
  );
}

function NumberField({ id, label, value, min, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      <input
        id={id}
        type="number"
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </div>
  );
}

function ColumnSelect({ id, label, value, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className={inputClass}>
        <option value={2}>2 Columns</option>
        <option value={3}>3 Columns</option>
      </select>
    </div>
  );
}
