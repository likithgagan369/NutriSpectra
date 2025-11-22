import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Droplet, 
  Utensils, 
  Camera, 
  History as HistoryIcon, 
  Settings, 
  TrendingUp, 
  Plus, 
  ChevronRight,
  User as UserIcon,
  LogOut,
  X,
  Loader2,
  PieChart as PieIcon,
  Edit2,
  Save,
  ChevronLeft,
  Calendar,
  Zap,
  Target,
  Scale
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { analyzeFoodFromText, analyzeFoodFromImage } from './services/gemini';
import { ActivityLevel, Gender, Goal, UserProfile, AppState, DayLog, FoodEntry } from './types';

// --- Utility Functions ---

const calculateBMR = (weight: number, height: number, age: number, gender: Gender): number => {
  // Mifflin-St Jeor Equation
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  return gender === Gender.Male ? bmr + 5 : bmr - 161;
};

const calculateTDEE = (bmr: number, activity: ActivityLevel, goal: Goal): number => {
  const multipliers = {
    [ActivityLevel.Sedentary]: 1.2,
    [ActivityLevel.Light]: 1.375,
    [ActivityLevel.Moderate]: 1.55,
    [ActivityLevel.Active]: 1.725,
    [ActivityLevel.VeryActive]: 1.9,
  };
  
  let tdee = bmr * multipliers[activity];

  if (goal === Goal.Lose) return Math.round(tdee - 500);
  if (goal === Goal.Gain) return Math.round(tdee + 500);
  return Math.round(tdee);
};

const getTodayString = () => new Date().toISOString().split('T')[0];

const getGreeting = () => {
  const hours = new Date().getHours();
  if (hours < 12) return "Good Morning";
  if (hours < 18) return "Good Afternoon";
  return "Good Evening";
};

// --- Components ---

