
import React from 'react';

interface ViewSettings {
  angle: number;
  zoom: number;
  spacing: number;
}

interface ViewControlsProps {
  settings: ViewSettings;
  onViewChange: (setting: keyof ViewSettings, value: number) => void;
}

const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, value, min, max, step, onChange }) => (
  <div className="flex flex-col">
    <div className="flex justify-between items-center text-sm text-gray-400 mb-1">
      <label htmlFor={label} className="font-medium">{label}</label>
      <span className="bg-gray-700 px-2 py-0.5 rounded text-xs">{label === 'Zoom' ? value.toFixed(2) : value}</span>
    </div>
    <input
      id={label}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      className="w-full h-2 rounded-lg appearance-none cursor-pointer"
    />
  </div>
);

const ViewControls: React.FC<ViewControlsProps> = ({ settings, onViewChange }) => {
  return (
    <div className="rounded-lg">
      <div className="border-t border-gray-700"></div>
      <div className="pt-4 flex flex-col gap-4">
        <h3 className="text-xl font-bold tracking-wide text-center">VIEW CONTROLS</h3>
        <SliderControl
          label="Angle"
          value={settings.angle}
          min={45}
          max={80}
          step={1}
          onChange={(e) => onViewChange('angle', parseInt(e.target.value, 10))}
        />
        <SliderControl
          label="Zoom"
          value={settings.zoom}
          min={0.5}
          max={1.5}
          step={0.05}
          onChange={(e) => onViewChange('zoom', parseFloat(e.target.value))}
        />
        <SliderControl
          label="Spacing"
          value={settings.spacing}
          min={200}
          max={500}
          step={10}
          onChange={(e) => onViewChange('spacing', parseInt(e.target.value, 10))}
        />
      </div>
    </div>
  );
};

export default ViewControls;
