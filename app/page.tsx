'use client';

import { useState } from 'react';

const FIELDS = [
  { name: 'circuitDescription', label: 'Circuit Description', placeholder: 'Describe what the circuit should do (e.g., "Temperature sensor with LCD display and buzzer alarm")', type: 'textarea' },
  { name: 'application', label: 'Application Domain', placeholder: 'e.g., IoT sensor, motor control, audio amp', type: 'select', options: ['IoT / Embedded', 'Motor Control', 'Audio / Amplifier', 'Power Supply', 'Sensor Interface', 'LED Lighting', 'Wireless Communication', 'Display / HMI', 'Robotics', 'General Purpose'] },
  { name: 'voltage', label: 'Operating Voltage', placeholder: 'e.g., 5V DC, 12V DC, 120V AC', type: 'select', options: ['3.3V DC', '5V DC', '9V DC', '12V DC', '15V DC', '24V DC', '120V AC', '240V AC', 'Other'] },
  { name: 'currentRating', label: 'Max Current Draw', placeholder: 'e.g., 500mA', type: 'select', options: ['<10mA (low power)', '10-100mA', '100-500mA', '500mA-2A', '2A-10A', '>10A (high power)'] },
  { name: 'frequency', label: 'Operating Frequency', placeholder: 'DC or AC frequency', type: 'select', options: ['DC (0 Hz)', 'Low frequency (<1kHz)', 'Audio (20Hz-20kHz)', 'RF (<1 GHz)', 'RF (>1 GHz)', 'PWM/switching'] },
  { name: 'budget', label: 'Budget Range', placeholder: 'Budget category', type: 'select', options: ['Low (<$20)', 'Medium ($20-100)', 'High ($100-500)', 'Premium (>$500)'] },
  { name: 'components', label: 'Known Components (optional)', placeholder: 'List specific ICs, sensors, or modules if any', type: 'textarea' },
];

export default function Home() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleChange = (name: string, value: string) => setValues(prev => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = await res.json();
      setResult(data.result || data.error || 'No response.');
    } catch (err: any) { setResult('Error: ' + err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100 flex flex-col">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-lg font-bold">⚡</div>
          <div>
            <h1 className="text-xl font-semibold">Circuit Design & BOM Generator</h1>
            <p className="text-sm text-gray-400">Electronics schematic & bill of materials via AI</p>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col gap-5">
            <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-wider">Circuit Specifications</h2>
            {FIELDS.map(field => (
              <div key={field.name} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-300">{field.label}</label>
                {field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-amber-500 transition-colors">
                    <option value="">Select...</option>
                    {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <textarea value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} placeholder={field.placeholder} rows={3} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors resize-y" />
                )}
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg transition-all">
            {loading ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Generating...</span> : 'Generate Circuit Design & BOM'}
          </button>
        </form>
        {result && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h3 className="font-semibold text-amber-400 mb-4">Generated Design & Bill of Materials</h3>
            <pre className="whitespace-pre-wrap text-sm text-gray-300 leading-relaxed font-mono">{result}</pre>
          </div>
        )}
      </main>
    </div>
  );
}