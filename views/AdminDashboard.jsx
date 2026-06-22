import { useState, useEffect } from "react";
import { Storage } from "../storage";
import { Users, GraduationCap, ShieldAlert, Key, Search, Save } from "lucide-react";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("TEACHERS");
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const t = await Storage.getAllTeachers();
    const s = await Storage.getAllStudents();
    setTeachers(t || []);
    setStudents(s || []);
  };

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSavePassword = async () => {
    if (!newPassword.trim()) {
      showToast("Password cannot be empty", "error");
      return;
    }
    
    try {
      if (activeTab === "TEACHERS") {
        await Storage.updateTeacherPassword(editingUser.id, newPassword);
      } else {
        await Storage.updateStudentPassword(editingUser.rollNo, newPassword);
      }
      showToast("Password updated successfully");
      setEditingUser(null);
      loadData();
    } catch (e) {
      showToast("Failed to update password", "error");
    }
  };

  const renderTable = (data, isTeacher) => {
    const filtered = data.filter(d => 
      (d.name && d.name.toLowerCase().includes(filterText.toLowerCase())) || 
      (!isTeacher && d.rollNo && d.rollNo.toLowerCase().includes(filterText.toLowerCase())) ||
      (isTeacher && d.id && d.id.toLowerCase().includes(filterText.toLowerCase()))
    );

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black tracking-widest border-b border-slate-100">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">{isTeacher ? "Username (ID)" : "Roll No"}</th>
              {!isTeacher && <th className="px-6 py-4">Department & Year</th>}
              <th className="px-6 py-4">Password (Raw)</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(user => (
              <tr key={isTeacher ? user.id : user.rollNo} className="hover:bg-indigo-50/50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-700">{user.name}</td>
                <td className="px-6 py-4 text-slate-500 font-mono text-sm">{isTeacher ? user.id : user.rollNo}</td>
                {!isTeacher && (
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    <span className="font-bold text-indigo-600">{user.department}</span> - Year {user.year} (Sec {user.section === "NO_SECTION" ? "None" : user.section})
                  </td>
                )}
                <td className="px-6 py-4">
                  {editingUser && (isTeacher ? editingUser.id === user.id : editingUser.rollNo === user.rollNo) ? (
                    <input 
                      type="text" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg outline-none focus:border-indigo-500 w-full font-mono text-sm"
                      autoFocus
                    />
                  ) : (
                    <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded text-slate-600">{user.password}</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {editingUser && (isTeacher ? editingUser.id === user.id : editingUser.rollNo === user.rollNo) ? (
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingUser(null)} className="text-xs font-bold text-slate-500 hover:text-slate-700 px-2 py-1">Cancel</button>
                      <button onClick={handleSavePassword} className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 flex items-center shadow-sm">
                        <Save className="w-3 h-3 mr-1" /> Save
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => { setEditingUser(user); setNewPassword(user.password); }} 
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors inline-flex items-center"
                    >
                      <Key className="w-3 h-3 mr-1" /> Edit Password
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500 font-medium">
            No {isTeacher ? "teachers" : "students"} found.
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="bg-red-100 p-3 rounded-2xl">
          <ShieldAlert className="w-8 h-8 text-red-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Super Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Emergency access portal for system administration</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50/50 gap-4">
          <div className="flex bg-slate-100 p-1.5 rounded-xl self-start md:self-auto">
            <button
              onClick={() => { setActiveTab("TEACHERS"); setEditingUser(null); }}
              className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center ${activeTab === "TEACHERS" ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
            >
              <GraduationCap className="h-4 w-4 mr-2" />
              Teachers ({teachers.length})
            </button>
            <button
              onClick={() => { setActiveTab("STUDENTS"); setEditingUser(null); }}
              className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center ${activeTab === "STUDENTS" ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
            >
              <Users className="h-4 w-4 mr-2" />
              Students ({students.length})
            </button>
          </div>

          <div className="relative group w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-600" />
            <input
              type="text"
              placeholder={`Search ${activeTab.toLowerCase()}...`}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm w-full sm:w-64 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
            />
          </div>
        </div>

        {activeTab === "TEACHERS" ? renderTable(teachers, true) : renderTable(students, false)}
      </div>

      {toastMessage && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5">
          <div className={`px-6 py-4 rounded-xl shadow-2xl flex items-center ${toastMessage.type === "error" ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
            <span className="font-bold">{toastMessage.message}</span>
            <button onClick={() => setToastMessage(null)} className="ml-4 opacity-70 hover:opacity-100 font-bold transition-opacity">✕</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
