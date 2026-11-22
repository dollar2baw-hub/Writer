import React from 'react';
import { AI_MODELS, AiModelInfo } from '../ai/models';
import { AppLanguage } from '../types/story';

interface ModelPickerProps<Id extends string> {
  value: Id;
  onChange: (id: Id) => void;
  lang: AppLanguage;
  isLight: boolean;
  disabled?: boolean;
  /** Models to offer; defaults to the Gemini drafting models. */
  models?: readonly (AiModelInfo & { id: Id })[];
}

/** Two-column grid of model cards; used for both the drafting model and the step-2 model. */
export function ModelPicker<Id extends string>({
  value,
  onChange,
  lang,
  isLight,
  disabled,
  models = AI_MODELS as unknown as readonly (AiModelInfo & { id: Id })[],
}: ModelPickerProps<Id>) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup">
      {models.map((model) => {
        const selected = model.id === value;
        return (
          <button
            key={model.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(model.id)}
            className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex flex-col items-start gap-0.5 transition-all cursor-pointer text-left min-w-0 disabled:opacity-50 ${
              selected
                ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-xs'
                : isLight
                ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-850'
            }`}
          >
            <div className="font-bold flex items-center justify-between gap-1 w-full">
              <span>{model.name}</span>
              {selected && <span className="text-[10px] shrink-0">✓</span>}
            </div>
            <span className={`text-[10px] ${selected ? 'text-neutral-900 opacity-90' : 'text-neutral-400'}`}>
              {model.note[lang === 'vi' ? 'vi' : 'en']}
            </span>
          </button>
        );
      })}
    </div>
  );
}
