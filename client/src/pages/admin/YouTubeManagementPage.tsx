import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Filter, Plus, Edit, Trash2, ExternalLink, Calendar, Tag, Play, X } from "lucide-react";
import { useState } from "react";

export default function YouTubeManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedVideos, setSelectedVideos] = useState<number[]>([]);
  const [isAddChannelModalOpen, setIsAddChannelModalOpen] = useState(false);
  const [newChannel, setNewChannel] = useState({
    channelName: "",
    channelUrl: "",
    category: "تكنولوجيا",
    description: ""
  });

  // Add Channel functionality
  const handleOpenAddChannelModal = () => {
    setIsAddChannelModalOpen(true);
  };

  const handleCloseAddChannelModal = () => {
    setIsAddChannelModalOpen(false);
    setNewChannel({
      channelName: "",
      channelUrl: "",
      category: "تكنولوجيا",
      description: ""
    });
  };

  const handleChannelInputChange = (field: string, value: string) => {
    setNewChannel(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmitNewChannel = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newChannel.channelName.trim() || !newChannel.channelUrl.trim()) {
      alert('يرجى ملء اسم القناة والرابط');
      return;
    }

    // YouTube URL validation
    const youtubeUrlRegex = /^https?:\/\/(www\.)?(youtube\.com\/@|youtube\.com\/channel\/|youtube\.com\/c\/|youtube\.com\/user\/)/;
    if (!youtubeUrlRegex.test(newChannel.channelUrl)) {
      alert('يرجى إدخال رابط قناة يوتيوب صحيح');
      return;
    }

    const newChannelData = {
      id: Date.now(),
      name: newChannel.channelName.trim(),
      url: newChannel.channelUrl.trim(),
      category: newChannel.category,
      description: newChannel.description.trim(),
      status: "تم التجميع",
      addedDate: new Date().toLocaleDateString('ar-SA'),
      videosCount: 0,
      subscribers: "غير محدد"
    };

    // Add channel to the list (in a real app, this would be an API call to YouTube API)
    console.log('إضافة قناة جديدة:', newChannelData);
    
    // Close modal and reset form
    handleCloseAddChannelModal();
    
    // Show success message
    alert('تم إضافة القناة بنجاح');
  };

  // Button handlers
  const handleEditVideo = (videoId: number) => {
    console.log('تعديل إعدادات الفيديو:', videoId);
  };

  const handleDeleteVideo = (videoId: number) => {
    if (confirm('هل تريد إزالة هذا الفيديو من التجميع؟')) {
      console.log('إزالة الفيديو:', videoId);
    }
  };

  const handleViewVideo = (videoId: number) => {
    console.log('عرض الفيديو:', videoId);
  };

  const handleSelectAll = () => {
    if (selectedVideos.length === aggregatedVideos.length) {
      setSelectedVideos([]);
    } else {
      setSelectedVideos(aggregatedVideos.map(video => video.id));
    }
  };

  const aggregatedVideos = [
    {
      id: 1,
      title: "أحدث التطورات في التكنولوجيا المالية بالمنطقة العربية",
      category: "تكنولوجيا",
      channel: "قناة الجزيرة",
      channelUrl: "https://youtube.com/@aljazeerachannel",
      status: "تم التجميع",
      publishDate: "20/01/2024",
      views: "125K",
      duration: "15:30",
      originalLink: "https://youtube.com/watch?v=example1",
      thumbnail: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=200&h=120&fit=crop"
    },
    {
      id: 2,
      title: "ملخص مباراة كأس العرب - الأهداف والأحداث المثيرة",
      category: "رياضة",
      channel: "بي إن سبورتس",
      channelUrl: "https://youtube.com/@beinsports",
      status: "تم التجميع",
      publishDate: "19/01/2024",
      views: "87K",
      duration: "12:45",
      originalLink: "https://youtube.com/watch?v=example2",
      thumbnail: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=120&fit=crop"
    },
    {
      id: 3,
      title: "اكتشافات طبية جديدة في علاج الأمراض المزمنة",
      category: "صحة",
      channel: "العربية",
      channelUrl: "https://youtube.com/@alarabiya",
      status: "قيد المعالجة",
      publishDate: "18/01/2024",
      views: "152K",
      duration: "20:15",
      originalLink: "https://youtube.com/watch?v=example3",
      thumbnail: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=200&h=120&fit=crop"
    },
    {
      id: 4,
      title: "تحليل أسواق الأسهم العربية والتوقعات المستقبلية",
      category: "أعمال",
      channel: "CNBC العربية",
      channelUrl: "https://youtube.com/@cnbcarabiya",
      status: "تم التجميع",
      publishDate: "17/01/2024",
      views: "98K",
      duration: "18:22",
      originalLink: "https://youtube.com/watch?v=example4",
      thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=200&h=120&fit=crop"
    },
    {
      id: 5,
      title: "جولة في معرض الفنون المعاصرة بدبي",
      category: "ثقافة",
      channel: "دبي ون",
      channelUrl: "https://youtube.com/@dubaione",
      status: "تم التجميع",
      publishDate: "16/01/2024",
      views: "64K",
      duration: "25:10",
      originalLink: "https://youtube.com/watch?v=example5",
      thumbnail: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=120&fit=crop"
    }
  ];

  const categories = ["all", "تكنولوجيا", "رياضة", "صحة", "أعمال", "ثقافة"];
  const statuses = ["all", "تم التجميع", "قيد المعالجة", "خطأ في التجميع"];

  const filteredVideos = aggregatedVideos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.channel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || video.category === filterCategory;
    const matchesStatus = filterStatus === "all" || video.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة محتوى اليوتيوب</h1>
            <p className="text-sm text-gray-600 mt-1">الفيديوهات والقنوات المتداولة من اليوتيوب مع روابط للمحتوى الأصلي</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button 
              onClick={handleOpenAddChannelModal}
              className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة قناة جديدة
            </button>
            <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
              تحديث المحتوى
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="البحث في الفيديوهات والقنوات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              <Filter className="text-gray-400 h-4 w-4" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === "all" ? "جميع الفئات" : category}
                  </option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status === "all" ? "جميع الحالات" : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Videos Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div key={video.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={video.thumbnail} 
                  alt={video.title}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-xs flex items-center">
                  <Play className="h-3 w-3 ml-1" />
                  {video.duration}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    video.status === 'تم التجميع' ? 'bg-green-100 text-green-800' :
                    video.status === 'قيد المعالجة' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {video.status}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Tag className="h-3 w-3 ml-1" />
                    {video.category}
                  </span>
                </div>
                
                <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2">
                  {video.title}
                </h3>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <a 
                    href={video.channelUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-red-600 hover:text-red-800"
                  >
                    القناة: {video.channel}
                  </a>
                  <span className="flex items-center">
                    <Calendar className="h-3 w-3 ml-1" />
                    {video.publishDate}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{video.views} مشاهدة</span>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <a 
                      href={video.originalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-600 hover:text-red-800"
                      title="مشاهدة على اليوتيوب"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button 
                      onClick={() => handleEditVideo(video.id)}
                      className="text-yellow-600 hover:text-yellow-800"
                      title="تعديل إعدادات التجميع"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteVideo(video.id)}
                      className="text-red-600 hover:text-red-800"
                      title="إزالة من التجميع"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bulk Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 space-x-reverse">
              <input 
                type="checkbox" 
                className="rounded"
                checked={selectedVideos.length === aggregatedVideos.length}
                onChange={handleSelectAll}
              />
              <span className="text-sm text-gray-600">تحديد الكل</span>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <button 
                disabled={selectedVideos.length === 0}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
              >
                عرض المحدد
              </button>
              <button 
                disabled={selectedVideos.length === 0}
                className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 disabled:opacity-50"
              >
                إعادة تجميع المحدد
              </button>
              <button 
                disabled={selectedVideos.length === 0}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
              >
                إزالة المحدد
              </button>
            </div>
          </div>
        </div>

        {/* Add Channel Modal */}
        {isAddChannelModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">إضافة قناة يوتيوب جديدة</h2>
                <button
                  onClick={handleCloseAddChannelModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitNewChannel}>
                <div className="space-y-4">
                  {/* Channel Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم القناة <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newChannel.channelName}
                      onChange={(e) => handleChannelInputChange('channelName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="مثال: قناة الجزيرة"
                      required
                    />
                  </div>

                  {/* Channel URL Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رابط القناة <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="url"
                      value={newChannel.channelUrl}
                      onChange={(e) => handleChannelInputChange('channelUrl', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="https://youtube.com/@channelname"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      مثال: https://youtube.com/@aljazeerachannel
                    </p>
                  </div>

                  {/* Category Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الفئة
                    </label>
                    <select
                      value={newChannel.category}
                      onChange={(e) => handleChannelInputChange('category', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    >
                      <option value="تكنولوجيا">تكنولوجيا</option>
                      <option value="رياضة">رياضة</option>
                      <option value="صحة">صحة</option>
                      <option value="أعمال">أعمال</option>
                      <option value="ثقافة">ثقافة</option>
                      <option value="أخبار">أخبار</option>
                      <option value="ترفيه">ترفيه</option>
                    </select>
                  </div>

                  {/* Description Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      وصف القناة (اختياري)
                    </label>
                    <textarea
                      value={newChannel.description}
                      onChange={(e) => handleChannelInputChange('description', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="وصف مختصر عن محتوى القناة"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-3 space-x-reverse mt-6">
                  <button
                    type="button"
                    onClick={handleCloseAddChannelModal}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors"
                  >
                    إضافة القناة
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