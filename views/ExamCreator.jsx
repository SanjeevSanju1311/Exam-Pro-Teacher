import { useState } from "react";
import { Storage } from "../storage";
import { Save, Trash2, ArrowLeft, Settings2, HelpCircle, PlusCircle } from "lucide-react";

const ExamCreator = ({ onCancel, onSave, initialData, isEdit }) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [startTime, setStartTime] = useState(initialData?.startTime ? new Date(initialData.startTime).toISOString().slice(0, 16) : "");
  const [duration, setDuration] = useState(initialData?.durationMinutes || 60);
  const [passPercentage, setPassPercentage] = useState(initialData?.passPercentage || 40);
  const [departments, setDepartments] = useState(initialData?.departments || ["ALL"]);
  const [years, setYears] = useState(initialData?.years || ["ALL"]);
  const [sections, setSections] = useState(initialData?.sections || ["ALL"]);
  const [requirePasscode, setRequirePasscode] = useState(initialData ? initialData.requirePasscode : true);
  const [passcode, setPasscode] = useState(initialData?.passcode || "");
  const [questions, setQuestions] = useState(initialData?.questions || []);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "error") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const addQuestion = () => {
    const newQuestion = {
      id: Math.random().toString(36).substr(2, 9),
      type: "MCQ",
      text: "",
      options: ["", "", "", ""],
      correctOptionIndex: 0,
      correctOptionsIndices: [],
      correctAnswerText: "",
      languages: ["javascript", "python", "cpp", "java"],
      starterCode: "",
      testCases: [{ input: "", expectedOutput: "", isHidden: false }],
      marks: 1,
      negativeMarks: 0
    };
    setQuestions([...questions, newQuestion]);
  };
  const removeQuestion = (id) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };
  const updateQuestion = (id, updates) => {
    setQuestions(questions.map((q) => q.id === id ? { ...q, ...updates } : q));
  };
  const updateOption = (qId, optIdx, val) => {
    setQuestions(questions.map((q) => {
      if (q.id === qId) {
        const newOptions = [...q.options];
        newOptions[optIdx] = val;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (questions.length === 0) {
      showToast("Please add at least one question to the exam.");
      return;
    }
    if (departments.length === 0) {
      showToast("Please select at least one department.");
      return;
    }
    if (requirePasscode && !passcode.trim()) {
      showToast("Please provide a passcode, or uncheck the 'Require Passcode' option.");
      return;
    }
    const exam = {
      id: isEdit ? initialData.id : (initialData?.id && !isEdit ? Math.random().toString(36).substr(2, 9) : Math.random().toString(36).substr(2, 9)),
      title,
      description,
      startTime: new Date(startTime).toISOString(),
      durationMinutes: parseInt(duration, 10),
      bonusTimeMinutes: isEdit ? initialData.bonusTimeMinutes : 0,
      passPercentage: parseInt(passPercentage, 10),
      departments,
      years,
      sections,
      requirePasscode,
      passcode: requirePasscode ? passcode.trim() : "",
      questions,
      creatorId: isEdit ? initialData.creatorId : Storage.getCurrentUser()?.id || "anonymous",
      created_at: isEdit ? initialData.created_at : new Date().toISOString()
    };
    if (isEdit) {
      await Storage.updateExam(exam.id, exam);
    } else {
      await Storage.saveExam(exam);
    }
    onSave();
  };

  const toggleSelection = (state, setter, value) => {
    if (value === "ALL") {
      setter(["ALL"]);
    } else {
      const newState = state.filter(d => d !== "ALL");
      if (state.includes(value)) {
        setter(newState.filter(d => d !== value));
      } else {
        setter([...newState, value]);
      }
    }
  };

  return <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="flex items-center text-slate-500 hover:text-slate-900 transition-colors font-medium">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Dashboard
        </button>
        <h2 className="text-2xl font-bold text-slate-900">{isEdit ? "Edit Examination" : "New Examination"}</h2>
        <div className="w-20 hidden md:block" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 pb-20">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-8">
          <div className="flex items-center space-x-2 text-indigo-600 mb-2">
            <Settings2 className="h-5 w-5" />
            <h3 className="text-lg font-bold">Exam Configuration</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Title of Examination</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
                placeholder="e.g. Advanced Calculus - Final Term"
              />
            </div>
            
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Instructions / Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-28 resize-none placeholder:text-slate-400"
                placeholder="Important rules, syllabus coverage, and passing criteria..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Start Schedule</label>
              <input
                required
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Duration (Minutes)</label>
              <input
                type="number"
                required
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. 60"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Pass Mark (%)</label>
              <input
                type="number"
                required
                min="1"
                max="100"
                value={passPercentage}
                onChange={(e) => setPassPercentage(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. 40"
              />
            </div>

            {/* Target Eligibility Section */}
            <div className="col-span-full border-t border-slate-100 pt-6">
              <h4 className="text-md font-bold text-slate-900 mb-4">Target Eligibility</h4>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Departments</label>
                  <div className="flex flex-wrap gap-3">
                    {["ALL", "CSE", "ECE", "EEE", "IT", "AIDS", "MECH"].map(dept => {
                      const isSelected = departments.includes(dept);
                      return (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => toggleSelection(departments, setDepartments, dept)}
                          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border-2 ${isSelected ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
                        >
                          {dept}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Year</label>
                  <div className="flex flex-wrap gap-3">
                    {["ALL", "I", "II", "III", "IV"].map(year => {
                      const isSelected = years.includes(year);
                      return (
                        <button
                          key={year}
                          type="button"
                          onClick={() => toggleSelection(years, setYears, year)}
                          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border-2 ${isSelected ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
                        >
                          {year === "ALL" ? "All Years" : `Year ${year}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Sections</label>
                  <div className="flex flex-wrap gap-3">
                    {["ALL", "A", "B", "C"].map(sec => {
                      const isSelected = sections.includes(sec);
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => toggleSelection(sections, setSections, sec)}
                          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border-2 ${isSelected ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
                        >
                          {sec === "ALL" ? "All Sections" : `Section ${sec}`}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs font-medium text-slate-400 mt-2">Leave unclicked or select "All Sections" to make it visible to students who have "No Section".</p>
                </div>
              </div>
            </div>

            <div className="col-span-full border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-semibold text-slate-700">Exam Passcode Protection</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requirePasscode"
                    checked={requirePasscode}
                    onChange={(e) => setRequirePasscode(e.target.checked)}
                    className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="requirePasscode" className="text-sm font-semibold text-slate-600 cursor-pointer">Require Passcode</label>
                </div>
              </div>
              
              {requirePasscode && (
                <input
                  type="text"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Enter a secure passcode for this exam..."
                />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center bg-slate-100/50 p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center space-x-2">
              <HelpCircle className="h-5 w-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-slate-900">Questions Bank ({questions.length})</h3>
            </div>
            <p className="text-xs font-medium text-slate-500 italic">Add questions using the button at the bottom</p>
          </div>

          {questions.map((q, idx) => <div key={q.id} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-6 relative overflow-hidden group animate-in slide-in-from-bottom-2 duration-300">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-200 group-hover:bg-indigo-600 transition-all" />
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <span className="bg-slate-100 text-slate-500 w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs">#{idx + 1}</span>
                  <select
                    value={q.type || "MCQ"}
                    onChange={(e) => updateQuestion(q.id, { type: e.target.value })}
                    className="bg-transparent border-none text-sm font-bold text-slate-400 uppercase tracking-widest focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="MCQ">Multiple Choice</option>
                    <option value="CHECKBOXES">Checkboxes</option>
                    <option value="DROPDOWN">Dropdown</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                    <option value="LONG_ANSWER">Long Answer</option>
                    <option value="CODING">Coding Challenge</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  className="text-slate-300 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                <textarea
                  required
                  value={q.text}
                  onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-24 resize-none font-semibold text-lg"
                  placeholder="Type your question here..."
                />

                {(q.type === "MCQ" || q.type === "DROPDOWN" || !q.type) && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {q.options.map((opt, optIdx) => <div key={optIdx} className="relative group/opt">
                        <div className={`flex items-center p-1 rounded-2xl border-2 transition-all ${q.correctOptionIndex === optIdx ? "border-indigo-600 bg-indigo-50/30" : "border-slate-100"}`}>
                          <div className="flex-shrink-0 ml-3">
                            <input
                              type="radio"
                              name={`correct-${q.id}`}
                              checked={q.correctOptionIndex === optIdx}
                              onChange={() => updateQuestion(q.id, { correctOptionIndex: optIdx })}
                              className="w-5 h-5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                            />
                          </div>
                          <input
                            required
                            type="text"
                            value={opt}
                            onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                            className="flex-grow px-4 py-3 bg-transparent outline-none font-medium placeholder:text-slate-300"
                            placeholder={`Answer Choice ${optIdx + 1}`}
                          />
                        </div>
                      </div>)}
                  </div>}

                {q.type === "CHECKBOXES" && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {q.options.map((opt, optIdx) => {
                      const isChecked = q.correctOptionsIndices?.includes(optIdx) || false;
                      return <div key={optIdx} className="relative group/opt">
                          <div className={`flex items-center p-1 rounded-2xl border-2 transition-all ${isChecked ? "border-indigo-600 bg-indigo-50/30" : "border-slate-100"}`}>
                            <div className="flex-shrink-0 ml-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  const currentIndices = q.correctOptionsIndices || [];
                                  const newIndices = isChecked ? currentIndices.filter((i) => i !== optIdx) : [...currentIndices, optIdx];
                                  updateQuestion(q.id, { correctOptionsIndices: newIndices });
                                }}
                                className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                              />
                            </div>
                            <input
                              required
                              type="text"
                              value={opt}
                              onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                              className="flex-grow px-4 py-3 bg-transparent outline-none font-medium placeholder:text-slate-300"
                              placeholder={`Answer Choice ${optIdx + 1}`}
                            />
                          </div>
                        </div>;
                    })}
                  </div>}

                {(q.type === "SHORT_ANSWER" || q.type === "LONG_ANSWER") && <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 mb-4">
                    <strong>Note:</strong> Subjective questions require manual evaluation. You can optionally provide a reference answer below.
                    <textarea
                      value={q.correctAnswerText || ""}
                      onChange={(e) => updateQuestion(q.id, { correctAnswerText: e.target.value })}
                      className="w-full mt-2 px-4 py-3 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all resize-none font-medium text-amber-900 placeholder:text-amber-300"
                      placeholder="Teacher's Reference Answer (Optional)"
                    />
                  </div>}

                {q.type === "CODING" && (
                  <div className="space-y-4 border border-slate-200 p-4 rounded-xl">
                    <div className="flex flex-col gap-2">
                       <label className="text-sm font-bold text-slate-700">Allowed Languages</label>
                       <div className="flex flex-wrap gap-4 mt-1">
                         {['javascript', 'python', 'c', 'cpp', 'java'].map(lang => {
                           const isChecked = (q.languages || ["javascript", "python", "cpp", "java"]).includes(lang);
                           const displayLang = lang === 'cpp' ? 'C++' : (lang === 'c' ? 'C' : lang);
                           return (
                             <label key={lang} className="flex items-center space-x-2 cursor-pointer bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors">
                               <input 
                                 type="checkbox" 
                                 checked={isChecked}
                                 onChange={(e) => {
                                   const currentLangs = q.languages || ["javascript", "python", "cpp", "java"];
                                   if (e.target.checked) updateQuestion(q.id, { languages: [...currentLangs, lang] });
                                   else updateQuestion(q.id, { languages: currentLangs.filter(l => l !== lang) });
                                 }}
                                 className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 rounded border-slate-300"
                               />
                               <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">{displayLang}</span>
                             </label>
                           );
                         })}
                       </div>
                    </div>
                    <div className="flex flex-col gap-3 mt-4">
                       <label className="text-sm font-bold text-slate-700">Function Signature Builder</label>
                       <div className="flex gap-4">
                         <div className="flex-1">
                           <label className="text-xs font-bold text-slate-500 uppercase">Function Name</label>
                           <input type="text" placeholder="e.g. twoSum" 
                             value={q.functionSignature?.name || ""} 
                             onChange={(e) => updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), name: e.target.value } })} 
                             className="w-full mt-1 px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono"
                           />
                         </div>
                         <div className="flex-1">
                           <label className="text-xs font-bold text-slate-500 uppercase">Return Type</label>
                           <select 
                             value={q.functionSignature?.returnType || "Integer"} 
                             onChange={(e) => updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), returnType: e.target.value } })}
                             className="w-full mt-1 px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono"
                           >
                             {["Integer", "Long", "Float/Double", "String", "Boolean", "Character", "Integer Array", "String Array", "Character Array", "2D Integer Array (Matrix)", "2D String Array"].map(t => <option key={t} value={t}>{t}</option>)}
                           </select>
                         </div>
                       </div>
                       
                       <div className="space-y-2 mt-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                         <label className="text-xs font-bold text-slate-500 uppercase">Parameters</label>
                         {(q.functionSignature?.parameters || []).map((p, pIdx) => (
                            <div key={pIdx} className="flex gap-2 items-center">
                              <input type="text" placeholder="Param Name (e.g. nums)" 
                                value={p.name} 
                                onChange={(e) => {
                                   const newParams = [...(q.functionSignature?.parameters || [])];
                                   newParams[pIdx].name = e.target.value;
                                   updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), parameters: newParams } });
                                }}
                                className="flex-1 px-2 py-1.5 bg-white border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-mono"
                              />
                              <select 
                                value={p.type} 
                                onChange={(e) => {
                                   const newParams = [...(q.functionSignature?.parameters || [])];
                                   newParams[pIdx].type = e.target.value;
                                   updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), parameters: newParams } });
                                }}
                                className="flex-1 px-2 py-1.5 bg-white border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-mono"
                              >
                                {["Integer", "Long", "Float/Double", "String", "Boolean", "Character", "Integer Array", "String Array", "Character Array", "2D Integer Array (Matrix)", "2D String Array"].map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                              <button type="button" onClick={() => {
                                 const newParams = (q.functionSignature?.parameters || []).filter((_, i) => i !== pIdx);
                                 updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), parameters: newParams } });
                              }} className="text-red-500 font-bold hover:text-red-700 px-2 py-1">✕</button>
                            </div>
                         ))}
                         <button type="button" onClick={() => {
                            const newParams = [...(q.functionSignature?.parameters || []), { name: "", type: "Integer" }];
                            updateQuestion(q.id, { functionSignature: { ...(q.functionSignature || {}), parameters: newParams } });
                         }} className="text-[10px] uppercase tracking-wider bg-indigo-100 text-indigo-700 px-2 py-1.5 rounded font-bold hover:bg-indigo-200 transition-colors mt-2">
                            + Add Parameter
                         </button>
                       </div>
                    </div>

                    <div className="mt-6">
                       <div className="flex justify-between items-center mb-2">
                         <label className="text-sm font-bold text-slate-700">Test Cases</label>
                         <span className="text-[10px] text-slate-400 font-bold uppercase">Format arrays like [1, 2, 3] or [[1,2], [3,4]]</span>
                       </div>
                       {(q.testCases || []).map((tc, tcIdx) => (
                         <div key={tcIdx} className="bg-slate-50 p-3 rounded-lg mb-2 relative border border-slate-200">
                            <button type="button" onClick={() => {
                              const newTestCases = q.testCases.filter((_, i) => i !== tcIdx);
                              updateQuestion(q.id, { testCases: newTestCases });
                            }} className="absolute top-2 right-2 text-red-500 font-bold hover:text-red-700 transition-colors">✕</button>
                            
                            <div className="mt-2 space-y-3">
                               <div className="space-y-2 border-b border-slate-200 pb-3">
                                 <label className="text-xs text-slate-500 font-bold uppercase">Inputs</label>
                                 {(q.functionSignature?.parameters || []).map((p, pIdx) => (
                                    <div key={pIdx} className="flex gap-2 items-center">
                                      <span className="w-32 text-xs font-mono font-bold text-slate-700 truncate text-right">{p.name} ({p.type}):</span>
                                      <input type="text" 
                                        value={tc.args?.[p.name] || ""} 
                                        onChange={(e) => {
                                           const newTestCases = [...q.testCases];
                                           newTestCases[tcIdx].args = { ...(newTestCases[tcIdx].args || {}), [p.name]: e.target.value };
                                           updateQuestion(q.id, { testCases: newTestCases });
                                        }} 
                                        className="flex-1 text-xs font-mono p-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-indigo-500 outline-none" 
                                        placeholder={`Value for ${p.name}`}
                                      />
                                    </div>
                                 ))}
                                 {(!q.functionSignature?.parameters || q.functionSignature.parameters.length === 0) && (
                                    <div className="text-xs text-amber-600 font-bold">Please add parameters in the Function Builder first.</div>
                                 )}
                               </div>
                               <div>
                                 <label className="text-xs text-slate-500 font-bold uppercase">Expected Output ({q.functionSignature?.returnType || "Integer"})</label>
                                 <input type="text" 
                                   value={tc.expectedOutput} 
                                   onChange={(e) => {
                                      const newTestCases = [...q.testCases];
                                      newTestCases[tcIdx].expectedOutput = e.target.value;
                                      updateQuestion(q.id, { testCases: newTestCases });
                                   }} 
                                   className="w-full text-xs font-mono p-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-indigo-500 outline-none mt-1" 
                                   placeholder="Expected return value"
                                 />
                               </div>
                            </div>
                            <div className="mt-3 flex items-center">
                               <input type="checkbox" checked={tc.isHidden} onChange={(e) => {
                                    const newTestCases = [...q.testCases];
                                    newTestCases[tcIdx].isHidden = e.target.checked;
                                    updateQuestion(q.id, { testCases: newTestCases });
                               }} className="mr-2 w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded cursor-pointer" />
                               <span className="text-xs text-slate-600 font-bold cursor-pointer">Hidden Test Case (Used for final grading only)</span>
                            </div>
                         </div>
                       ))}
                       <button type="button" onClick={() => {
                         const newTestCases = [...(q.testCases || []), { args: {}, expectedOutput: "", isHidden: false }];
                         updateQuestion(q.id, { testCases: newTestCases });
                       }} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg font-bold hover:bg-indigo-200 transition-colors w-full mt-2 border border-indigo-200">
                         + Add Test Case
                       </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-8 pt-6 border-t border-slate-100">
                  <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Correct Weight:</label>
                    <input
                      type="number"
                      min="0"
                      value={q.marks}
                      onChange={(e) => updateQuestion(q.id, { marks: parseInt(e.target.value) || 0 })}
                      className="w-12 bg-transparent text-center font-black text-indigo-600 focus:ring-0 outline-none"
                    />
                  </div>
                  <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Negative Penalty:</label>
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      value={q.negativeMarks}
                      onChange={(e) => updateQuestion(q.id, { negativeMarks: parseFloat(e.target.value) || 0 })}
                      className="w-12 bg-transparent text-center font-black text-red-500 focus:ring-0 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>)}

          <button
            type="button"
            onClick={addQuestion}
            className="w-full py-10 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group"
          >
            <PlusCircle className="h-10 w-10 mb-2 group-hover:scale-110 transition-transform" />
            <span className="font-bold">Add Next Question</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-10 border-t border-slate-200">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
          >
            Discard Changes
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto px-12 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center justify-center"
          >
            <Save className="h-5 w-5 mr-2" />
            {isEdit ? "Update Examination" : "Publish Examination"}
          </button>
        </div>
      </form>

      {toastMessage && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5">
          <div className={`px-6 py-4 rounded-xl shadow-2xl flex items-center ${toastMessage.type === "error" ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
            <span className="font-bold">{toastMessage.message}</span>
            <button onClick={() => setToastMessage(null)} className="ml-4 opacity-70 hover:opacity-100 font-bold transition-opacity">✕</button>
          </div>
        </div>
      )}
    </div>;
};

export default ExamCreator;
