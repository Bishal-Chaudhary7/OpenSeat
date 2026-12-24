import { Check } from 'lucide-react';
import { JOB_LEVELS, JOB_TYPES, SALARY_OPTIONS } from '../lib/constants';
import { Field, Select, Toggle } from './ui';

function CheckboxRow({ checked, onChange, label }) {
  return (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="check-box">
        <Check size={11} strokeWidth={3.2} />
      </span>
      {label}
    </label>
  );
}

export function countActiveFilters(filters = {}) {
  return (
    (filters.type?.length || 0) +
    (filters.level?.length || 0) +
    (filters.remote ? 1 : 0) +
    (filters.minSalary ? 1 : 0) +
    (filters.category ? 1 : 0)
  );
}

export default function JobFilters({ filters, onChange, onClear, activeCount = 0 }) {
  const toggleInList = (key, value) => {
    const list = filters[key] || [];
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    onChange(key, next);
  };

  return (
    <div>
      <div className="filters-head">
        <h2>Filters</h2>
        {activeCount > 0 ? (
          <button type="button" onClick={onClear} className="filters-clear">
            Clear all
          </button>
        ) : null}
      </div>

      <section className="filter-section">
        <h3>Job type</h3>
        {JOB_TYPES.map((type) => (
          <CheckboxRow
            key={type}
            label={type}
            checked={(filters.type || []).includes(type)}
            onChange={() => toggleInList('type', type)}
          />
        ))}
      </section>

      <section className="filter-section">
        <h3>Experience</h3>
        {JOB_LEVELS.map((level) => (
          <CheckboxRow
            key={level}
            label={level}
            checked={(filters.level || []).includes(level)}
            onChange={() => toggleInList('level', level)}
          />
        ))}
      </section>

      <section className="filter-section">
        <Toggle
          id="remote-filter"
          label="Remote only"
          description="Work from anywhere"
          checked={Boolean(filters.remote)}
          onChange={(checked) => onChange('remote', checked ? 'true' : '')}
        />
      </section>

      <section className="filter-section">
        <Field label="Minimum salary" htmlFor="min-salary">
          <Select
            id="min-salary"
            value={filters.minSalary || ''}
            onChange={(event) => onChange('minSalary', event.target.value)}
          >
            {SALARY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </section>
    </div>
  );
}
