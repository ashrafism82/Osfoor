import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Edit, Trash2, Plus, Save, GripVertical, Eye, X, Play, Users } from "lucide-react";
import { useState } from "react";

interface YouTubeVideo {
  id: string;
  title: string;
  titleAr: string;
  channel: string;
  channelAr: string;
  thumbnail: string;
  views: string;
  duration: string;
  publishedAt: string;
  videoUrl: string;
  order: number;
  isActive: boolean;
}

interface YouTubeChannel {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  avatar: string;
  subscribers: string;
  videoCount: string;
  channelUrl: string;
  order: number;
  isActive: boolean;
}

export default function YouTubeManagementPage() {
  const [editingVideo, setEditingVideo] = useState<string | null>(null);
  const [editingChannel, setEditingChannel] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'videos' | 'channels'>('videos');

  // YouTube trending videos - reflecting exact website structure
  const [trendingVideos, setTrendingVideos] = useState<YouTubeVideo[]>([
    {
      id: "video_1",
      title: "Breaking: Major Political Development in the Middle East",
      titleAr: "عاجل: تطور سياسي مهم في الشرق الأوسط",
      channel: "Al Jazeera Arabic",
      channelAr: "الجزيرة",
      thumbnail: "/api/placeholder/320/180",
      views: "2.5M",
      duration: "15:30",
      publishedAt: "منذ ساعتين",
      videoUrl: "https://youtube.com/watch?v=example1",
      order: 1,
      isActive: true
    },
    {
      id: "video_2", 
      title: "Tech Innovation Summit 2024 Highlights",
      titleAr: "أبرز مؤتمر الابتكار التقني 2024",
      channel: "TechCrunch",
      channelAr: "تك كرانش",
      thumbnail: "/api/placeholder/320/180",
      views: "890K",
      duration: "22:45",
      publishedAt: "منذ 4 ساعات",
      videoUrl: "https://youtube.com/watch?v=example2",
      order: 2,
      isActive: true
    },
    {
      id: "video_3",
      title: "Sports Update: World Cup Preparations",
      titleAr: "تحديث رياضي: استعدادات كأس العالم",
      channel: "beIN Sports",
      channelAr: "بي إن سبورتس",
      thumbnail: "/api/placeholder/320/180",
      views: "1.2M",
      duration: "18:20",
      publishedAt: "منذ 6 ساعات",
      videoUrl: "https://youtube.com/watch?v=example3",
      order: 3,
      isActive: true
    },
    {
      id: "video_4",
      title: "Economic Analysis: Market Trends in Arab Region",
      titleAr: "تحليل اقتصادي: اتجاهات السوق في المنطقة العربية",
      channel: "Bloomberg Arabic",
      channelAr: "بلومبرغ العربية",
      thumbnail: "/api/placeholder/320/180",
      views: "675K",
      duration: "25:10",
      publishedAt: "منذ 8 ساعات",
      videoUrl: "https://youtube.com/watch?v=example4",
      order: 4,
      isActive: true
    },
    {
      id: "video_5",
      title: "Cultural Heritage: Ancient Arab Civilizations",
      titleAr: "التراث الثقافي: الحضارات العربية القديمة",
      channel: "National Geographic Arabic",
      channelAr: "ناشيونال جيوغرافيك العربية",
      thumbnail: "/api/placeholder/320/180",
      views: "1.8M",
      duration: "35:45",
      publishedAt: "منذ يوم",
      videoUrl: "https://youtube.com/watch?v=example5",
      order: 5,
      isActive: true
    },
    {
      id: "video_6",
      title: "Health & Wellness: Medical Breakthroughs",
      titleAr: "الصحة والعافية: اختراقات طبية",
      channel: "Medical Channel",
      channelAr: "القناة الطبية",
      thumbnail: "/api/placeholder/320/180",
      views: "540K",
      duration: "28:15",
      publishedAt: "منذ يومين",
      videoUrl: "https://youtube.com/watch?v=example6",
      order: 6,
      isActive: true
    },
    {
      id: "video_7",
      title: "Science Discovery: Space Exploration Updates",
      titleAr: "اكتشاف علمي: تحديثات استكشاف الفضاء",
      channel: "NASA Arabic",
      channelAr: "ناسا بالعربية",
      thumbnail: "/api/placeholder/320/180",
      views: "2.1M",
      duration: "42:30",
      publishedAt: "منذ 3 أيام",
      videoUrl: "https://youtube.com/watch?v=example7",
      order: 7,
      isActive: true
    },
    {
      id: "video_8",
      title: "Entertainment Tonight: Celebrity Interviews",
      titleAr: "ترفيه الليلة: مقابلات المشاهير",
      channel: "Entertainment Tonight Arabic",
      channelAr: "ترفيه الليلة العربية",
      thumbnail: "/api/placeholder/320/180",
      views: "1.5M",
      duration: "31:20",
      publishedAt: "منذ 4 أيام",
      videoUrl: "https://youtube.com/watch?v=example8",
      order: 8,
      isActive: true
    }
  ]);

  // Recommended YouTube channels
  const [recommendedChannels, setRecommendedChannels] = useState<YouTubeChannel[]>([
    {
      id: "channel_1",
      name: "Al Jazeera Arabic",
      nameAr: "الجزيرة",
      description: "Breaking news and analysis from the Arab world",
      avatar: "/api/placeholder/80/80",
      subscribers: "15.2M",
      videoCount: "45.8K",
      channelUrl: "https://youtube.com/@aljazeeraarabic",
      order: 1,
      isActive: true
    },
    {
      id: "channel_2",
      name: "Al Arabiya",
      nameAr: "العربية",
      description: "News and current affairs from the Middle East",
      avatar: "/api/placeholder/80/80",
      subscribers: "12.8M",
      videoCount: "38.2K",
      channelUrl: "https://youtube.com/@alarabiya",
      order: 2,
      isActive: true
    },
    {
      id: "channel_3",
      name: "BBC Arabic",
      nameAr: "BBC عربي",
      description: "International news in Arabic language",
      avatar: "/api/placeholder/80/80",
      subscribers: "8.5M",
      videoCount: "29.1K",
      channelUrl: "https://youtube.com/@bbcarabic",
      order: 3,
      isActive: true
    },
    {
      id: "channel_4",
      name: "beIN Sports",
      nameAr: "بي إن سبورتس",
      description: "Sports news and live coverage",
      avatar: "/api/placeholder/80/80",
      subscribers: "18.9M",
      videoCount: "67.4K",
      channelUrl: "https://youtube.com/@beinsports",
      order: 4,
      isActive: true
    },
    {
      id: "channel_5",
      name: "MBC",
      nameAr: "إم بي سي",
      description: "Entertainment and variety shows",
      avatar: "/api/placeholder/80/80",
      subscribers: "22.3M",
      videoCount: "89.7K",
      channelUrl: "https://youtube.com/@mbc",
      order: 5,
      isActive: true
    },
    {
      id: "channel_6",
      name: "National Geographic Arabic",
      nameAr: "ناشيونال جيوغرافيك العربية",
      description: "Documentary and nature content",
      avatar: "/api/placeholder/80/80",
      subscribers: "6.7M",
      videoCount: "12.3K",
      channelUrl: "https://youtube.com/@natgeoarabic",
      order: 6,
      isActive: true
    }
  ]);

  const currentVideos = [...trendingVideos].sort((a, b) => a.order - b.order);
  const currentChannels = [...recommendedChannels].sort((a, b) => a.order - b.order);

  const handleVideoEdit = (videoId: string, field: string, value: string) => {
    setTrendingVideos(prev =>
      prev.map(video =>
        video.id === videoId ? { ...video, [field]: value } : video
      )
    );
    setHasChanges(true);
  };

  const handleChannelEdit = (channelId: string, field: string, value: string) => {
    setRecommendedChannels(prev =>
      prev.map(channel =>
        channel.id === channelId ? { ...channel, [field]: value } : channel
      )
    );
    setHasChanges(true);
  };

  const handleAddVideo = () => {
    const newId = `video_${Date.now()}`;
    const newOrder = Math.max(...currentVideos.map(v => v.order)) + 1;
    
    const newVideo: YouTubeVideo = {
      id: newId,
      title: "New Video Title",
      titleAr: "عنوان الفيديو الجديد",
      channel: "Channel Name",
      channelAr: "اسم القناة",
      thumbnail: "/api/placeholder/320/180",
      views: "0",
      duration: "0:00",
      publishedAt: "الآن",
      videoUrl: "https://youtube.com/watch?v=new",
      order: newOrder,
      isActive: true
    };
    
    setTrendingVideos(prev => [...prev, newVideo]);
    setHasChanges(true);
    setEditingVideo(newId);
  };

  const handleAddChannel = () => {
    const newId = `channel_${Date.now()}`;
    const newOrder = Math.max(...currentChannels.map(c => c.order)) + 1;
    
    const newChannel: YouTubeChannel = {
      id: newId,
      name: "New Channel",
      nameAr: "قناة جديدة",
      description: "Channel description",
      avatar: "/api/placeholder/80/80",
      subscribers: "0",
      videoCount: "0",
      channelUrl: "https://youtube.com/@newchannel",
      order: newOrder,
      isActive: true
    };
    
    setRecommendedChannels(prev => [...prev, newChannel]);
    setHasChanges(true);
    setEditingChannel(newId);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (confirm('هل تريد حذف هذا الفيديو؟')) {
      setTrendingVideos(prev => prev.filter(video => video.id !== videoId));
      setHasChanges(true);
    }
  };

  const handleDeleteChannel = (channelId: string) => {
    if (confirm('هل تريد حذف هذه القناة؟')) {
      setRecommendedChannels(prev => prev.filter(channel => channel.id !== channelId));
      setHasChanges(true);
    }
  };

  const handleToggleVideo = (videoId: string) => {
    setTrendingVideos(prev =>
      prev.map(video =>
        video.id === videoId ? { ...video, isActive: !video.isActive } : video
      )
    );
    setHasChanges(true);
  };

  const handleToggleChannel = (channelId: string) => {
    setRecommendedChannels(prev =>
      prev.map(channel =>
        channel.id === channelId ? { ...channel, isActive: !channel.isActive } : channel
      )
    );
    setHasChanges(true);
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleVideoDrop = (e: React.DragEvent, targetVideoId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetVideoId) return;

    const videos = [...currentVideos];
    const draggedIndex = videos.findIndex(v => v.id === draggedItem);
    const targetIndex = videos.findIndex(v => v.id === targetVideoId);
    
    const [draggedVideo] = videos.splice(draggedIndex, 1);
    videos.splice(targetIndex, 0, draggedVideo);
    
    const updatedVideos = videos.map((video, index) => ({
      ...video,
      order: index + 1
    }));

    setTrendingVideos(updatedVideos);
    setHasChanges(true);
    setDraggedItem(null);
  };

  const handleChannelDrop = (e: React.DragEvent, targetChannelId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetChannelId) return;

    const channels = [...currentChannels];
    const draggedIndex = channels.findIndex(c => c.id === draggedItem);
    const targetIndex = channels.findIndex(c => c.id === targetChannelId);
    
    const [draggedChannel] = channels.splice(draggedIndex, 1);
    channels.splice(targetIndex, 0, draggedChannel);
    
    const updatedChannels = channels.map((channel, index) => ({
      ...channel,
      order: index + 1
    }));

    setRecommendedChannels(updatedChannels);
    setHasChanges(true);
    setDraggedItem(null);
  };

  const handleSaveChanges = () => {
    console.log('Saving YouTube changes:', { trendingVideos, recommendedChannels });
    setHasChanges(false);
    alert('تم حفظ التغييرات بنجاح');
  };

  const handlePreviewPage = () => {
    window.open('/youtube', '_blank');
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة اليوتيوب</h1>
            <p className="text-sm text-gray-600 mt-1">إدارة الفيديوهات الرائجة والقنوات الموصى بها</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button
              onClick={handlePreviewPage}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </button>
            {hasChanges && (
              <button
                onClick={handleSaveChanges}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Save className="h-4 w-4 ml-2" />
                حفظ التغييرات
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 space-x-reverse px-6">
              <button
                onClick={() => setActiveTab('videos')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'videos'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Play className="h-4 w-4 inline ml-2" />
                الفيديوهات الرائجة ({currentVideos.filter(v => v.isActive).length})
              </button>
              <button
                onClick={() => setActiveTab('channels')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'channels'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Users className="h-4 w-4 inline ml-2" />
                القنوات الموصى بها ({currentChannels.filter(c => c.isActive).length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'videos' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">الفيديوهات الرائجة</h2>
                  <button
                    onClick={handleAddVideo}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة فيديو
                  </button>
                </div>

                <div className="space-y-4">
                  {currentVideos.map((video) => (
                    <div
                      key={video.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, video.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleVideoDrop(e, video.id)}
                      className={`border rounded-lg p-4 transition-all ${
                        draggedItem === video.id ? 'opacity-50' : 'hover:shadow-md'
                      } ${!video.isActive ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
                    >
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <div className="cursor-move text-gray-400">
                          <GripVertical className="h-5 w-5" />
                        </div>

                        <img
                          src={video.thumbnail}
                          alt={video.titleAr}
                          className="w-40 h-24 object-cover rounded"
                        />

                        <div className="flex-1 space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs text-gray-500">العنوان بالعربية</label>
                              {editingVideo === video.id ? (
                                <input
                                  type="text"
                                  value={video.titleAr}
                                  onChange={(e) => handleVideoEdit(video.id, 'titleAr', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="font-medium text-sm">{video.titleAr}</div>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">العنوان بالإنجليزية</label>
                              {editingVideo === video.id ? (
                                <input
                                  type="text"
                                  value={video.title}
                                  onChange={(e) => handleVideoEdit(video.id, 'title', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="text-sm text-gray-600">{video.title}</div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs text-gray-500">
                            <div>القناة: {video.channelAr}</div>
                            <div>المشاهدات: {video.views}</div>
                            <div>المدة: {video.duration}</div>
                            <div>النشر: {video.publishedAt}</div>
                          </div>

                          {editingVideo === video.id && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <input
                                type="text"
                                value={video.channelAr}
                                onChange={(e) => handleVideoEdit(video.id, 'channelAr', e.target.value)}
                                placeholder="اسم القناة بالعربية"
                                className="px-2 py-1 border rounded text-sm"
                              />
                              <input
                                type="url"
                                value={video.videoUrl}
                                onChange={(e) => handleVideoEdit(video.id, 'videoUrl', e.target.value)}
                                placeholder="رابط الفيديو"
                                className="px-2 py-1 border rounded text-sm"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleToggleVideo(video.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              video.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {video.isActive ? 'نشط' : 'معطل'}
                          </button>
                          
                          <button
                            onClick={() => setEditingVideo(editingVideo === video.id ? null : video.id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteVideo(video.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'channels' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">القنوات الموصى بها</h2>
                  <button
                    onClick={handleAddChannel}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة قناة
                  </button>
                </div>

                <div className="space-y-4">
                  {currentChannels.map((channel) => (
                    <div
                      key={channel.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, channel.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleChannelDrop(e, channel.id)}
                      className={`border rounded-lg p-4 transition-all ${
                        draggedItem === channel.id ? 'opacity-50' : 'hover:shadow-md'
                      } ${!channel.isActive ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
                    >
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <div className="cursor-move text-gray-400">
                          <GripVertical className="h-5 w-5" />
                        </div>

                        <img
                          src={channel.avatar}
                          alt={channel.nameAr}
                          className="w-16 h-16 rounded-full object-cover"
                        />

                        <div className="flex-1 space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs text-gray-500">اسم القناة بالعربية</label>
                              {editingChannel === channel.id ? (
                                <input
                                  type="text"
                                  value={channel.nameAr}
                                  onChange={(e) => handleChannelEdit(channel.id, 'nameAr', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="font-medium text-sm">{channel.nameAr}</div>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">اسم القناة بالإنجليزية</label>
                              {editingChannel === channel.id ? (
                                <input
                                  type="text"
                                  value={channel.name}
                                  onChange={(e) => handleChannelEdit(channel.id, 'name', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="text-sm text-gray-600">{channel.name}</div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                            <div>المشتركون: {channel.subscribers}</div>
                            <div>عدد الفيديوهات: {channel.videoCount}</div>
                            <div className="text-xs text-gray-400">{channel.description}</div>
                          </div>

                          {editingChannel === channel.id && (
                            <div className="space-y-2">
                              <textarea
                                value={channel.description}
                                onChange={(e) => handleChannelEdit(channel.id, 'description', e.target.value)}
                                placeholder="وصف القناة"
                                className="w-full px-2 py-1 border rounded text-sm"
                                rows={2}
                              />
                              <input
                                type="url"
                                value={channel.channelUrl}
                                onChange={(e) => handleChannelEdit(channel.id, 'channelUrl', e.target.value)}
                                placeholder="رابط القناة"
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleToggleChannel(channel.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              channel.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {channel.isActive ? 'نشط' : 'معطل'}
                          </button>
                          
                          <button
                            onClick={() => setEditingChannel(editingChannel === channel.id ? null : channel.id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteChannel(channel.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">تعليمات الاستخدام</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• اسحب وأفلت الفيديوهات أو القنوات لإعادة ترتيبها</li>
            <li>• انقر على أيقونة التعديل لتغيير تفاصيل المحتوى</li>
            <li>• استخدم زر التفعيل/الإلغاء لإظهار أو إخفاء المحتوى</li>
            <li>• لا تنس حفظ التغييرات بعد الانتهاء</li>
          </ul>
        </div>
      </div>
    </AdminDashboard>
  );
}