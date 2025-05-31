import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Globe, Plus, Edit, Trash2, Search } from "lucide-react";
import { useState } from "react";

interface Country {
  id: number;
  name: string;
  nameEn: string;
  code: string;
  flag: string;
  region: string;
  newsCount: number;
  isActive: boolean;
  createdAt: string;
}

export default function CountriesManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("الكل");
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    nameEn: '',
    code: '',
    region: '',
    newsCount: 0
  });
  const [addForm, setAddForm] = useState({
    name: '',
    nameEn: '',
    code: '',
    flag: '',
    region: '',
    newsCount: 0
  });

  // Button handlers
  const handleEditCountry = (countryId: number) => {
    const country = countries.find(c => c.id === countryId);
    if (country) {
      setEditingCountry(country);
      setEditForm({
        name: country.name,
        nameEn: country.nameEn,
        code: country.code,
        region: country.region,
        newsCount: country.newsCount
      });
      setShowEditModal(true);
    }
  };

  const handleSaveCountry = () => {
    if (!editForm.name || !editForm.nameEn || !editForm.code || !editForm.region) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    console.log('حفظ تعديلات الدولة:', editingCountry?.id, editForm);
    setShowEditModal(false);
    setEditingCountry(null);
    setEditForm({ name: '', nameEn: '', code: '', region: '', newsCount: 0 });
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setEditingCountry(null);
    setEditForm({ name: '', nameEn: '', code: '', region: '', newsCount: 0 });
  };

  const handleDeleteCountry = (countryId: number) => {
    if (confirm('هل تريد حذف هذه الدولة؟')) {
      console.log('حذف الدولة:', countryId);
    }
  };

  const handleViewCountry = (countryId: number) => {
    console.log('عرض تفاصيل الدولة:', countryId);
  };

  const handleAddNewCountry = () => {
    setShowAddModal(true);
  };

  const handleSaveNewCountry = () => {
    if (!addForm.name || !addForm.nameEn || !addForm.code || !addForm.region || !addForm.flag) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    console.log('إضافة دولة جديدة:', addForm);
    setShowAddModal(false);
    setAddForm({ name: '', nameEn: '', code: '', flag: '', region: '', newsCount: 0 });
  };

  const handleCancelAdd = () => {
    setShowAddModal(false);
    setAddForm({ name: '', nameEn: '', code: '', flag: '', region: '', newsCount: 0 });
  };

  const [countries] = useState<Country[]>([
    {
      id: 1,
      name: "السعودية",
      nameEn: "Saudi Arabia",
      code: "SA",
      flag: "🇸🇦",
      region: "الخليج العربي",
      newsCount: 1250,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 2,
      name: "الإمارات",
      nameEn: "United Arab Emirates",
      code: "AE",
      flag: "🇦🇪",
      region: "الخليج العربي",
      newsCount: 980,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 3,
      name: "مصر",
      nameEn: "Egypt",
      code: "EG",
      flag: "🇪🇬",
      region: "شمال أفريقيا",
      newsCount: 1500,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 4,
      name: "الأردن",
      nameEn: "Jordan",
      code: "JO",
      flag: "🇯🇴",
      region: "بلاد الشام",
      newsCount: 650,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 5,
      name: "لبنان",
      nameEn: "Lebanon",
      code: "LB",
      flag: "🇱🇧",
      region: "بلاد الشام",
      newsCount: 720,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 6,
      name: "المغرب",
      nameEn: "Morocco",
      code: "MA",
      flag: "🇲🇦",
      region: "شمال أفريقيا",
      newsCount: 890,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 7,
      name: "تونس",
      nameEn: "Tunisia",
      code: "TN",
      flag: "🇹🇳",
      region: "شمال أفريقيا",
      newsCount: 430,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 8,
      name: "الكويت",
      nameEn: "Kuwait",
      code: "KW",
      flag: "🇰🇼",
      region: "الخليج العربي",
      newsCount: 520,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 9,
      name: "قطر",
      nameEn: "Qatar",
      code: "QA",
      flag: "🇶🇦",
      region: "الخليج العربي",
      newsCount: 480,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 10,
      name: "البحرين",
      nameEn: "Bahrain",
      code: "BH",
      flag: "🇧🇭",
      region: "الخليج العربي",
      newsCount: 320,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 11,
      name: "عُمان",
      nameEn: "Oman",
      code: "OM",
      flag: "🇴🇲",
      region: "الخليج العربي",
      newsCount: 380,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 12,
      name: "العراق",
      nameEn: "Iraq",
      code: "IQ",
      flag: "🇮🇶",
      region: "الشرق الأوسط",
      newsCount: 850,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 13,
      name: "سوريا",
      nameEn: "Syria",
      code: "SY",
      flag: "🇸🇾",
      region: "بلاد الشام",
      newsCount: 620,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 14,
      name: "اليمن",
      nameEn: "Yemen",
      code: "YE",
      flag: "🇾🇪",
      region: "الشرق الأوسط",
      newsCount: 450,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 15,
      name: "فلسطين",
      nameEn: "Palestine",
      code: "PS",
      flag: "🇵🇸",
      region: "بلاد الشام",
      newsCount: 780,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 16,
      name: "ليبيا",
      nameEn: "Libya",
      code: "LY",
      flag: "🇱🇾",
      region: "شمال أفريقيا",
      newsCount: 340,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 17,
      name: "الجزائر",
      nameEn: "Algeria",
      code: "DZ",
      flag: "🇩🇿",
      region: "شمال أفريقيا",
      newsCount: 670,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 18,
      name: "السودان",
      nameEn: "Sudan",
      code: "SD",
      flag: "🇸🇩",
      region: "شرق أفريقيا",
      newsCount: 290,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 19,
      name: "الصومال",
      nameEn: "Somalia",
      code: "SO",
      flag: "🇸🇴",
      region: "شرق أفريقيا",
      newsCount: 180,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 20,
      name: "جيبوتي",
      nameEn: "Djibouti",
      code: "DJ",
      flag: "🇩🇯",
      region: "شرق أفريقيا",
      newsCount: 120,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 21,
      name: "جزر القمر",
      nameEn: "Comoros",
      code: "KM",
      flag: "🇰🇲",
      region: "شرق أفريقيا",
      newsCount: 95,
      isActive: true,
      createdAt: "15/01/2025"
    },
    {
      id: 22,
      name: "موريتانيا",
      nameEn: "Mauritania",
      code: "MR",
      flag: "🇲🇷",
      region: "غرب أفريقيا",
      newsCount: 150,
      isActive: true,
      createdAt: "15/01/2025"
    }
  ]);

  const regions = ["الكل", "الخليج العربي", "بلاد الشام", "شمال أفريقيا", "الشرق الأوسط", "شرق أفريقيا", "غرب أفريقيا"];

  const filteredCountries = countries.filter(country => {
    const matchesSearch = country.name.includes(searchTerm) || 
                         country.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === "الكل" || country.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Globe className="h-8 w-8 text-[#EC4E20] ml-3" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">إدارة الدول</h1>
              <p className="text-gray-600">إدارة قائمة الدول العربية والأخبار المتعلقة بها</p>
            </div>
          </div>
          <button 
            onClick={handleAddNewCountry}
            className="bg-[#EC4E20] text-white px-6 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
          >
            <Plus className="h-4 w-4 ml-2" />
            إضافة دولة جديدة
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Globe className="h-8 w-8 text-blue-600" />
              <div className="mr-4">
                <p className="text-2xl font-bold text-gray-900">{countries.length}</p>
                <p className="text-gray-600">إجمالي الدول</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Globe className="h-8 w-8 text-green-600" />
              <div className="mr-4">
                <p className="text-2xl font-bold text-gray-900">{countries.filter(c => c.isActive).length}</p>
                <p className="text-gray-600">الدول النشطة</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Globe className="h-8 w-8 text-yellow-600" />
              <div className="mr-4">
                <p className="text-2xl font-bold text-gray-900">{regions.length - 1}</p>
                <p className="text-gray-600">المناطق</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Globe className="h-8 w-8 text-purple-600" />
              <div className="mr-4">
                <p className="text-2xl font-bold text-gray-900">{countries.reduce((sum, c) => sum + c.newsCount, 0).toLocaleString()}</p>
                <p className="text-gray-600">إجمالي الأخبار</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="البحث في الدول..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Countries Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الدولة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الرمز
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المنطقة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عدد الأخبار
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاريخ الإضافة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCountries.map((country) => (
                  <tr key={country.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-2xl ml-3">{country.flag}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{country.name}</div>
                          <div className="text-sm text-gray-500">{country.nameEn}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {country.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {country.region}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {country.newsCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        country.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {country.isActive ? 'نشط' : 'معطل'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {country.createdAt}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEditCountry(country.id)}
                          className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                          title="تعديل الدولة"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteCountry(country.id)}
                          className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                          title="حذف الدولة"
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

        {/* Edit Country Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                تعديل بيانات الدولة
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالعربية *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="مصر"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالإنجليزية *</label>
                  <input
                    type="text"
                    value={editForm.nameEn}
                    onChange={(e) => setEditForm(prev => ({ ...prev, nameEn: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Egypt"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">رمز الدولة *</label>
                  <input
                    type="text"
                    value={editForm.code}
                    onChange={(e) => setEditForm(prev => ({ ...prev, code: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="EG"
                    maxLength={2}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">المنطقة *</label>
                  <select
                    value={editForm.region}
                    onChange={(e) => setEditForm(prev => ({ ...prev, region: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">اختر المنطقة</option>
                    <option value="الخليج العربي">الخليج العربي</option>
                    <option value="بلاد الشام">بلاد الشام</option>
                    <option value="شمال أفريقيا">شمال أفريقيا</option>
                    <option value="الشرق الأوسط">الشرق الأوسط</option>
                    <option value="شرق أفريقيا">شرق أفريقيا</option>
                    <option value="غرب أفريقيا">غرب أفريقيا</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">عدد الأخبار</label>
                  <input
                    type="number"
                    value={editForm.newsCount}
                    onChange={(e) => setEditForm(prev => ({ ...prev, newsCount: parseInt(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleSaveCountry}
                  className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors"
                >
                  حفظ التعديلات
                </button>
                <button 
                  onClick={handleCancelEdit}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add New Country Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                إضافة دولة جديدة
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالعربية *</label>
                  <input
                    type="text"
                    value={addForm.name}
                    onChange={(e) => setAddForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="مصر"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">الاسم بالإنجليزية *</label>
                  <input
                    type="text"
                    value={addForm.nameEn}
                    onChange={(e) => setAddForm(prev => ({ ...prev, nameEn: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Egypt"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">رمز الدولة *</label>
                  <input
                    type="text"
                    value={addForm.code}
                    onChange={(e) => setAddForm(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="EG"
                    maxLength={2}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">العلم (إيموجي) *</label>
                  <input
                    type="text"
                    value={addForm.flag}
                    onChange={(e) => setAddForm(prev => ({ ...prev, flag: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="🇪🇬"
                    maxLength={4}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">المنطقة *</label>
                  <select
                    value={addForm.region}
                    onChange={(e) => setAddForm(prev => ({ ...prev, region: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">اختر المنطقة</option>
                    <option value="الخليج العربي">الخليج العربي</option>
                    <option value="بلاد الشام">بلاد الشام</option>
                    <option value="شمال أفريقيا">شمال أفريقيا</option>
                    <option value="الشرق الأوسط">الشرق الأوسط</option>
                    <option value="شرق أفريقيا">شرق أفريقيا</option>
                    <option value="غرب أفريقيا">غرب أفريقيا</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">عدد الأخبار (اختياري)</label>
                  <input
                    type="number"
                    value={addForm.newsCount}
                    onChange={(e) => setAddForm(prev => ({ ...prev, newsCount: parseInt(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleSaveNewCountry}
                  className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors"
                >
                  إضافة الدولة
                </button>
                <button 
                  onClick={handleCancelAdd}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}