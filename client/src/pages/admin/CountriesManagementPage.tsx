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
    }
  ]);

  const regions = ["الكل", "الخليج العربي", "بلاد الشام", "شمال أفريقيا"];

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
          <button className="bg-[#EC4E20] text-white px-6 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center">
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
                        <button className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded">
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
      </div>
    </AdminDashboard>
  );
}