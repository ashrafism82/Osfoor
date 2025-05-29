import React from 'react';
import { TrashIcon, BanIcon, MailIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
export const UsersManagement = () => {
  const users = [{
    id: 1,
    name: 'محمد أحمد',
    email: 'mohammed@example.com',
    status: 'active',
    joinDate: '2024-01-15',
    lastLogin: '2024-02-20'
  }
  // Add more users...
  ];
  return <div>
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">إدارة المستخدمين</h2>
        <div className="flex space-x-2 space-x-reverse">
          <input type="text" placeholder="بحث..." className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
          <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]">
            <option value="all">جميع المستخدمين</option>
            <option value="active">نشط</option>
            <option value="blocked">محظور</option>
          </select>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                المستخدم
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                البريد الإلكتروني
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                الحالة
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                تاريخ التسجيل
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                آخر دخول
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600">
                الإجراءات
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map(user => <tr key={user.id}>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <img src={`https://ui-avatars.com/api/?name=${user.name}&background=random`} alt={user.name} className="h-8 w-8 rounded-full" />
                    <span className="mr-3 text-sm font-medium text-gray-900">
                      {user.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {user.email}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user.status === 'active' ? 'نشط' : 'محظور'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {user.joinDate}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {user.lastLogin}
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2 space-x-reverse">
                    <button className="text-gray-400 hover:text-[#EC4E20]">
                      <MailIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-yellow-500">
                      <BanIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-red-500">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
};