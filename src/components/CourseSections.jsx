import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, ListOrdered, Lock, Unlock } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, IconButton, Switch } from './ui';

export default function CourseSections({
  sections,
  pageCounts,
  isLocked,
  onToggleLock,
  onMove,
  onReorder,
}) {
  const [dragged, setDragged] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const endDrag = () => {
    setDragged(null);
    setDragOver(null);
  };

  return (
    <Card>
      <CardHeader
        icon={ListOrdered}
        title="Course Sections"
        action={
          isLocked ? (
            <Badge variant="brand">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Locked
            </Badge>
          ) : (
            <Badge>
              <Unlock className="h-3 w-3" aria-hidden="true" />
              Editable
            </Badge>
          )
        }
      />
      <CardBody className="space-y-4">
        {sections.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            Import a roster to see course sections.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="bg-canvas text-xs text-muted">
                <tr>
                  <th className="w-8" />
                  <th className="w-[68px] py-2 text-left font-medium">Order</th>
                  <th className="py-2 text-left font-medium">Course</th>
                  <th className="w-14 py-2 text-right font-medium">Names</th>
                  <th className="w-16 py-2 pr-3 text-right font-medium">Pages</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((section, index) => {
                  const isTarget = !isLocked && dragOver === section.courseName && dragged !== section.courseName;
                  return (
                    <tr
                      key={section.courseName}
                      draggable={!isLocked}
                      onDragStart={(event) => {
                        if (isLocked) {
                          event.preventDefault();
                          return;
                        }
                        setDragged(section.courseName);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', section.courseName);
                      }}
                      onDragOver={(event) => {
                        if (isLocked) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        setDragOver(section.courseName);
                      }}
                      onDragLeave={() =>
                        setDragOver((current) => (current === section.courseName ? null : current))
                      }
                      onDrop={(event) => {
                        if (isLocked) return;
                        event.preventDefault();
                        const source = dragged || event.dataTransfer.getData('text/plain');
                        if (source) onReorder(source, section.courseName);
                        endDrag();
                      }}
                      onDragEnd={endDrag}
                      className={[
                        'border-t border-line transition-colors',
                        isLocked ? '' : 'cursor-grab hover:bg-canvas/60',
                        isTarget ? 'bg-brand-soft shadow-[inset_0_2px_0_#FA5104]' : '',
                        dragged === section.courseName ? 'opacity-50' : '',
                      ].join(' ')}
                    >
                      <td className="pl-2 text-muted">
                        <GripVertical
                          className={`h-4 w-4 ${isLocked ? 'opacity-30' : ''}`}
                          aria-label={`Drag ${section.courseName}`}
                        />
                      </td>
                      <td className="py-1.5">
                        <div className="flex">
                          <IconButton
                            aria-label={`Move ${section.courseName} up`}
                            title={isLocked ? 'Course arrangement is locked' : 'Move up'}
                            disabled={isLocked || index === 0}
                            onClick={() => onMove(section.courseName, -1)}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </IconButton>
                          <IconButton
                            aria-label={`Move ${section.courseName} down`}
                            title={isLocked ? 'Course arrangement is locked' : 'Move down'}
                            disabled={isLocked || index === sections.length - 1}
                            onClick={() => onMove(section.courseName, 1)}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </IconButton>
                        </div>
                      </td>
                      <td className="py-2 pr-2 font-medium leading-snug text-ink">
                        {section.courseName}
                      </td>
                      <td className="py-2 text-right tabular-nums text-muted">
                        {section.students.length}
                      </td>
                      <td className="py-2 pr-3 text-right">
                        <Badge variant="count">{pageCounts.get(section.courseName) ?? 0}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {sections.length > 0 ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-brand/20 bg-brand-soft/70 p-3">
            <div className="space-y-0.5">
              <label
                htmlFor="lock-course-order"
                className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink"
              >
                {isLocked ? (
                  <Lock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                ) : (
                  <Unlock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                )}
                Lock Course Arrangement
              </label>
              <p className="text-[11px] leading-tight text-muted">
                {isLocked
                  ? 'Course order is locked and preserved for document generation.'
                  : 'Lock to preserve this exact order on the generated document.'}
              </p>
            </div>
            <Switch
              id="lock-course-order"
              checked={isLocked}
              onCheckedChange={onToggleLock}
              aria-label="Lock course arrangement"
            />
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
