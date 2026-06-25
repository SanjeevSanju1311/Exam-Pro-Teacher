import { useMemo, useState, useEffect } from "react";
import { Storage } from "../storage";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ArrowLeft, Users, Target, Clock, AlertTriangle, TrendingUp, HelpCircle, CheckCircle, Save, X, Search, Filter, ArrowDownWideNarrow, ArrowUpWideNarrow, Timer } from "lucide-react";
const TeacherAnalytics = ({ exam: initialExam, attempts: initialAttempts, onBack }) => {
  const [exam, setExam] = useState(initialExam);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  
  const [filterSearch, setFilterSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("SCORE_DESC");
  const [showBonusTimeModal, setShowBonusTimeModal] = useState(false);
  const [bonusAmount, setBonusAmount] = useState(5);

  useEffect(() => {
    const fetchData = async () => {
      const exams = await Storage.getExams();
      const current = exams.find(e => e.id === initialExam.id);
      if (current) setExam(current);
      setAttempts(await Storage.getAttempts(initialExam.id));
    };
    const timer = setInterval(fetchData, 5000);
    return () => clearInterval(timer);
  }, [initialExam.id]);
  const [editableMarks, setEditableMarks] = useState({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (selectedAttempt) {
      setEditableMarks(selectedAttempt.questionMarks || {});
    }
  }, [selectedAttempt]);
  const handlePublishResults = async () => {
    setIsPublishing(true);
    await Storage.updateExam(exam.id, { resultsPublished: !exam.resultsPublished });
    setExam({ ...exam, resultsPublished: !exam.resultsPublished });
    setIsPublishing(false);
  };
  const handleSaveMarks = async () => {
    if (!selectedAttempt) return;
    const newScore = Object.values(editableMarks).reduce((a, b) => a + b, 0);
    await Storage.updateAttempt(selectedAttempt.id, { questionMarks: editableMarks, score: newScore });
    showToast("Marks updated successfully!", "success");
    setAttempts(await Storage.getAttempts(exam.id));
    setSelectedAttempt(null);
  };
  const renderAnswer = (q, ans) => {
    if (ans === void 0 || ans === "") return <span className="text-slate-400 italic">No Answer</span>;
    if (q.type === "MCQ" || q.type === "DROPDOWN") {
      return <span>{q.options[ans] || "Invalid Option"}</span>;
    }
    if (q.type === "CHECKBOXES") {
      const indices = ans;
      return <span>{indices.map((i) => q.options[i]).join(", ")}</span>;
    }
    if (q.type === "CODING") {
      const codeData = typeof ans === 'object' ? ans : { code: ans, testResults: [] };
      return (
        <div className="space-y-4">
          <div className="bg-slate-900 text-green-400 p-3 rounded-lg font-mono text-xs whitespace-pre-wrap overflow-x-auto">
            {codeData.code || "No code submitted"}
          </div>
          {codeData.testResults && codeData.testResults.length > 0 && (
            <div className="space-y-2 mt-4">
              <h5 className="text-xs font-bold text-slate-500 uppercase">Test Case Results</h5>
              {codeData.testResults.map((tr, idx) => (
                <div key={idx} className={`p-3 rounded-lg border ${tr.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-700">Test Case {idx + 1}</span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${tr.passed ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                      {tr.passed ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-500">Inputs:</span>
                      <div className="font-mono bg-white p-1 rounded mt-1 overflow-x-auto whitespace-pre-wrap max-h-20">
                        {q.functionSignature?.parameters ? 
                           q.functionSignature.parameters.map(p => `${p.name} = ${tr.args?.[p.name] || "null"}`).join("\n") 
                           : tr.input || "(None)"}
                      </div>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Expected:</span>
                      <div className="font-mono bg-white p-1 rounded mt-1 overflow-x-auto whitespace-pre-wrap max-h-20">{tr.expectedOutput || "(None)"}</div>
                    </div>
                    <div className="col-span-2">
                      <span className={`font-bold ${tr.passed ? 'text-green-600' : 'text-red-600'}`}>{tr.isError ? "Error Message:" : "Output:"}</span>
                      <div className="font-mono bg-white p-1 rounded mt-1 overflow-x-auto whitespace-pre-wrap max-h-32">{tr.output || "(None)"}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    return <span>{ans.toString()}</span>;
  };
  const renderCorrectAnswer = (q) => {
    if (q.type === "MCQ" || q.type === "DROPDOWN" || !q.type) {
      return <span>{q.options[q.correctOptionIndex]}</span>;
    }
    if (q.type === "CHECKBOXES") {
      const indices = q.correctOptionsIndices || [];
      return <span>{indices.map((i) => q.options[i]).join(", ")}</span>;
    }
    if (q.type === "SHORT_ANSWER" || q.type === "LONG_ANSWER") {
      return <span>{q.correctAnswer || q.correctAnswerText || "Subjective / Manually Evaluated"}</span>;
    }
    if (q.type === "CODING") {
      return (
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-600">Expected Test Cases:</p>
          {(q.testCases || []).map((tc, idx) => (
            <div key={idx} className="bg-slate-50 p-2 rounded border border-slate-200 text-xs font-mono">
              <div className="mb-1"><span className="font-bold text-slate-400">Input:</span> <br/>{tc.input || "(None)"}</div>
              <div><span className="font-bold text-slate-400">Output:</span> <br/>{tc.expectedOutput || "(None)"}</div>
              {tc.isHidden && <div className="text-[10px] text-indigo-500 mt-1 font-bold">Hidden from student</div>}
            </div>
          ))}
        </div>
      );
    }
    return <span className="text-slate-400 italic">No Answer Specified</span>;
  };
  const formatTimeSpent = (seconds) => {
    if (!seconds) return "0 sec";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    if (m > 0) {
      return `${m} min: ${s.toString().padStart(2, '0')} sec`;
    }
    return `${s} sec`;
  };
  const stats = useMemo(() => {
    if (attempts.length === 0) return null;
    const completedAttempts = attempts.filter((a) => a.status === "COMPLETED" || !a.status);
    const inProgressAttempts = attempts.filter((a) => a.status === "IN_PROGRESS");
    const totalEnrolled = attempts.length;

    let avgScore = 0, maxScoreVal = 0, minScoreVal = 0, passCount = 0, failCount = 0;
    let avgTime = 0, minTime = 0, maxTime = 0;
    let mostCorrectQ = null, mostWrongQ = null, qStats = [];

    if (completedAttempts.length > 0) {
      const totalScores = completedAttempts.reduce((acc, a) => acc + a.score, 0);
      avgScore = totalScores / completedAttempts.length;
      const scores = completedAttempts.map((a) => a.score);
      maxScoreVal = Math.max(...scores);
      minScoreVal = Math.min(...scores);
      const passThreshold = (exam.passPercentage || 40) / 100 * exam.questions.reduce((acc, q) => acc + q.marks, 0);
      passCount = completedAttempts.filter((a) => a.score >= passThreshold).length;
      failCount = completedAttempts.length - passCount;
      const durations = completedAttempts.map((a) => {
        const start = new Date(a.startTime).getTime();
        const end = new Date(a.endTime).getTime();
        return (end - start) / 1e3;
      });
      avgTime = durations.reduce((acc, d) => acc + d, 0) / durations.length;
      minTime = Math.min(...durations);
      maxTime = Math.max(...durations);
      
      qStats = exam.questions.map((q, index) => {
        const attemptedQ = completedAttempts.filter((a) => a.answers && a.answers[q.id] !== void 0);
        const correctOnes = attemptedQ.filter((a) => {
          if (q.type === "CHECKBOXES") {
            const correct = q.correctOptionsIndices || [];
            const selected = a.answers[q.id] || [];
            return correct.length === selected.length && correct.every((v) => selected.includes(v));
          } else if (q.type === "MCQ" || q.type === "DROPDOWN" || !q.type) {
            return a.answers[q.id] === q.correctOptionIndex;
          }
          return a.questionMarks && a.questionMarks[q.id] && a.questionMarks[q.id] > 0;
        });
        return {
          id: q.id,
          qLabel: `Question ${index + 1}`,
          text: q.text,
          correctCount: correctOnes.length,
          wrongCount: attemptedQ.length - correctOnes.length,
          successRate: correctOnes.length / (attemptedQ.length || 1) * 100
        };
      });
      mostCorrectQ = [...qStats].sort((a, b) => b.correctCount - a.correctCount)[0];
      mostWrongQ = [...qStats].sort((a, b) => b.wrongCount - a.wrongCount)[0];
    }

    return {
      totalEnrolled,
      completedCount: completedAttempts.length,
      inProgressCount: inProgressAttempts.length,
      avgScore,
      maxScoreVal,
      minScoreVal,
      passCount,
      failCount,
      avgTime,
      minTime,
      maxTime,
      mostCorrectQ,
      mostWrongQ,
      qStats
    };
  }, [attempts, exam]);
  if (!stats) {
    return <div className="text-center py-20">
        <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900">No attempts yet</h2>
        <p className="text-slate-500 mt-2">Wait for students to participate to see insights.</p>
        <button onClick={onBack} className="mt-8 text-indigo-600 font-bold flex items-center justify-center mx-auto">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to dashboard
        </button>
      </div>;
  }
  const pieData = [
    { name: "Passed", value: stats.passCount, color: "#10b981" },
    { name: "Failed", value: stats.failCount, color: "#f43f5e" }
  ];
  return <div className="space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-900 mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-slate-900">Analytics: {exam.title}</h1>
          <p className="text-slate-500 flex items-center mt-1">
            Comprehensive overview of student performance
            {exam.bonusTimeMinutes > 0 && (
              <span className="ml-3 text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full flex items-center">
                <Timer className="w-3 h-3 mr-1" />
                +{exam.bonusTimeMinutes}m Bonus Added
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          {exam.status !== "COMPLETED" && !exam.isStopped && (
            <button
              onClick={() => setShowBonusTimeModal(true)}
              className="px-4 py-3 rounded-xl font-bold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all flex items-center shadow-sm"
            >
              <Timer className="w-4 h-4 mr-2" />
              Add Bonus Time
            </button>
          )}
          <button
            onClick={handlePublishResults}
            disabled={isPublishing}
            className={`px-6 py-3 rounded-xl font-bold text-white transition-all shadow-md ${exam.resultsPublished ? "bg-red-500 hover:bg-red-600" : "bg-indigo-600 hover:bg-indigo-700"}`}
          >
            {isPublishing ? "Processing..." : exam.resultsPublished ? "Unpublish Results" : "Publish Results"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Users className="h-5 w-5" /></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendance</span>
          </div>
          <p className="text-3xl font-black text-slate-900">{stats.totalEnrolled}</p>
          <div className="flex mt-2 space-x-3 text-xs font-bold">
            <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded">{stats.completedCount} Finished</span>
            <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded animate-pulse">{stats.inProgressCount} Live</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Target className="h-5 w-5" /></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Score</span>
          </div>
          <p className="text-3xl font-black text-slate-900">{stats.avgScore.toFixed(1)}</p>
          <p className="text-sm text-slate-400 mt-1">Overall Performance</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Clock className="h-5 w-5" /></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avg Time</span>
          </div>
          <p className="text-3xl font-black text-slate-900">{(stats.avgTime / 60).toFixed(1)} <span className="text-sm font-normal">min</span></p>
          <p className="text-sm text-slate-400 mt-1">Completion Speed</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertTriangle className="h-5 w-5" /></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Violations</span>
          </div>
          <p className="text-3xl font-black text-slate-900">{attempts.reduce((acc, a) => acc + a.tabSwitchCount, 0)}</p>
          <p className="text-sm text-slate-400 mt-1">Total Tab Switches Detected</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-indigo-600" /> Score Distribution
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.qStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="qLabel" hide />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "#fff", borderRadius: "12px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                <Bar dataKey="correctCount" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Correct Answers" />
                <Bar dataKey="wrongCount" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Wrong Answers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2 text-green-600" /> Pass vs Fail
          </h3>
          <div className="flex-grow flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="text-center">
              <p className="text-2xl font-black text-green-600">{stats.passCount}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Passed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black text-red-500">{stats.failCount}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Failed</p>
            </div>
          </div>
        </div>
      </div>



      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50/50 gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-slate-900">Participant Records</h3>
            <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">{attempts.length} Total</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-600" />
              <input
                type="text"
                placeholder="Search by name or roll no..."
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm w-full sm:w-64 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="LIVE">Live</option>
              <option value="COMPLETED">Finished</option>
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="SCORE_DESC">Score (High-Low)</option>
              <option value="SCORE_ASC">Score (Low-High)</option>
              <option value="NAME_ASC">Name (A-Z)</option>
              <option value="NAME_DESC">Name (Z-A)</option>
              <option value="VIOLATIONS_DESC">Violations (High-Low)</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black tracking-widest border-b border-slate-100">
                <th className="px-8 py-4">Student</th>
                <th className="px-8 py-4">Roll No</th>
                <th className="px-8 py-4">Score</th>
                <th className="px-8 py-4">Pace</th>
                <th className="px-8 py-4">Violations (Tabs)</th>
                <th className="px-8 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attempts
                .filter(a => {
                  if (filterStatus === "LIVE" && a.status !== "IN_PROGRESS") return false;
                  if (filterStatus === "COMPLETED" && a.status === "IN_PROGRESS") return false;
                  if (filterSearch) {
                    const term = filterSearch.toLowerCase();
                    if (!a.studentName?.toLowerCase().includes(term) && !a.rollNo?.toLowerCase().includes(term)) return false;
                  }
                  return true;
                })
                .sort((a, b) => {
                  if (sortOrder === "SCORE_DESC") return (b.score || 0) - (a.score || 0);
                  if (sortOrder === "SCORE_ASC") return (a.score || 0) - (b.score || 0);
                  if (sortOrder === "NAME_ASC") return (a.studentName || "").localeCompare(b.studentName || "");
                  if (sortOrder === "NAME_DESC") return (b.studentName || "").localeCompare(a.studentName || "");
                  if (sortOrder === "VIOLATIONS_DESC") return ((b.violationsData?.length || b.tabSwitchCount || 0) - (a.violationsData?.length || a.tabSwitchCount || 0));
                  return 0;
                })
                .map((a) => {
    const isLive = a.status === "IN_PROGRESS";
    const passThreshold = (exam.passPercentage || 40) / 100 * exam.questions.reduce((acc, q) => acc + q.marks, 0);
    const passed = a.score >= passThreshold;
    const duration = isLive ? ((new Date().getTime() - new Date(a.startTime).getTime()) / 6e4) : ((new Date(a.endTime).getTime() - new Date(a.startTime).getTime()) / 6e4);
    return <tr
      key={a.id}
      onClick={() => setSelectedAttempt(a)}
      className="hover:bg-indigo-50/50 transition-colors cursor-pointer group"
    >
                    <td className="px-8 py-4 font-bold text-slate-700 group-hover:text-indigo-700">{a.studentName}</td>
                    <td className="px-8 py-4 text-slate-500 font-mono text-sm">{a.rollNo}</td>
                    <td className="px-8 py-4">
                      {isLive ? (
                        <span className="text-slate-400 italic font-medium">Pending</span>
                      ) : (
                        <>
                          <span className={`font-black ${passed ? "text-green-600" : "text-red-500"}`}>
                            {a.score}
                          </span>
                          <span className="text-slate-300 ml-1">/ {a.maxScore}</span>
                        </>
                      )}
                    </td>
                    <td className="px-8 py-4 text-slate-500 text-sm">{duration.toFixed(1)} min</td>
                    <td className="px-8 py-4">
                      <span className={`font-bold ${(a.violationsData?.length || a.tabSwitchCount) > 0 ? "text-red-500" : "text-slate-500"}`}>
                        {a.violationsData?.length || a.tabSwitchCount}
                      </span>
                    </td>
                    <td className="px-8 py-4">
                      {isLive ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 animate-pulse">
                          Live
                        </span>
                      ) : (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                          {passed ? "Passed" : "Failed"}
                        </span>
                      )}
                    </td>
                  </tr>;
  })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAttempt && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full flex flex-col max-h-[90vh] shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-3xl">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Review Submission: {selectedAttempt.studentName}</h3>
                <p className="text-sm text-slate-500 font-mono mt-1">Roll No: {selectedAttempt.rollNo} | Score: {Object.values(editableMarks).reduce((a, b) => a + b, 0)} / {selectedAttempt.maxScore}</p>
                <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="font-bold text-slate-400 block uppercase">Started</span>
                    <span className="font-semibold">{new Date(selectedAttempt.startTime).toLocaleTimeString()}</span>
                  </div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="font-bold text-slate-400 block uppercase">Completed</span>
                    <span className="font-semibold">{selectedAttempt.endTime ? new Date(selectedAttempt.endTime).toLocaleTimeString() : <span className="text-amber-500 italic animate-pulse">In Progress...</span>}</span>
                  </div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="font-bold text-slate-400 block uppercase">Total Time</span>
                    <span className="font-semibold">{selectedAttempt.endTime ? ((new Date(selectedAttempt.endTime).getTime() - new Date(selectedAttempt.startTime).getTime()) / 60000).toFixed(1) + " min" : <span className="text-amber-500 italic">Live</span>}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedAttempt(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-grow space-y-6">
              {selectedAttempt.violationsData && selectedAttempt.violationsData.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
                  <h4 className="text-red-800 font-bold mb-4 flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" /> Security Violations Detected ({selectedAttempt.violationsData.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedAttempt.violationsData.map((v, i) => (
                      <div key={i} className="flex items-center text-sm bg-white p-3 rounded-lg border border-red-100">
                        <span className="font-mono text-red-500 mr-4 font-bold">{new Date(v.timestamp).toLocaleTimeString()}</span>
                        <span className="text-red-900 font-medium mr-2">[{v.type}]</span>
                        <span className="text-red-700">{v.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {exam.questions.map((q, idx) => {
    const isSubjective = q.type === "SHORT_ANSWER" || q.type === "LONG_ANSWER";
    return <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                    <div className="flex justify-between items-start mb-4">
                      <p className="font-bold text-slate-800 text-lg"><span className="text-indigo-600 mr-2">Q{idx + 1}.</span>{q.text}</p>
                      <div className="flex items-center space-x-3">
                        {selectedAttempt.timeSpent && (
                          <div className="bg-slate-100 text-slate-500 px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {formatTimeSpent(selectedAttempt.timeSpent[q.id] || 0)} spent
                          </div>
                        )}
                        <div className="bg-white border border-slate-200 px-3 py-1 rounded-lg shadow-sm flex items-center space-x-2 shrink-0">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Marks:</span>
                        <input
      type="number"
      value={editableMarks[q.id] !== void 0 ? editableMarks[q.id] : 0}
      onChange={(e) => setEditableMarks({ ...editableMarks, [q.id]: parseFloat(e.target.value) || 0 })}
      className="w-16 font-black text-indigo-600 outline-none text-right bg-transparent"
    />
                        <span className="text-slate-400 font-bold">/ {q.marks}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Student's Answer</p>
                          <div className="text-slate-700 font-medium">
                            {renderAnswer(q, selectedAttempt.answers[q.id])}
                          </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Correct Answer</p>
                          <div className="text-slate-700 font-medium">
                            {renderCorrectAnswer(q)}
                          </div>
                        </div>
                      </div>

                      {isSubjective && q.correctAnswerText && <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-2">Teacher's Reference</p>
                          <p className="text-amber-900 font-medium">{q.correctAnswerText}</p>
                        </div>}
                    </div>
                  </div>;
  })}
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50 rounded-b-3xl">
              <button
    onClick={() => setSelectedAttempt(null)}
    className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors mr-3"
  >
                Cancel
              </button>
              <button
    onClick={handleSaveMarks}
    className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center"
  >
                <Save className="h-4 w-4 mr-2" />
                Save Updates
              </button>
            </div>
          </div>
        </div>}
        
      {toastMessage && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5">
          <div className={`px-6 py-4 rounded-xl shadow-2xl flex items-center ${toastMessage.type === "error" ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
            <span className="font-bold">{toastMessage.message}</span>
            <button onClick={() => setToastMessage(null)} className="ml-4 opacity-70 hover:opacity-100 font-bold transition-opacity">✕</button>
          </div>
        </div>
      )}

      {showBonusTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full mb-4 mx-auto">
              <Timer className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Add Bonus Time</h3>
            <p className="text-sm text-slate-500 mb-6">Give all students currently taking this exam additional time to complete it.</p>
            <div className="mb-6 flex justify-center items-center gap-4">
              <button onClick={() => setBonusAmount(Math.max(1, (parseInt(bonusAmount) || 0) - 1))} className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">-</button>
              <input 
                type="number"
                min="1"
                value={bonusAmount}
                onChange={(e) => setBonusAmount(e.target.value)}
                className="text-2xl font-black text-indigo-600 w-24 text-center border-b-2 border-slate-200 focus:border-indigo-600 outline-none bg-transparent"
              />
              <button onClick={() => setBonusAmount((parseInt(bonusAmount) || 0) + 1)} className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">+</button>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowBonusTimeModal(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
              <button 
                onClick={async () => {
                  const finalBonus = parseInt(bonusAmount);
                  if (isNaN(finalBonus) || finalBonus <= 0) {
                    showToast("Please enter a valid bonus time.", "error");
                    return;
                  }
                  const newTotalBonus = (exam.bonusTimeMinutes || 0) + finalBonus;
                  await Storage.updateExam(exam.id, { bonusTimeMinutes: newTotalBonus });
                  setExam({ ...exam, bonusTimeMinutes: newTotalBonus });
                  showToast(`Added ${finalBonus} minutes to the exam.`);
                  setShowBonusTimeModal(false);
                }} 
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
              >
                Add Time
              </button>
            </div>
          </div>
        </div>
      )}
    </div>;
};
var TeacherAnalytics_default = TeacherAnalytics;
export {
  TeacherAnalytics_default as default
};
