import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function Dashboard() {
  console.log("Dashboard component rendering...");

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
            <p className="text-slate-600">Your learning dashboard is now working!</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Welcome!</h2>
            <p className="text-slate-600">The dashboard is successfully loading. All components are working properly.</p>
          </div>
        </main>
      </div>
    </div>
  );
}