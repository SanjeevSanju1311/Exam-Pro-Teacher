import { useState, useEffect } from "react";
import { Storage } from "./storage";
import Login from "./views/Login";
import TeacherDashboard from "./views/TeacherDashboard";
import ExamCreator from "./views/ExamCreator";
import TeacherAnalytics from "./views/TeacherAnalytics";
import AdminDashboard from "./views/AdminDashboard";
import Navbar from "./components/Navbar";

const App = () => {
  const [user, setUser] = useState(() => Storage.getCurrentUser());
  const [view, setView] = useState("dashboard");
  const [selectedExam, setSelectedExam] = useState(null);
  const [examToDuplicate, setExamToDuplicate] = useState(null);
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const data = await Storage.getAttempts();
      setAttempts(data);
    };
    fetchData();
  }, []);

  const handleLogin = (name, role, rollNo, department) => {
    if (role === "ADMIN") {
      const adminUser = { id: "admin", name: "Administrator", role: "ADMIN" };
      setUser(adminUser);
      Storage.setCurrentUser(adminUser);
      return;
    }
    const id = name.trim().toLowerCase() + "_teacher";
    const newUser = { id, name, role: "TEACHER" };
    setUser(newUser);
    Storage.setCurrentUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    Storage.setCurrentUser(null);
    setView("dashboard");
  };

  if (!user) {
    return <Login onLogin={handleLogin} isTeacherOnly={true} />;
  }

  if (user.role === "ADMIN") {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} onLogout={handleLogout} onHome={() => setView("dashboard")} />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <AdminDashboard />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} onLogout={handleLogout} onHome={() => setView("dashboard")} />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === "dashboard" && (
          <TeacherDashboard
            user={user}
            onCreateExam={(initialData = null) => {
              setExamToDuplicate({ data: initialData, isEdit: false });
              setView("create-exam");
            }}
            onEditExam={(exam) => {
              setExamToDuplicate({ data: exam, isEdit: true });
              setView("create-exam");
            }}
            onViewAnalytics={(exam) => {
              setSelectedExam(exam);
              setView("analytics");
            }}
          />
        )}

        {view === "create-exam" && (
          <ExamCreator
            initialData={examToDuplicate?.data}
            isEdit={examToDuplicate?.isEdit}
            onCancel={() => {
              setExamToDuplicate(null);
              setView("dashboard");
            }}
            onSave={() => {
              setExamToDuplicate(null);
              setView("dashboard");
            }}
          />
        )}

        {view === "analytics" && selectedExam && (
          <TeacherAnalytics
            exam={selectedExam}
            attempts={attempts.filter((a) => a.examId === selectedExam.id)}
            onBack={() => setView("dashboard")}
          />
        )}
      </main>
    </div>
  );
};

export default App;
