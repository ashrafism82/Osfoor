import { useState, useEffect } from "react";
import { 
  Mail, 
  Calendar, 
  User, 
  MessageSquare, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  Clock,
  Search,
  Filter,
  Trash2,
  X
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  isResolved: boolean;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function ContactMessagesPage() {
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMessages, setSelectedMessages] = useState<number[]>([]);
  const [isSelectAllChecked, setIsSelectAllChecked] = useState(false);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery<ContactMessage[]>({
    queryKey: ['/api/contact-messages'],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes }: { id: number; status: string; adminNotes?: string }) => {
      const response = await fetch(`/api/contact-messages/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, adminNotes }),
      });
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-messages'] });
      setSelectedMessage(null);
    }
  });

  const markResolvedMutation = useMutation({
    mutationFn: async ({ id, isResolved }: { id: number; isResolved: boolean }) => {
      const response = await fetch(`/api/contact-messages/${id}/resolved`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isResolved }),
      });
      if (!response.ok) {
        throw new Error('Failed to update resolved status');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-messages'] });
    }
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/contact-messages/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete message');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-messages'] });
      setSelectedMessage(null);
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await fetch('/api/contact-messages/bulk', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) {
        throw new Error('Failed to bulk delete messages');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-messages'] });
      setSelectedMessages([]);
      setIsSelectAllChecked(false);
    }
  });

  // Checkbox selection handlers
  const handleSelectMessage = (messageId: number) => {
    setSelectedMessages(prev => 
      prev.includes(messageId) 
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId]
    );
  };

  const handleSelectAll = () => {
    if (isSelectAllChecked) {
      setSelectedMessages([]);
      setIsSelectAllChecked(false);
    } else {
      setSelectedMessages(filteredMessages.map((msg: ContactMessage) => msg.id));
      setIsSelectAllChecked(true);
    }
  };

  const handleBulkDelete = () => {
    if (selectedMessages.length > 0 && window.confirm(`هل أنت متأكد من حذف ${selectedMessages.length} رسالة؟`)) {
      bulkDeleteMutation.mutate(selectedMessages);
    }
  };

  const handleDeleteMessage = (id: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الرسالة؟')) {
      deleteMessageMutation.mutate(id);
    }
  };

  const filteredMessages = (messages as ContactMessage[]).filter((message: ContactMessage) => {
    const matchesStatus = filterStatus === "all" || message.status === filterStatus;
    const matchesSearch = !searchQuery || 
      message.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      message.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      message.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unread': return 'bg-red-100 text-red-800';
      case 'read': return 'bg-yellow-100 text-yellow-800';
      case 'replied': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusUpdate = (id: number, status: string, adminNotes?: string) => {
    updateStatusMutation.mutate({ id, status, adminNotes });
  };

  const handleMarkResolved = (id: number, isResolved: boolean) => {
    markResolvedMutation.mutate({ id, isResolved });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-AE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#EC4E20]"></div>
      </div>
    );
  }

  return (
    <AdminDashboard>
      <div className="p-6" dir="rtl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">رسائل التواصل</h1>
          <p className="text-gray-600">إدارة وعرض جميع رسائل التواصل المرسلة من المستخدمين</p>
        </div>

          {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="البحث في الرسائل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {selectedMessages.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={bulkDeleteMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                حذف المحدد ({selectedMessages.length})
              </button>
            )}
            
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20]"
              >
                <option value="all">جميع الحالات</option>
                <option value="unread">غير مقروءة</option>
                <option value="read">مقروءة</option>
                <option value="replied">تم الرد</option>
              </select>
            </div>
          </div>
        </div>
        </div>

        {/* Messages List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={isSelectAllChecked}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-[#EC4E20] border-gray-300 rounded focus:ring-[#EC4E20]"
                  />
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المرسل
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الموضوع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الفئة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  التاريخ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMessages.map((message: ContactMessage) => (
                <tr key={message.id} className={`hover:bg-gray-50 ${selectedMessages.includes(message.id) ? 'bg-blue-50' : ''}`}>
                  <td className="px-6 py-4 text-center">
                    <input
                      type="checkbox"
                      checked={selectedMessages.includes(message.id)}
                      onChange={() => handleSelectMessage(message.id)}
                      className="w-4 h-4 text-[#EC4E20] border-gray-300 rounded focus:ring-[#EC4E20]"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900">{message.name}</div>
                        <div className="text-sm text-gray-500">{message.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">{message.subject}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                      {message.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(message.status)}`}>
                      {message.status === 'unread' && 'غير مقروءة'}
                      {message.status === 'read' && 'مقروءة'}
                      {message.status === 'replied' && 'تم الرد'}
                    </span>
                    {message.isResolved && (
                      <CheckCircle className="inline h-4 w-4 text-green-500 mr-2" />
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 ml-2" />
                      {formatDate(message.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedMessage(message)}
                        className="text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                        title="عرض التفاصيل"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {!message.isResolved && (
                        <button
                          onClick={() => handleMarkResolved(message.id, true)}
                          className="text-green-600 hover:text-green-700 transition-colors"
                          title="وضع علامة كمحلولة"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteMessage(message.id)}
                        disabled={deleteMessageMutation.isPending}
                        className="text-red-600 hover:text-red-700 transition-colors disabled:opacity-50"
                        title="حذف الرسالة"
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

        {filteredMessages.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد رسائل</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchQuery || filterStatus !== "all" 
                ? "لا توجد رسائل تطابق معايير البحث" 
                : "لم يتم استلام أي رسائل بعد"}
            </p>
          </div>
        )}

          {/* Message Detail Modal */}
        {selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">تفاصيل الرسالة</h2>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <EyeOff className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                    <p className="text-sm text-gray-900">{selectedMessage.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                    <p className="text-sm text-gray-900">{selectedMessage.email}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الموضوع</label>
                  <p className="text-sm text-gray-900">{selectedMessage.subject}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                    {selectedMessage.category}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الرسالة</label>
                  <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-900 whitespace-pre-wrap">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإرسال</label>
                    <p className="text-sm text-gray-600">{formatDate(selectedMessage.createdAt)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الحالة الحالية</label>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedMessage.status)}`}>
                      {selectedMessage.status === 'unread' && 'غير مقروءة'}
                      {selectedMessage.status === 'read' && 'مقروءة'}
                      {selectedMessage.status === 'replied' && 'تم الرد'}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  {selectedMessage.status === 'unread' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedMessage.id, 'read')}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                      disabled={updateStatusMutation.isPending}
                    >
                      تحديد كمقروءة
                    </button>
                  )}
                  
                  {selectedMessage.status !== 'replied' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedMessage.id, 'replied')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      disabled={updateStatusMutation.isPending}
                    >
                      تحديد كمجاب عليها
                    </button>
                  )}
                  
                  {!selectedMessage.isResolved && (
                    <button
                      onClick={() => handleMarkResolved(selectedMessage.id, true)}
                      className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors"
                      disabled={markResolvedMutation.isPending}
                    >
                      وضع علامة كمحلولة
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </AdminDashboard>
  );
}