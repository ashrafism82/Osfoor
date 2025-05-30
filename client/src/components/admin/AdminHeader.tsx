import { Bell, User, LogOut } from 'lucide-react';

export function AdminHeader() {
  return (
    <header className="bg-white shadow-sm">
      <div className="h-16 px-8 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">لوحة التحكم</h1>
        <div className="flex items-center space-x-4 space-x-reverse">
          <button className="text-gray-500 hover:text-[#EC4E20] transition-colors">
            <Bell className="h-5 w-5" />
          </button>
          <button className="text-gray-500 hover:text-[#EC4E20] transition-colors">
            <User className="h-5 w-5" />
          </button>
          <button className="text-gray-500 hover:text-[#EC4E20] transition-colors">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}