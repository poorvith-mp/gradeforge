import { ask } from '../../utils/ask';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useGrade } from '../../context/GradeContext';
import { PRESET_GRADING_SCALES } from '../../constants/presets';
import { programmes, makeSemester } from '../../constants/presidency';
import { setOnboardingCompleted } from '../../utils/storage';
import { CustomScaleModal } from '../calculator/CustomScaleModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenImport: () => void;
}

const presidency = PRESET_GRADING_SCALES.find(s => s.id === 'presidency-univ')!;
const scales = [presidency, ...PRESET_GRADING_SCALES.filter(s => s !== presidency)];

export function QuickstartModal(props: Props) {
  return props.isOpen ? <Setup {...props}/> : null;
}

function Setup({ onClose, onOpenImport }: Props) {
  const { state, importBackupState, loadSampleData, activeScale } = useGrade();
  const dialog = useRef<HTMLDialogElement>(null);
  const fresh = state.semesters.length === 0;
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [name, setName] = useState(state.profile?.name || '');
  const [scale, setScale] = useState(fresh && activeScale.id === 'vtu' ? presidency : activeScale);
  const [subject, setSubject] = useState('');
  const [credits, setCredits] = useState('3');
  const [grade, setGrade] = useState('');
  const [custom, setCustom] = useState(false);
  const [branch, setBranch] = useState('');
  const [term, setTerm] = useState('');
  const [cycle, setCycle] = useState('');
  const pu = scale.id === presidency.id;
  const programme = programmes.find(p => p.name === branch);
  const choices = programme?.grids.filter(g => g.semester === Number(term)) || [];
  const grid = choices.length === 1 ? choices[0] : choices.find(g => g.cycle === cycle);
  const manual = !pu || branch === 'manual';
  const total = grid?.courses.reduce((sum,[,weight]) => sum + weight,0);
  const allScales = [...scales,...state.customScales];
  const semesterName = grid && ('Semester ' + grid.semester + (grid.cycle ? ' · ' + grid.cycle : ''));
  const duplicate = state.semesters.some(s => s.name === semesterName);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current?.scrollTo(0,0);
    dialog.current?.querySelector('h2')?.focus({preventScroll:true});
  }, [step]);
  useEffect(() => {
    if (activeScale.isCustom) { setScale(activeScale); setGrade(''); }
  }, [activeScale]);

  const dismiss = () => {
    setOnboardingCompleted(true);
    onClose();
  };
  const finish = async () => {
    if (!manual && !grid) return;
    if (!manual && state.semesters.length >= 24) {
      await ask('Semester limit reached', 'This calculator supports up to 24 semesters. Export a backup before removing any entries.');
      return;
    }
    if (!fresh && scale.id !== activeScale.id && !(await ask('Change the grading scale?', 'All semesters will be recalculated. Unmatched grades will be excluded.', 'Change scale'))) return;
    if (!manual && duplicate && !(await ask('Add a duplicate semester?', 'You already have this semester. Both copies will count toward your CGPA.', 'Add copy'))) return;
    const id = crypto.randomUUID();
    const semester = !manual && grid ? makeSemester(grid) : fresh ? {
      id, name: 'Semester 1',
      subjects: [{ id: id + '-1', name: subject.trim() || 'Subject 1', credits: Number(credits), gradeLabel: grade }],
    } : null;
    importBackupState({
      ...state, selectedScaleId: scale.id,
      profile: name.trim() ? { name: name.trim() } : undefined,
      semesters: semester ? [...state.semesters, semester] : state.semesters,
    });
    dismiss();
    if (semester) requestAnimationFrame(() => document.getElementById(semester.id)?.scrollIntoView({block:'start'}));
  };
  return <dialog className="setup" ref={dialog} onCancel={e => { if (custom) { e.preventDefault(); setCustom(false); } else dismiss(); }} aria-labelledby="setup-title">
    <form noValidate onChange={() => setError('')} onSubmit={e => {
      e.preventDefault();
      const invalid = e.currentTarget.querySelector<HTMLInputElement | HTMLSelectElement>(':invalid');
      if (invalid) {
        const message = step === 1
          ? !branch ? 'Choose a branch or select manual entry.' : !term ? 'Choose a semester.' : 'Choose your cycle.'
          : invalid.type === 'number' ? 'Enter 0.5 to 30 credits in steps of 0.5.' : 'Select your grade.';
        setError(message);
        invalid.focus();
        return;
      }
      if (step === 1) setStep(2);
      else finish();
    }}>
      <div className="setup-line"><span>Step {step} of 2</span>
        <button type="button" aria-label="Skip onboarding" onClick={dismiss}><X size={19}/></button></div>
      <progress value={step} max={2} aria-label="Setup progress"/>
      <h2 id="setup-title" tabIndex={-1}>{step === 1 ? 'Choose your grading scale' : manual ? fresh ? 'Add your first subject' : 'Review your settings' : 'Review your subjects'}</h2>
      {step === 1 && <>
        <label>Grading scale<select value={scale.id} onChange={e => {
          setScale(allScales.find(s => s.id === e.target.value)!);
          setGrade('');
        }}>{allScales.map(s => <option key={s.id} value={s.id}>{s.id === presidency.id ? 'Presidency University (10 pt)' : s.name}</option>)}</select></label>
        {pu && <>
          <label>Branch · B.Tech 2026 to 2030<select required value={branch} onChange={e => {setBranch(e.target.value); setTerm(''); setCycle('');}}>
            <option value="">Select your branch</option>
            {programmes.map(p => <option key={p.name}>{p.name}</option>)}
            <option value="manual">Other branch or batch · Enter manually</option>
          </select></label>
          {programme && <div className="setup-pair">
            <label>Semester<select required value={term} onChange={e => {setTerm(e.target.value); setCycle('');}}>
              <option value="">Select</option>
              {Array.from({length:8},(_,i) => <option key={i} value={i+1}>{i+1}</option>)}
            </select></label>
            {choices[0]?.cycle && <label>Cycle<select required value={grid?.cycle || cycle} onChange={e => setCycle(e.target.value)}>
              {choices.length > 1 && <option value="">Select</option>}
              {choices.map(g => <option key={g.cycle}>{g.cycle}</option>)}
            </select></label>}
          </div>}
        </>}
        <div className="point-key">{scale.grades.map(g => <span key={g.label}>{g.label} = {g.point}</span>)}</div>
        <button type="button" onClick={() => setCustom(true)}>Create a custom scale</button>
      </>}
      {step === 2 && <>
        {!manual && grid && programme ? <>
          <p>{programme.name} · {semesterName}</p>
          <div className="course-total"><strong>{total} credits</strong><a href={programme.source} target="_blank" rel="noreferrer">Official curriculum ↗</a></div>
          {grid.alternate && <p className="cycle-note">Suggested order. The 2026 CSE grid lists chemistry first. This alternate order swaps the science courses. Check it against your timetable before adding.</p>}
          <ul className="course-list">{grid.courses.map(([code,weight,title]) => <li key={code || title}>
            <span><small>{code || 'Choose elective'}</small>{title}</span><strong>{weight ? weight + ' cr' : 'Noncredit'}</strong>
          </li>)}</ul>
          <p>Only credit courses are added. Select your actual grades next. You can rename electives and edit credits.</p>
        </> : <>
          <p>{scale.name}. This scale applies to all semesters.</p>
          {fresh && <>
            <label>Subject<input value={subject} onChange={e => setSubject(e.target.value)} maxLength={100} placeholder="e.g. Mathematics"/></label>
            <div className="setup-pair">
              <label>Credits<input type="number" min="0.5" step="0.5" max="30" required value={credits} onChange={e => setCredits(e.target.value)}/></label>
              <label>Grade<select value={grade} onChange={e => setGrade(e.target.value)} required>
                <option value="">Select</option>
                {scale.grades.map(g => <option key={g.label} value={g.label}>{g.label} ({g.point})</option>)}
              </select></label>
            </div>
          </>}
        </>}
        <label>Name for printed reports (optional)<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" maxLength={100}/></label>
      </>}
      {error && <p role="alert" className="setup-error">{error}</p>}
      <div className="setup-actions">
        {step > 1 && <button type="button" onClick={() => {setStep(1); setError('');}}>Back</button>}
        <button className="primary" type="submit">{step === 1 ? manual ? 'Continue' : 'Review subjects' : !manual ? 'Add semester' : fresh ? 'See my GPA' : 'Save settings'} <ArrowRight size={17}/></button>
      </div>
      {step === 1 && <div className="setup-options">
        {fresh && <button type="button" onClick={() => { loadSampleData(); dismiss(); }}>Try a VTU example</button>}
        <button type="button" onClick={() => { dismiss(); onOpenImport(); }}>Import a backup</button>
      </div>}
    </form>
    {custom && <CustomScaleModal onClose={() => setCustom(false)}/>}
  </dialog>;
}
