import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Filter, Plus, Edit, Trash2, Eye, UserCheck, UserX, X } from "lucide-react";
import { useState } from "react";

export default function UsersManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersData, setUsersData] = useState([]);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "مستخدم",
    password: "",
    confirmPassword: ""
  });

  // Add User functionality
  const handleOpenAddUserModal = () => {
    setIsAddUserModalOpen(true);
  };

  const handleCloseAddUserModal = () => {
    setIsAddUserModalOpen(false);
    setNewUser({
      name: "",
      email: "",
      role: "مستخدم",
      password: "",
      confirmPassword: ""
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setNewUser(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmitNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.password.trim()) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (newUser.password !== newUser.confirmPassword) {
      alert('كلمة المرور وتأكيد كلمة المرور غير متطابقتين');
      return;
    }

    if (newUser.password.length < 6) {
      alert('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUser.email)) {
      alert('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    // Generate random avatar
    const avatars = [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1494790108755-2616b612b3e5?w=50&h=50&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face"
    ];

    const newUserData = {
      id: Date.now(), // Simple ID generation
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      role: newUser.role,
      status: "نشط",
      joinDate: new Date().toLocaleDateString('ar-SA'),
      lastLogin: "منذ دقائق",
      articles: 0,
      avatar: avatars[Math.floor(Math.random() * avatars.length)]
    };

    // Add user to the list (in a real app, this would be an API call)
    console.log('إضافة مستخدم جديد:', newUserData);
    
    // Close modal and reset form
    handleCloseAddUserModal();
    
    // Show success message
    alert('تم إضافة المستخدم بنجاح');
  };

  // Button handlers
  const handleEditUser = (userId: number) => {
    console.log('تعديل المستخدم:', userId);
    // Add edit user logic here
  };

  const handleDeleteUser = (userId: number) => {
    if (confirm('هل تريد حذف هذا المستخدم؟')) {
      console.log('حذف المستخدم:', userId);
      // Add delete user logic here
    }
  };

  const handleViewUser = (userId: number) => {
    console.log('عرض تفاصيل المستخدم:', userId);
    // Add view user logic here
  };

  const handleActivateUser = (userId: number) => {
    console.log('تفعيل المستخدم:', userId);
    // Add activate user logic here
  };

  const handleDeactivateUser = (userId: number) => {
    console.log('إلغاء تفعيل المستخدم:', userId);
    // Add deactivate user logic here
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user.id));
    }
  };

  const handleBulkActivate = () => {
    if (selectedUsers.length > 0) {
      console.log('تفعيل المستخدمين المحددين:', selectedUsers);
      // Add bulk activate logic here
    }
  };

  const handleBulkDeactivate = () => {
    if (selectedUsers.length > 0) {
      console.log('إلغاء تفعيل المستخدمين المحددين:', selectedUsers);
      // Add bulk deactivate logic here
    }
  };

  const handleBulkDelete = () => {
    if (selectedUsers.length > 0 && confirm('هل تريد حذف المستخدمين المحددين؟')) {
      console.log('حذف المستخدمين المحددين:', selectedUsers);
      // Add bulk delete logic here
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const users = [
    {
      id: 1,
      name: "أحمد محمد علي",
      email: "ahmed@example.com",
      role: "مستخدم",
      status: "نشط",
      joinDate: "15/01/2024",
      lastLogin: "منذ ساعتين",
      articles: 12,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 2,
      name: "سارة أحمد",
      email: "sara@example.com",
      role: "محرر",
      status: "نشط",
      joinDate: "08/12/2023",
      lastLogin: "منذ 10 دقائق",
      articles: 45,
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b3e5?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 3,
      name: "محمد علي",
      email: "mohammed@example.com",
      role: "مدير",
      status: "نشط",
      joinDate: "20/11/2023",
      lastLogin: "منذ يوم",
      articles: 78,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 4,
      name: "فاطمة سالم",
      email: "fatima@example.com",
      role: "مستخدم",
      status: "معلق",
      joinDate: "02/01/2024",
      lastLogin: "منذ أسبوع",
      articles: 3,
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 5,
      name: "خالد يوسف",
      email: "khalid@example.com",
      role: "محرر",
      status: "نشط",
      joinDate: "15/10/2023",
      lastLogin: "منذ 3 ساعات",
      articles: 56,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face"
    }
  ];

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || user.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">إدارة المستخدمين</h1>
          <button 
            onClick={handleOpenAddUserModal}
            className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
          >
            <Plus className="h-4 w-4 ml-2" />
            إضافة مستخدم جديد
          </button>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="البحث عن المستخدمين..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              <Filter className="text-gray-400 h-4 w-4" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                <option value="all">جميع الحالات</option>
                <option value="نشط">نشط</option>
                <option value="معلق">معلق</option>
                <option value="محظور">محظور</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المستخدم
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الدور
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاريخ الانضمام
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    آخر تسجيل دخول
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المقالات
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={user.avatar} 
                          alt={user.name}
                          className="h-10 w-10 rounded-full ml-3"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'مدير' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'محرر' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.status === 'نشط' ? 'bg-green-100 text-green-800' :
                        user.status === 'معلق' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.joinDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.lastLogin}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.articles}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button 
                          onClick={() => handleViewUser(user.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="عرض التفاصيل"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleEditUser(user.id)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="تعديل"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {user.status === 'نشط' ? (
                          <button 
                            onClick={() => handleDeactivateUser(user.id)}
                            className="text-red-600 hover:text-red-900"
                            title="إلغاء التفعيل"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleActivateUser(user.id)}
                            className="text-green-600 hover:text-green-900"
                            title="تفعيل"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              عرض 1 إلى {filteredUsers.length} من أصل {users.length} مستخدم
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                السابق
              </button>
              <button 
                onClick={() => handlePageChange(1)}
                className={`px-3 py-1 rounded text-sm ${currentPage === 1 ? 'bg-[#EC4E20] text-white' : 'border border-gray-300 hover:bg-gray-50'}`}
              >
                1
              </button>
              <button 
                onClick={() => handlePageChange(2)}
                className={`px-3 py-1 rounded text-sm ${currentPage === 2 ? 'bg-[#EC4E20] text-white' : 'border border-gray-300 hover:bg-gray-50'}`}
              >
                2
              </button>
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === 2}
                className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                التالي
              </button>
            </div>
          </div>
        </div>

        {/* Add User Modal */}
        {isAddUserModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">إضافة مستخدم جديد</h2>
                <button
                  onClick={handleCloseAddUserModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitNewUser}>
                <div className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الاسم الكامل <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="أدخل الاسم الكامل"
                      required
                    />
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      البريد الإلكتروني <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="example@domain.com"
                      required
                    />
                  </div>

                  {/* Role Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الدور
                    </label>
                    <select
                      value={newUser.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    >
                      <option value="مستخدم">مستخدم</option>
                      <option value="محرر">محرر</option>
                      <option value="مدير">مدير</option>
                    </select>
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      كلمة المرور <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="أدخل كلمة المرور (6 أحرف على الأقل)"
                      required
                      minLength={6}
                    />
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تأكيد كلمة المرور <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={newUser.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="أعد إدخال كلمة المرور"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-3 space-x-reverse mt-6">
                  <button
                    type="button"
                    onClick={handleCloseAddUserModal}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors"
                  >
                    إضافة المستخدم
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}