const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = "", onClick }) => (
  <div onClick={onClick} className={`bg-white rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

const Button: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}> = ({ children, onClick, variant = 'primary', className = "", type="button", disabled=false }) => {
  const variants = {
    primary: "bg-gradient-to-r from-brand-600 to-emerald-500 text-white shadow-lg shadow-brand-500/30 hover:shadow-brand-500/40 border-none",
    secondary: "bg-slate-800 text-white hover:bg-slate-900",
    outline: "border-2 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100"
  };
  return (
    <button 
      type={type}
      disabled={disabled}
      onClick={onClick} 
      className={`px-6 py-4 rounded-2xl font-bold text-[15px] transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed select-none ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, className = "", ...props }) => (
  <div className="w-full space-y-1.5">
    {label && <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>}
    <input 
      className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all font-semibold text-slate-900 placeholder:text-slate-300 ${className}`}
      {...props}
    />
  </div>
);

// --- Views ---

const AuthView: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) onLogin();
  };

  return (
    <div className="h-full bg-white flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-50 via-white to-white z-0" />
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-emerald-400 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-brand-500/30 mb-8 rotate-3">
           <Activity className="w-10 h-10 text-white" strokeWidth={3} />
        </div>
        
        <div className="text-center space-y-2 mb-10">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">NutriSpectra</h1>
          <p className="text-slate-500 font-medium text-lg">Your personal AI nutritionist</p>
        </div>

        <div className="w-full max-w-sm space-y-6 backdrop-blur-xl bg-white/60 p-1 rounded-3xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              type="email" 
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full text-lg shadow-xl mt-4">{isRegister ? 'Start Journey' : 'Welcome Back'}</Button>
          </form>
          
          <div className="text-center">
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm text-slate-500 font-semibold hover:text-brand-600 transition-colors py-2"
            >
              {isRegister ? 'Already have an account? Log In' : 'New here? Create Account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Onboarding: React.FC<{ onComplete: (profile: UserProfile) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    age: 25,
    gender: Gender.Male,
    height: 170,
    weight: 70,
    activityLevel: ActivityLevel.Moderate,
    goal: Goal.Maintain,
  });

  const update = (key: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const finish = () => {
    if (!formData.weight || !formData.height || !formData.age || !formData.gender || !formData.activityLevel || !formData.goal) return;
    const bmr = calculateBMR(formData.weight, formData.height, formData.age, formData.gender);
    const tdee = calculateTDEE(bmr, formData.activityLevel, formData.goal);
    onComplete({
      ...formData as UserProfile,
      bmr,
      tdee,
      dailyWaterGoal: 2500,
    });
  };

  return (
    <div className="h-full bg-white p-8 flex flex-col justify-center max-w-md mx-auto animate-in fade-in duration-700">
      <div className="mb-10">
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map(i => (
            <div key={i} className={`h-2 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-brand-500' : 'bg-slate-100'}`} />
          ))}
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
          {step === 1 ? "Let's get started" : step === 2 ? "Your measurements" : "Your ambition"}
        </h1>
        <p className="text-slate-500 text-lg font-medium leading-relaxed">
          {step === 1 ? "First, tell us a bit about who you are." : step === 2 ? "We use this to calculate your metabolic rate." : "What is your primary health goal right now?"}
        </p>
      </div>

      <div className="flex-1 space-y-8">
        {step === 1 && (
          <div className="space-y-6">
            <Input label="First Name" value={formData.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Jordan" autoFocus />
            <div className="space-y-2">
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Gender</label>
               <div className="grid grid-cols-2 gap-4">
                {[Gender.Male, Gender.Female].map(g => (
                  <button 
                    key={g}
                    onClick={() => update('gender', g)}
                    className={`p-5 rounded-2xl font-bold text-lg transition-all border-2 ${formData.gender === g ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-lg shadow-brand-500/10' : 'border-transparent bg-slate-50 text-slate-400'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <Input label="Age" type="number" value={formData.age} onChange={e => update('age', Number(e.target.value))} />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <Input label="Height (cm)" type="number" value={formData.height} onChange={e => update('height', Number(e.target.value))} autoFocus />
            <Input label="Weight (kg)" type="number" value={formData.weight} onChange={e => update('weight', Number(e.target.value))} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
             <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Activity Level</label>
                <select 
                  value={formData.activityLevel} 
                  onChange={e => update('activityLevel', e.target.value as ActivityLevel)}
                  className="w-full p-5 bg-slate-50 border-r-[16px] border-transparent rounded-2xl text-base font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
                >
                  {Object.values(ActivityLevel).map(l => <option key={l} value={l}>{l}</option>)}
                </select>
            </div>
            <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Goal</label>
                <div className="grid grid-cols-1 gap-3">
                  {Object.values(Goal).map(g => (
                    <button 
                      key={g}
                      onClick={() => update('goal', g)}
                      className={`p-5 rounded-2xl text-left font-bold transition-all border-2 flex justify-between items-center ${formData.goal === g ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-md' : 'border-transparent bg-slate-50 text-slate-500'}`}
                    >
                      {g}
                      {formData.goal === g && <div className="w-3 h-3 rounded-full bg-brand-500" />}
                    </button>
                  ))}
                </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4 pt-8">
        {step > 1 && <Button variant="ghost" className="flex-1" onClick={() => setStep(step - 1)}>Back</Button>}
        <Button className="flex-[2]" onClick={() => step < 3 ? setStep(step + 1) : finish()}>
          {step === 3 ? "Calculate Plan" : "Next Step"}
        </Button>
      </div>
    </div>
  );
};

const AddFoodModal: React.FC<{ 
  onClose: () => void; 
  onAdd: (entry: FoodEntry) => void 
}> = ({ onClose, onAdd }) => {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [textInput, setTextInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
          setImagePreview(reader.result as string);
          setMode('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const analyze = async () => {
    setIsLoading(true);
    try {
      let result;
      if (mode === 'text' && textInput) result = await analyzeFoodFromText(textInput);
      else if (mode === 'image' && imagePreview) result = await analyzeFoodFromImage(imagePreview);
      else return;
      
      onAdd({
        id: Date.now().toString(),
        timestamp: Date.now(),
        type: mode,
        name: result.name,
        description: result.description,
        imageUrl: imagePreview || undefined,
        nutrients: result.nutrients
      });
      onClose();
    } catch (error) {
      alert("Failed to analyze. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50">
      <div className="w-full max-w-lg bg-white rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in slide-in-from-bottom-20 duration-300">
        
        <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-white sticky top-0 z-10">
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Log Meal</h3>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto">
          <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-8 relative">
             <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-xl shadow-sm transition-all duration-300 ease-out ${mode === 'image' ? 'left-[calc(50%+3px)]' : 'left-1.5'}`} />
            <button 
              onClick={() => setMode('text')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all relative z-10 flex items-center justify-center gap-2 ${mode === 'text' ? 'text-slate-900' : 'text-slate-500'}`}
            >
              <Edit2 size={16}/> Text Description
            </button>
            <button 
              onClick={() => setMode('image')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all relative z-10 flex items-center justify-center gap-2 ${mode === 'image' ? 'text-slate-900' : 'text-slate-500'}`}
            >
              <Camera size={16}/> Photo Scan
            </button>
          </div>

          <div className="min-h-[280px] mb-8">
            {mode === 'text' ? (
              <textarea 
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                className="w-full h-64 p-6 rounded-[2rem] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none resize-none text-xl placeholder:text-slate-300 transition-all font-medium leading-relaxed"
                placeholder="e.g. A bowl of oatmeal with banana and a tablespoon of peanut butter..."
                autoFocus
              />
            ) : (
              <div className="space-y-4 h-full">
                {imagePreview ? (
                  <div className="relative rounded-[2rem] overflow-hidden h-64 bg-black group shadow-lg">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-90" />
                    <button 
                      onClick={() => { setImagePreview(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                      className="absolute top-4 right-4 bg-black/60 text-white p-2.5 rounded-full hover:bg-black/80 transition-colors backdrop-blur-md"
                    >
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="h-64 rounded-[2rem] border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-4 text-slate-400 cursor-pointer hover:bg-brand-50 hover:border-brand-400 hover:text-brand-600 transition-all active:scale-[0.99]"
                  >
                    <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-2 group-hover:bg-white group-hover:shadow-md transition-all">
                       <Camera size={36} />
                    </div>
                    <div className="text-center px-8">
                        <span className="font-bold text-lg block text-slate-600">Tap to capture</span>
                        <span className="text-sm font-medium">or upload existing photo</span>
                    </div>
                  </div>
                )}
                <input type="file" ref={fileInputRef} accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
              </div>
            )}
          </div>

          <Button 
            onClick={analyze} 
            disabled={isLoading || (mode === 'text' && !textInput) || (mode === 'image' && !imagePreview)}
            className="w-full py-5 text-lg shadow-xl shadow-brand-500/20 rounded-2xl"
          >
            {isLoading ? <div className="flex items-center gap-3"><Loader2 className="animate-spin" size={22} /> Analyzing with Gemini...</div> : 'Log to Diary'}
          </Button>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{ 
  user: UserProfile; 
  logs: DayLog; 
  onAddWater: (amount: number) => void; 
  onAddFood: () => void;
}> = ({ user, logs, onAddWater, onAddFood }) => {
  const totals = logs.entries.reduce((acc, entry) => ({
    calories: acc.calories + (entry.nutrients?.calories || 0),
    protein: acc.protein + (entry.nutrients?.protein || 0),
    carbs: acc.carbs + (entry.nutrients?.carbs || 0),
    fat: acc.fat + (entry.nutrients?.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const caloriesRemaining = user.tdee - totals.calories;
  const progress = Math.min(100, (totals.calories / user.tdee) * 100);
  const macroData = [
    { name: 'Protein', value: totals.protein, target: (user.weight * 2), color: '#10b981', label: 'Protein' },
    { name: 'Carbs', value: totals.carbs, target: 250, color: '#f59e0b', label: 'Carbs' },
    { name: 'Fat', value: totals.fat, target: 70, color: '#6366f1', label: 'Fats' },
  ];

  return (
    <div className="space-y-8 pb-32 animate-in fade-in duration-500">
      <div className="px-2">
        <p className="text-slate-500 font-semibold mb-1 flex items-center gap-2">{getGreeting()}</p>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{user.name.split(' ')[0]} 👋</h1>
      </div>

      {/* Hero Card */}
      <div className="relative bg-slate-900 rounded-[32px] p-8 text-white overflow-hidden shadow-2xl shadow-slate-900/30 group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/30 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 mix-blend-screen opacity-80 group-hover:opacity-100 transition-opacity duration-1000" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[60px] translate-y-1/3 -translate-x-1/4 mix-blend-screen" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-300 text-sm font-bold tracking-wide uppercase">
               <Target size={14} /> Daily Budget
            </div>
            <div className="flex items-baseline gap-1">
                <span className="text-6xl font-black tracking-tighter">{Math.max(0, Math.round(caloriesRemaining))}</span>
            </div>
            <div className="text-sm font-medium text-slate-400">
                kcal remaining from <span className="text-white">{user.tdee}</span>
            </div>
          </div>
          
          <div className="w-32 h-32 relative flex items-center justify-center">
            {/* Glowing Ring Effect */}
            <div className="absolute inset-0 bg-brand-500/20 blur-xl rounded-full" />
            <svg className="w-full h-full -rotate-90 drop-shadow-lg" viewBox="0 0 36 36">
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              <path 
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                fill="none" 
                stroke={progress > 100 ? '#ef4444' : '#34d399'} 
                strokeWidth="3" 
                strokeDasharray={`${progress}, 100`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
                <Zap size={20} className={`${progress > 100 ? 'text-red-400' : 'text-emerald-400'} fill-current`} />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider opacity-80 flex items-center gap-2">
               <PieIcon size={16}/> Macro Breakdown
            </h3>
          </div>
          <div className="space-y-4">
            {macroData.map(m => (
               <div key={m.name}>
                  <div className="flex justify-between items-end mb-2">
                     <span className="text-sm font-bold text-slate-600">{m.label}</span>
                     <span className="text-sm font-bold text-slate-900">{Math.round(m.value)}g</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                     <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${Math.min(100, (m.value / 150) * 100)}%`, backgroundColor: m.color }} 
                     />
                  </div>
               </div>
            ))}
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 via-white to-white border-blue-100 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-xl -mr-4 -mt-4"/>
           
           <div className="flex justify-between items-start mb-6 relative z-10">
            <h3 className="font-bold text-blue-900/70 flex items-center gap-2 text-sm uppercase tracking-wider">
              <Droplet size={16} className="text-blue-500" fill="currentColor" /> Hydration
            </h3>
            <span className="text-sm font-black bg-white text-blue-600 px-3 py-1 rounded-xl shadow-sm ring-1 ring-blue-100">{logs.waterIntake} ml</span>
           </div>
           
           <div className="flex gap-3 relative z-10">
               {[250, 500].map(amt => (
                   <button 
                    key={amt} 
                    onClick={() => onAddWater(amt)} 
                    className="flex-1 py-4 rounded-2xl bg-blue-500 text-white font-bold hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-blue-500/20 flex flex-col items-center justify-center gap-1"
                   >
                     <Plus size={16} strokeWidth={3} />
                     <span className="text-xs opacity-90">+{amt}ml</span>
                   </button>
               ))}
           </div>
        </Card>
      </div>

      {/* Meals Section */}
      <div>
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-xl text-slate-900">Today's Meals</h3>
          <button onClick={onAddFood} className="text-brand-600 font-bold text-sm hover:bg-brand-50 px-3 py-1 rounded-lg transition-colors">
             + Add Item
          </button>
        </div>
        <div className="space-y-4">
          {logs.entries.length === 0 ? (
            <div 
                onClick={onAddFood}
                className="flex flex-col items-center justify-center py-12 text-slate-400 bg-white rounded-[32px] border-2 border-dashed border-slate-200 hover:border-brand-200 hover:bg-brand-50/30 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                 <Utensils size={24} className="text-slate-300 group-hover:text-brand-400" />
              </div>
              <p className="text-sm font-bold text-slate-500">Log your first meal</p>
            </div>
          ) : (
            logs.entries.slice().reverse().map(entry => (
              <div key={entry.id} className="group bg-white p-4 rounded-[24px] border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-lg transition-all flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-slate-100">
                  {entry.imageUrl ? (
                    <img src={entry.imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">🍽️</span>
                  )}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <h4 className="font-bold text-slate-900 truncate text-lg">{entry.name}</h4>
                  <p className="text-xs text-slate-500 truncate font-medium mb-2">{entry.description}</p>
                  <div className="flex gap-2">
                     <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg">{Math.round(entry.nutrients.protein)}g Pro</span>
                     <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg">{Math.round(entry.nutrients.carbs)}g Carb</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-xl text-slate-900">{Math.round(entry.nutrients.calories)}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">kcal</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const HistoryView: React.FC<{ logs: Record<string, DayLog> }> = ({ logs }) => {
  const historyData = Object.values(logs)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7)
    .map(log => ({
      date: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
      calories: log.entries.reduce((sum, e) => sum + e.nutrients.calories, 0),
    }));

  return (
    <div className="pb-32 space-y-8 animate-in fade-in duration-500">
      <div className="px-2">
         <h2 className="text-3xl font-black text-slate-900 mb-1">Your Progress</h2>
         <p className="text-slate-500 font-medium">Last 7 days activity</p>
      </div>
      
      <Card className="h-80 bg-white shadow-lg">
        <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-slate-700 flex items-center gap-2"><TrendingUp size={18} className="text-brand-500"/> Caloric Trend</h3>
        </div>
        <ResponsiveContainer width="100%" height="75%">
          <AreaChart data={historyData}>
            <defs>
              <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" axisLine={false} tickLine={false} fontSize={12} tick={{fill: '#94a3b8', fontWeight: 600}} dy={10} />
            <Tooltip 
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', padding: '12px'}}
                cursor={{stroke: '#e2e8f0', strokeWidth: 2}}
            />
            <Area type="monotone" dataKey="calories" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorCal)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="space-y-3 px-1">
        {Object.values(logs).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(log => (
          <div key={log.date} className="flex justify-between items-center p-5 bg-white rounded-[20px] border border-slate-100 shadow-sm">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                    <Calendar size={22} />
               </div>
               <div>
                 <div className="font-bold text-slate-900">{new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                 <div className="text-xs text-slate-500 font-bold mt-0.5">{log.entries.length} items • {log.waterIntake}ml water</div>
               </div>
             </div>
             <div className="text-right">
               <div className="font-black text-lg text-slate-900">{log.entries.reduce((s, e) => s + e.nutrients.calories, 0)}</div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">kcal</div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileView: React.FC<{ 
  user: UserProfile; 
  onLogout: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
}> = ({ user, onLogout, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile>(user);

  // Reset form when user changes
  useEffect(() => { setEditForm(user); }, [user]);

  const saveProfile = () => {
     const bmr = calculateBMR(editForm.weight, editForm.height, editForm.age, editForm.gender);
     const tdee = calculateTDEE(bmr, editForm.activityLevel, editForm.goal);
     onUpdateProfile({ ...editForm, bmr, tdee });
     setIsEditing(false);
  };

  // If editing, show full screen modal
  if (isEditing) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-bottom-10 duration-300">
         <div className="px-6 pt-safe pb-4 border-b border-slate-50 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
            <button onClick={() => setIsEditing(false)} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
              <ChevronLeft size={28} />
            </button>
            <h2 className="text-lg font-black text-slate-900">Edit Profile</h2>
            <button onClick={saveProfile} className="text-brand-600 font-bold text-base px-2">
              Save
            </button>
         </div>

         <div className="flex-1 overflow-y-auto p-6 pb-32 space-y-8 bg-slate-50/50">
            <div className="bg-white p-6 rounded-[28px] shadow-sm border border-slate-100 space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><UserIcon size={14}/> Personal Details</h3>
              <div className="space-y-5">
                  <Input label="Display Name" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                  <div className="grid grid-cols-2 gap-5">
                    <Input label="Age" type="number" value={editForm.age} onChange={e => setEditForm({...editForm, age: Number(e.target.value)})} />
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5">Gender</label>
                        <select 
                        value={editForm.gender}
                        onChange={e => setEditForm({...editForm, gender: e.target.value as Gender})}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-brand-500 outline-none font-semibold text-slate-900"
                        >
                        {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                  </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-[28px] shadow-sm border border-slate-100 space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Scale size={14}/> Body Metrics</h3>
               <div className="grid grid-cols-2 gap-5">
                  <Input label="Height (cm)" type="number" value={editForm.height} onChange={e => setEditForm({...editForm, height: Number(e.target.value)})} />
                  <Input label="Weight (kg)" type="number" value={editForm.weight} onChange={e => setEditForm({...editForm, weight: Number(e.target.value)})} />
               </div>
               {editForm.height && editForm.weight && (
                   <div className="p-4 bg-brand-50 rounded-2xl flex items-center gap-4">
                      <div className="w-10 h-10 bg-brand-200 rounded-full flex items-center justify-center text-brand-700 font-bold text-xs">BMI</div>
                      <div>
                          <span className="block font-bold text-brand-900">{(editForm.weight / Math.pow(editForm.height / 100, 2)).toFixed(1)}</span>
                          <span className="text-xs text-brand-700 opacity-80">Recalculated automatically</span>
                      </div>
                   </div>
               )}
            </div>

            <div className="bg-white p-6 rounded-[28px] shadow-sm border border-slate-100 space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Target size={14}/> Goals & Lifestyle</h3>
              <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5">Activity Level</label>
                    <select 
                        value={editForm.activityLevel} 
                        onChange={e => setEditForm({...editForm, activityLevel: e.target.value as ActivityLevel})}
                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-brand-500 outline-none font-semibold text-slate-900"
                    >
                        {Object.values(ActivityLevel).map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5">Goal</label>
                    <div className="grid grid-cols-1 gap-3">
                        {Object.values(Goal).map(g => (
                        <button 
                            key={g}
                            onClick={() => setEditForm({...editForm, goal: g})}
                            className={`p-4 rounded-2xl text-left font-bold text-sm transition-all border-2 flex justify-between items-center ${editForm.goal === g ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-transparent bg-slate-50 text-slate-500'}`}
                        >
                            {g}
                            {editForm.goal === g && <div className="w-2.5 h-2.5 rounded-full bg-brand-600" />}
                        </button>
                        ))}
                    </div>
                  </div>
              </div>
            </div>
         </div>
      </div>
    );
  }

  // View Mode
  return (
    <div className="pb-32 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-5">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-4xl shadow-xl shadow-brand-500/30 border-4 border-white">
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">{user.name}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-500 font-bold mt-1 bg-slate-100 px-3 py-1 rounded-full w-fit">
               <span>{user.age} yrs</span> 
               <span className="w-1 h-1 bg-slate-400 rounded-full"/>
               <span>{user.height}cm</span> 
               <span className="w-1 h-1 bg-slate-400 rounded-full"/>
               <span>{user.weight}kg</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
         <Card className="bg-slate-900 text-white border-none relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-32 h-32 bg-brand-500/20 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-brand-500/30 transition-colors" />
            <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2"><Scale size={14}/> BMI Score</div>
            <div className="flex flex-col">
               <div className="text-4xl font-black tracking-tighter">{(user.weight / Math.pow(user.height / 100, 2)).toFixed(1)}</div>
               <div className="text-xs font-bold text-brand-400 mt-1">Normal Weight</div>
            </div>
         </Card>
         <Card className="bg-gradient-to-br from-brand-50 to-brand-100/50 border-brand-100 group">
            <div className="text-brand-700/70 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2"><Zap size={14}/> Daily Target</div>
            <div className="flex flex-col">
               <div className="text-4xl font-black text-brand-900 tracking-tighter">{user.tdee}</div>
               <div className="text-xs font-bold text-brand-600 mt-1">Calories / day</div>
            </div>
         </Card>
      </div>

      <div className="space-y-4">
        <h3 className="font-black text-lg text-slate-900 px-2">Account Settings</h3>
        <div className="bg-white rounded-[28px] shadow-sm border border-slate-100 overflow-hidden">
           <button onClick={() => setIsEditing(true)} className="w-full flex justify-between items-center p-5 hover:bg-slate-50 transition-colors text-left group border-b border-slate-50">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl group-hover:scale-110 transition-transform"><Activity size={20}/></div>
               <div>
                 <span className="text-slate-900 font-bold block text-lg">Activity Level</span>
                 <span className="text-slate-400 text-sm font-medium block mt-0.5">Update your lifestyle</span>
               </div>
             </div>
             <ChevronRight size={20} className="text-slate-300" />
           </button>
           
           <button onClick={() => setIsEditing(true)} className="w-full flex justify-between items-center p-5 hover:bg-slate-50 transition-colors text-left group">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-purple-50 text-purple-500 rounded-2xl group-hover:scale-110 transition-transform"><Target size={20}/></div>
                <div>
                 <span className="text-slate-900 font-bold block text-lg">Current Goal</span>
                 <span className="text-slate-400 text-sm font-medium block mt-0.5">{user.goal}</span>
               </div>
             </div>
             <ChevronRight size={20} className="text-slate-300" />
           </button>
        </div>
      </div>

      <Button variant="danger" className="w-full justify-center py-5 rounded-2xl" onClick={onLogout}>
        <LogOut size={20} /> Sign Out
      </Button>
    </div>
  );
};

// --- Root App ---

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('nutriSpectraState');
      return saved ? JSON.parse(saved) : { user: null, logs: {}, isAuthenticated: false };
    } catch (e) { return { user: null, logs: {}, isAuthenticated: false }; }
  });

  const [view, setView] = useState<'dashboard' | 'history' | 'profile'>('dashboard');
  const [showAddFood, setShowAddFood] = useState(false);

  useEffect(() => {
    localStorage.setItem('nutriSpectraState', JSON.stringify(state));
  }, [state]);

  const handleLogin = () => setState(p => ({ ...p, isAuthenticated: true }));
  const handleOnboardingComplete = (profile: UserProfile) => setState(p => ({ ...p, user: profile }));
  const handleUpdateProfile = (updatedProfile: UserProfile) => setState(p => ({ ...p, user: updatedProfile }));
  
  const getTodayLog = (): DayLog => {
    const today = getTodayString();
    return state.logs[today] || { date: today, entries: [], waterIntake: 0 };
  };

  const updateTodayLog = (updater: (log: DayLog) => DayLog) => {
    const today = getTodayString();
    setState(prev => ({
      ...prev,
      logs: { ...prev.logs, [today]: updater(getTodayLog()) }
    }));
  };

  if (!state.isAuthenticated) return <AuthView onLogin={handleLogin} />;
  if (!state.user) return <Onboarding onComplete={handleOnboardingComplete} />;

  return (
    <div className="fixed inset-0 bg-slate-50 text-slate-900 font-sans overflow-hidden selection:bg-brand-200">
      <div className="w-full h-full md:max-w-[440px] md:mx-auto bg-slate-50/50 md:shadow-[0_0_60px_rgba(0,0,0,0.1)] md:rounded-[48px] relative flex flex-col overflow-hidden md:my-4 md:h-[calc(100%-2rem)] md:border-[12px] md:border-white ring-1 ring-slate-900/5">
        
        {/* Top Navigation */}
        <header className="px-6 pt-safe pb-2 flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-30 border-b border-slate-100/50 transition-all">
          <div className="flex items-center gap-3 mt-2">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
              <Activity size={20} strokeWidth={3} className="text-white" />
            </div>
            <span className="font-black text-xl tracking-tight text-slate-900">NutriSpectra</span>
          </div>
          <button onClick={() => setView('profile')} className="mt-2 w-10 h-10 rounded-full bg-slate-100 overflow-hidden border-2 border-white shadow-sm active:scale-95 transition-transform">
             {/* Tiny avatar preview */}
             <div className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-600 bg-gradient-to-br from-slate-100 to-slate-200">
               {state.user.name.charAt(0)}
             </div>
          </button>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 scroll-smooth no-scrollbar relative z-0">
          {view === 'dashboard' && (
            <Dashboard 
              user={state.user} 
              logs={getTodayLog()} 
              onAddWater={(amt) => updateTodayLog(l => ({ ...l, waterIntake: Math.max(0, l.waterIntake + amt) }))}
              onAddFood={() => setShowAddFood(true)}
            />
          )}
          {view === 'history' && <HistoryView logs={state.logs} />}
          {view === 'profile' && <ProfileView user={state.user} onLogout={() => setState({ user: null, logs: {}, isAuthenticated: false })} onUpdateProfile={handleUpdateProfile} />}
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="absolute bottom-0 left-0 w-full bg-white/90 backdrop-blur-2xl border-t border-slate-100 px-6 py-4 flex justify-between items-end z-40 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.03)] rounded-t-[32px]">
          <button 
            onClick={() => setView('dashboard')} 
            className={`flex flex-col items-center gap-1.5 w-20 transition-all duration-300 group ${view === 'dashboard' ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${view === 'dashboard' ? 'bg-brand-50 -translate-y-2' : 'translate-y-0'}`}>
               <Activity size={28} strokeWidth={view === 'dashboard' ? 2.5 : 2} />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wide transition-opacity duration-300 ${view === 'dashboard' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 absolute'}`}>Today</span>
          </button>
          
          <div className="relative -top-8">
             <button 
               onClick={() => setShowAddFood(true)}
               className="w-20 h-20 bg-gradient-to-tr from-brand-600 to-emerald-400 rounded-full shadow-2xl shadow-brand-500/40 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all border-[6px] border-slate-50 group"
             >
               <Plus size={36} strokeWidth={3} className="group-hover:rotate-90 transition-transform duration-300" />
             </button>
          </div>

          <button 
            onClick={() => setView('history')} 
            className={`flex flex-col items-center gap-1.5 w-20 transition-all duration-300 group ${view === 'history' ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${view === 'history' ? 'bg-brand-50 -translate-y-2' : 'translate-y-0'}`}>
               <HistoryIcon size={28} strokeWidth={view === 'history' ? 2.5 : 2} />
            </div>
             <span className={`text-[10px] font-bold uppercase tracking-wide transition-opacity duration-300 ${view === 'history' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 absolute'}`}>History</span>
          </button>
        </nav>

        {/* Modals */}
        {showAddFood && (
          <AddFoodModal 
            onClose={() => setShowAddFood(false)} 
            onAdd={(entry) => updateTodayLog(l => ({ ...l, entries: [...l.entries, entry] }))} 
          />
        )}
      </div>
    </div>
  );
}