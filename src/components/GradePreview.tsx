import { useState } from 'react';
import { PRESET_GRADING_SCALES } from '../constants/presets';
import { calculateSGPA } from '../utils/calculations';
import { ChartNoAxesColumnIncreasing, RotateCcw } from 'lucide-react';

const options = [['VTU', 'vtu'], ['Presidency', 'presidency-univ'], ['MIT', 'mit-5'], ['US 4.0', 'us-4gpa']];
const example = [1, 0, 3];
// The page owns the selected scale so the hero photo can follow it.
export function GradePreview({ id, onSelect }: { id: string; onSelect: (id: string) => void }) {
  const [indices, setIndices] = useState(example);
  const scale = PRESET_GRADING_SCALES.find(item => item.id === id)!;
  const subjects = ['Mathematics', 'Programming', 'Physics'].map((name, i) => ({
    name, id: name, credits: [4, 4, 3][i], gradeLabel: scale.grades[indices[i]].label,
  }));
  const result = calculateSGPA(subjects, scale);
  return <section className="sample" aria-label="Interactive example">
    <div className="switcher">{options.map(([label, key]) =>
      <button key={key} aria-pressed={id === key} onClick={() => { onSelect(key); setIndices(example); }}>{label}</button>)}</div>
    <div className="sample-board">
      <div className="sample-bar"><strong><ChartNoAxesColumnIncreasing size={20}/> GradeForge</strong>
        <span>Sample semester</span><button onClick={() => setIndices(example)} aria-label="Reset example"><RotateCcw size={16}/></button></div>
      <div className="sample-content">
        <div>
          <h2>{scale.name}</h2>
          <p>Change a grade to see its effect.</p>
          {subjects.map(({name,credits},i) => <label key={name}>{name}<span>{credits} credits</span>
            <select aria-label={name + ' sample grade'} value={indices[i]} onChange={e => setIndices(indices.map((v,j) => j === i ? Number(e.target.value) : v))}>
              {scale.grades.map((grade,k) => <option key={grade.label} value={k}>{grade.label}</option>)}
            </select></label>)}
        </div>
        <div className="sample-score"><span>Semester GPA</span>
          <output aria-live="polite">{result.sgpa?.toFixed(2)}<small> / {scale.maxScale}</small></output>
          <div><i style={{width: ((result.sgpa || 0) / scale.maxScale * 100) + '%'}}/></div>
          <span>{result.weightedPoints} points ÷ {result.totalCredits} credits</span>
        </div>
      </div>
    </div>
  </section>;
}
