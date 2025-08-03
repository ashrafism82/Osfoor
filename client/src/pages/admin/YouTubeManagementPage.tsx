import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Edit, Trash2, Plus, Save, Eye, X, Play, Users, ExternalLink, Calendar, ThumbsUp, Search, Filter, Ban } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";

interface YouTubeVideo {
  videoId: string;
  title: string;
  titleAr?: string;
  description: string;
  thumbnail: string;
  channelId: string;
  channelName: string;
  publishedAt: string;
  views: string;
  likes?: string;
  duration: string;
  videoUrl: string;
  embedUrl: string;
  language: string;
  status: 'active' | 'featured' | 'hidden' | 'blacklisted';
  priority: number;
  isActive: boolean;
}

interface YouTubeChannel {
  channelId: string;
  name: string;
  nameAr?: string;
  description: string;
  avatar: string;
  subscribers: string;
  videoCount: string;
  channelUrl: string;
  status: 'active' | 'featured' | 'hidden' | 'blacklisted';
  priority: number;
  isActive: boolean;
}

export default function YouTubeManagementPage() {

  const [editingChannel, setEditingChannel] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'videos' | 'channels' | 'rss-import' | 'settings'>('videos');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  // Videos are now fetched directly from channels - no manual video management needed
  const [showAddChannelModal, setShowAddChannelModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [showImportRSSModal, setShowImportRSSModal] = useState(false);
  const [selectedItemForAction, setSelectedItemForAction] = useState<{
    id: string;
    type: 'video' | 'channel';
    name: string;
    action: 'blacklist' | 'remove';
  } | null>(null);

  const queryClient = useQueryClient();

  // Fetch trending videos from RSS feeds (no API costs)
  const { data: trendingVideos = [], isLoading: videosLoading, refetch: refetchVideos } = useQuery({
    queryKey: ['/api/youtube/trending-videos'],
    queryFn: async () => {
      const response = await fetch('/api/youtube/trending-videos?limit=50');
      if (!response.ok) throw new Error('Failed to fetch trending videos');
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });

  // Fetch trending channels from RSS feeds (no API costs)
  const { data: trendingChannels = [], isLoading: channelsLoading, refetch: refetchChannels } = useQuery({
    queryKey: ['/api/youtube/trending-channels'],
    queryFn: async () => {
      const response = await fetch('/api/youtube/trending-channels?limit=30');
      if (!response.ok) throw new Error('Failed to fetch trending channels');
      return response.json();
    },
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });

  // Videos are now fetched directly from channels - no manual video management

  // Add channel mutation
  const addChannelMutation = useMutation({
    mutationFn: async (channelData: any) => {
      const response = await fetch('/api/youtube/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(channelData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          throw new Error('Channel already exists in the system');
        }
        throw new Error(errorData.message || 'Failed to add channel');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-channels'] });
      setShowAddChannelModal(false);
    },
  });

  // Blacklist video mutation
  const blacklistVideoMutation = useMutation({
    mutationFn: async ({ videoId, reason }: { videoId: string; reason: string }) => {
      const response = await fetch(`/api/youtube/videos/${videoId}/blacklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, adminUser: 'admin' }),
      });
      if (!response.ok) throw new Error('Failed to blacklist video');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-videos'] });
    },
  });

  // Blacklist channel mutation
  const blacklistChannelMutation = useMutation({
    mutationFn: async ({ channelId, reason }: { channelId: string; reason: string }) => {
      const response = await fetch(`/api/youtube/channels/${channelId}/blacklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, adminUser: 'admin' }),
      });
      if (!response.ok) throw new Error('Failed to blacklist channel');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-channels'] });
    },
  });

  // Remove video mutation
  const removeVideoMutation = useMutation({
    mutationFn: async ({ videoId, reason }: { videoId: string; reason: string }) => {
      const response = await fetch(`/api/youtube/videos/${videoId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, adminUser: 'admin' }),
      });
      if (!response.ok) throw new Error('Failed to remove video');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-videos'] });
    },
  });

  // Remove channel mutation
  const removeChannelMutation = useMutation({
    mutationFn: async ({ channelId, reason }: { channelId: string; reason: string }) => {
      console.log(`🗑️ Attempting to remove channel: ${channelId}`);
      const response = await fetch(`/api/youtube/channels/${channelId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, adminUser: 'admin' }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        console.error('Failed to remove channel:', result);
        throw new Error(result.message || 'Failed to remove channel');
      }
      
      console.log('✅ Channel removal response:', result);
      return result;
    },
    onSuccess: (result) => {
      if (result.alreadyRemoved) {
        console.log('⚠️ Channel was already removed');
      } else {
        console.log('✅ Channel removed successfully');
      }
      
      // Force immediate cache invalidation and data refresh
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-channels'] });
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-videos'] });
      
      // Wait a moment and then refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/youtube/trending-channels'] });
        queryClient.refetchQueries({ queryKey: ['/api/youtube/trending-videos'] });
      }, 100);
    },
    onError: (error) => {
      console.error('❌ Error removing channel:', error);
    }
  });

  const formatViews = (views: string) => {
    const num = parseInt(views);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return views;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'منذ يوم واحد';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
    return `منذ ${Math.floor(diffDays / 30)} أشهر`;
  };

  const filteredVideos = trendingVideos.filter((video: YouTubeVideo) => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.titleAr?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.channelName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredChannels = trendingChannels.filter((channel: YouTubeChannel) => {
    const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         channel.nameAr?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || channel.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Video management removed - videos are now fetched directly from channels

  const handleAddChannel = async (formData: FormData) => {
    const channelData = {
      channelUrl: formData.get('channelUrl'),
      status: formData.get('status') || 'featured',
      priority: parseInt(formData.get('priority') as string) || 0,
      adminUser: 'admin'
    };
    
    await addChannelMutation.mutateAsync(channelData);
  };

  const handleBlacklistVideo = (videoId: string, videoTitle: string) => {
    setSelectedItemForAction({
      id: videoId,
      type: 'video',
      name: videoTitle,
      action: 'blacklist'
    });
    setShowActionModal(true);
  };

  const handleBlacklistChannel = (channelId: string, channelName: string) => {
    setSelectedItemForAction({
      id: channelId,
      type: 'channel',
      name: channelName,
      action: 'blacklist'
    });
    setShowActionModal(true);
  };

  const handleRemoveVideo = (videoId: string, videoTitle: string) => {
    setSelectedItemForAction({
      id: videoId,
      type: 'video',
      name: videoTitle,
      action: 'remove'
    });
    setShowActionModal(true);
  };

  const handleRemoveChannel = (channelId: string, channelName: string) => {
    setSelectedItemForAction({
      id: channelId,
      type: 'channel',
      name: channelName,
      action: 'remove'
    });
    setShowActionModal(true);
  };

  const confirmAction = async () => {
    if (!selectedItemForAction) return;

    const reason = 'Admin decision'; // Default reason since user doesn't want to provide reasons

    try {
      if (selectedItemForAction.action === 'blacklist') {
        if (selectedItemForAction.type === 'video') {
          await blacklistVideoMutation.mutateAsync({ 
            videoId: selectedItemForAction.id, 
            reason 
          });
        } else {
          await blacklistChannelMutation.mutateAsync({ 
            channelId: selectedItemForAction.id, 
            reason 
          });
        }
      } else { // remove
        if (selectedItemForAction.type === 'video') {
          await removeVideoMutation.mutateAsync({ 
            videoId: selectedItemForAction.id, 
            reason 
          });
        } else {
          await removeChannelMutation.mutateAsync({ 
            channelId: selectedItemForAction.id, 
            reason 
          });
        }
      }
      setShowActionModal(false);
      setSelectedItemForAction(null);
    } catch (error) {
      console.error('Error performing action:', error);
    }
  };

  const handlePreviewPage = () => {
    window.open('/category/يوتيوب', '_blank');
  };

  if (videosLoading || channelsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة اليوتيوب</h1>
            <p className="text-sm text-gray-600 mt-1">إدارة المحتوى العربي الرائج والقنوات المميزة</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button
              onClick={handlePreviewPage}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('🔄 Starting YouTube data refresh...');
                  
                  // Call the refresh-all API endpoint
                  const response = await fetch('/api/youtube/refresh-all', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  });
                  
                  if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Refresh completed:', result);
                    
                    // Now refresh the UI data
                    refetchVideos();
                    refetchChannels();
                    
                    // Show success message with detailed info
                    const successMsg = `✅ تم تحديث المحتوى بنجاح!\n\n📊 النتائج:\n• تم تحديث ${result.results?.successful || 0} قناة\n• فشل في ${result.results?.failed || 0} قناة`;
                    alert(successMsg);
                  } else {
                    console.error('❌ Refresh failed:', response.statusText);
                    alert('فشل في تحديث البيانات');
                  }
                } catch (error) {
                  console.error('❌ Error during refresh:', error);
                  alert('حدث خطأ أثناء تحديث البيانات');
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Save className="h-4 w-4 ml-2" />
              تحديث المحتوى
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('🔄 Starting channel metadata update...');
                  
                  // Call the update-all-metadata API endpoint
                  const response = await fetch('/api/youtube/update-all-metadata', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  });
                  
                  if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Metadata update completed:', result);
                    
                    // Refresh the UI data
                    refetchChannels();
                    
                    alert('✅ تم تحديث معلومات القنوات بنجاح!\n\n📊 تم تحديث الصور الشخصية وأعداد المشتركين للقنوات');
                  } else {
                    console.error('❌ Metadata update failed:', response.statusText);
                    alert('فشل في تحديث معلومات القنوات');
                  }
                } catch (error) {
                  console.error('❌ Error during metadata update:', error);
                  alert('حدث خطأ أثناء تحديث معلومات القنوات');
                }
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center"
            >
              <Users className="h-4 w-4 ml-2" />
              تحديث معلومات القنوات
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="البحث في القنوات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex space-x-2 space-x-reverse">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              >
                <option value="all">جميع الحالات</option>
                <option value="active">نشط</option>
                <option value="featured">مميز</option>
                <option value="hidden">مخفي</option>
                <option value="blacklisted">محظور</option>
              </select>
            </div>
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
                الفيديوهات المميزة ({filteredVideos.length})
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
                القنوات المميزة ({filteredChannels.length})
              </button>
              <button
                onClick={() => setActiveTab('rss-import')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'rss-import'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <ExternalLink className="h-4 w-4 inline ml-2" />
                استيراد RSS
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'settings'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                إعدادات RSS
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Featured Videos from RSS feeds */}
            {activeTab === 'videos' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">الفيديوهات الرائجة</h2>
                  <div className="text-sm text-gray-600">
                    يتم جلب الفيديوهات تلقائياً من القنوات المميزة
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredVideos.map((video: YouTubeVideo) => (
                    <div
                      key={video.videoId}
                      className={`border rounded-lg overflow-hidden transition-all hover:shadow-lg ${
                        video.status === 'blacklisted' ? 'bg-red-50 border-red-200' :
                        video.status === 'featured' ? 'bg-yellow-50 border-yellow-200' :
                        'bg-white border-gray-200'
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={video.thumbnail}
                          alt={video.titleAr || video.title}
                          className="w-full h-48 object-cover"
                        />
                        <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                          {video.duration}
                        </div>
                        {video.status === 'featured' && (
                          <div className="absolute top-2 right-2 bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                            مميز
                          </div>
                        )}
                        {video.status === 'blacklisted' && (
                          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                            محظور
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm">
                          {video.titleAr || video.title}
                        </h3>
                        
                        <p className="text-sm text-gray-600 mb-3">
                          {video.channelName}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <span className="flex items-center">
                              <Eye className="h-3 w-3 ml-1" />
                              {formatViews(video.views)}
                            </span>
                            {video.likes && (
                              <span className="flex items-center">
                                <ThumbsUp className="h-3 w-3 ml-1" />
                                {formatViews(video.likes)}
                              </span>
                            )}
                          </div>
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 ml-1" />
                            {formatDate(video.publishedAt)}
                          </span>
                        </div>

                        <div className="flex space-x-1 space-x-reverse">
                          <a
                            href={video.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors text-center"
                          >
                            <ExternalLink className="h-3 w-3 inline ml-1" />
                            مشاهدة
                          </a>
                          {video.status !== 'blacklisted' && (
                            <>
                              <button
                                onClick={() => handleRemoveVideo(video.videoId, video.titleAr || video.title)}
                                className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                                title="حذف نهائي"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleBlacklistVideo(video.videoId, video.titleAr || video.title)}
                                className="px-2 py-1 bg-orange-600 text-white text-xs rounded hover:bg-orange-700 transition-colors"
                                title="حظر فقط"
                              >
                                <Ban className="h-3 w-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredVideos.length === 0 && (
                  <div className="text-center py-12">
                    <Play className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد فيديوهات</h3>
                    <p className="text-gray-600">لم يتم العثور على فيديوهات تطابق البحث</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'channels' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">القنوات المميزة</h2>
                  <button
                    onClick={() => setShowAddChannelModal(true)}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة قناة مميزة
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredChannels.map((channel: YouTubeChannel) => (
                    <div
                      key={channel.channelId}
                      className={`border rounded-lg overflow-hidden transition-all hover:shadow-lg ${
                        channel.status === 'blacklisted' ? 'bg-red-50 border-red-200' :
                        channel.status === 'featured' ? 'bg-yellow-50 border-yellow-200' :
                        'bg-white border-gray-200'
                      }`}
                    >
                      <div className="h-24 bg-gradient-to-r from-[#EC4E20] to-[#FF9505]"></div>
                      <div className="p-6 -mt-12">
                        <div className="flex items-center mb-4">
                          <img
                            src={channel.avatar}
                            alt={channel.nameAr || channel.name}
                            className="w-16 h-16 rounded-full border-4 border-white shadow-lg"
                          />
                          <div className="mr-4">
                            <h3 className="font-bold text-gray-900 text-lg">
                              {channel.nameAr || channel.name}
                            </h3>
                            <div className="flex items-center text-sm text-gray-600 space-x-4 space-x-reverse">
                              <span className="flex items-center">
                                <Users className="h-4 w-4 ml-1" />
                                {channel.subscribers} مشترك
                              </span>
                              <span>{channel.videoCount} فيديو</span>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {channel.description}
                        </p>
                        
                        <div className="flex space-x-1 space-x-reverse">
                          <a
                            href={channel.channelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors text-center"
                          >
                            <ExternalLink className="h-4 w-4 inline ml-1" />
                            زيارة القناة
                          </a>
                          {channel.status !== 'blacklisted' && (
                            <>
                              <button
                                onClick={() => handleRemoveChannel(channel.channelId, channel.nameAr || channel.name)}
                                className="px-2 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                                title="حذف نهائي"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleBlacklistChannel(channel.channelId, channel.nameAr || channel.name)}
                                className="px-2 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700 transition-colors"
                                title="حظر فقط"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                        
                        {channel.status === 'featured' && (
                          <div className="mt-2 text-center">
                            <span className="inline-block bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                              قناة مميزة
                            </span>
                          </div>
                        )}
                        {channel.status === 'blacklisted' && (
                          <div className="mt-2 text-center">
                            <span className="inline-block bg-red-600 text-white text-xs px-2 py-1 rounded">
                              قناة محظورة
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {filteredChannels.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد قنوات</h3>
                    <p className="text-gray-600">لم يتم العثور على قنوات تطابق البحث</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold">إعدادات RSS Feeds</h2>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    </div>
                    <div className="mr-3">
                      <p className="text-sm font-medium text-green-800">
                        RSS Feeds نشطة بنجاح
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        يتم جلب المحتوى من RSS feeds مجاناً كل 15 دقيقة - لا توجد تكاليف API
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">إحصائيات الفيديوهات</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>الفيديوهات المجلبة:</span>
                        <span className="font-medium">{trendingVideos.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>آخر تحديث:</span>
                        <span className="font-medium text-green-600">
                          {new Date().toLocaleTimeString('ar-SA')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>المصدر:</span>
                        <span className="font-medium text-blue-600">RSS مباشر</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">إحصائيات القنوات</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>إجمالي القنوات:</span>
                        <span className="font-medium">{trendingChannels.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>قنوات نشطة:</span>
                        <span className="font-medium text-green-600">
                          {trendingChannels.filter((c: YouTubeChannel) => c.status === 'active').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>قنوات مميزة:</span>
                        <span className="font-medium text-yellow-600">
                          {trendingChannels.filter((c: YouTubeChannel) => c.status === 'featured').length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct RSS Integration Guide */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">نظام RSS المباشر</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>المزايا الجديدة للنظام المحدث:</p>
                    <ul className="list-disc list-inside space-y-1 mr-4">
                      <li>جلب المحتوى مباشرة من RSS feeds كل قناة</li>
                      <li>لا حاجة لـ YouTube API أو Invidious API</li>
                      <li>محتوى حقيقي ومحدث تلقائياً</li>
                      <li>فلترة تلقائية للفيديوهات القصيرة (أقل من 3 دقائق)</li>
                      <li>دعم كامل للمحتوى العربي</li>
                    </ul>
                    <p className="font-medium">✅ نظام محسن: موثوق، سريع، ومجاني بالكامل</p>
                  </div>
                </div>
              </div>
            )}

            {/* RSS Import Tab */}
            {activeTab === 'rss-import' && (
              <div className="p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">RSS مبني على القنوات المضافة</h2>
                    <p className="text-gray-600">الفيديوهات تُجلب مباشرة من القنوات المُدرجة - بدون APIs خارجية</p>
                  </div>

                  {/* Direct RSS Feed URLs */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6">
                    <h3 className="font-semibold text-green-900 mb-4 flex items-center">
                      <ExternalLink className="h-5 w-5 ml-2" />
                      نظام RSS الجديد - مبني على القنوات المضافة
                    </h3>
                    
                    <div className="space-y-4 text-sm text-green-800">
                      <div className="bg-white rounded-lg p-4 border border-green-100">
                        <h4 className="font-medium mb-3">كيف يعمل النظام الجديد</h4>
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                            <span>أضف قنوات يوتيوب عربية من تبويب "القنوات المميزة"</span>
                          </div>
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                            <span>النظام يجلب الفيديوهات مباشرة من RSS كل قناة</span>
                          </div>
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                            <span>لا حاجة لـ YouTube API أو Invidious API</span>
                          </div>
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">4</div>
                            <span>محتوى حقيقي ومحدث كل 15 دقيقة</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg p-4 border border-green-100">
                        <h4 className="font-medium mb-3">القنوات المضافة حالياً</h4>
                        <div className="space-y-2">
                          {trendingChannels.filter((c: YouTubeChannel) => c.status === 'featured').slice(0, 5).map((channel: YouTubeChannel) => (
                            <div key={channel.channelId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <img src={channel.avatar} alt={channel.name} className="w-6 h-6 rounded-full" />
                                <span className="text-sm">{channel.nameAr || channel.name}</span>
                              </div>
                              <span className="text-xs text-green-600 font-medium">✓ نشطة</span>
                            </div>
                          ))}
                          {trendingChannels.filter((c: YouTubeChannel) => c.status === 'featured').length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-2">لا توجد قنوات مميزة - أضف قنوات من التبويب أعلاه</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">إضافة قنوات جديدة</h3>
                      <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">1.</span>
                          <p>انتقل إلى تبويب "القنوات المميزة"</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">2.</span>
                          <p>انقر "إضافة قناة مميزة"</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">3.</span>
                          <p>أدخل رابط قناة اليوتيوب العربية</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">4.</span>
                          <p>غيّر الحالة إلى "مميز" لتظهر في الصفحة الرئيسية</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">معلومات النظام</h3>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>المصدر:</span>
                          <span className="font-medium text-green-600">YouTube RSS مباشر</span>
                        </div>
                        <div className="flex justify-between">
                          <span>التحديث:</span>
                          <span className="font-medium">تلقائي كل 15 دقيقة</span>
                        </div>
                        <div className="flex justify-between">
                          <span>القنوات النشطة:</span>
                          <span className="font-medium">{trendingChannels.filter((c: YouTubeChannel) => c.status === 'featured').length} قناة</span>
                        </div>
                        <div className="flex justify-between">
                          <span>التكلفة:</span>
                          <span className="font-medium text-blue-600">مجاني 100%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>APIs:</span>
                          <span className="font-medium text-green-600">بدون اعتماد خارجي</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Channel Status */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">حالة النظام</h3>
                    <div className="text-sm text-blue-800 space-y-2">
                      <p>النظام يجلب الفيديوهات مباشرة من RSS feeds للقنوات المضافة:</p>
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div className="bg-white p-2 rounded text-center">
                          <div className="font-bold text-lg text-green-600">{trendingChannels.length}</div>
                          <div className="text-xs text-gray-600">إجمالي القنوات</div>
                        </div>
                        <div className="bg-white p-2 rounded text-center">
                          <div className="font-bold text-lg text-blue-600">{trendingChannels.filter((c: YouTubeChannel) => c.status === 'featured').length}</div>
                          <div className="text-xs text-gray-600">قنوات مميزة</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Video management modal removed - videos are now fetched directly from channels */}

        {/* Add Channel Modal */}
        {showAddChannelModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">إضافة قناة مميزة</h3>
                <button
                  onClick={() => setShowAddChannelModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                handleAddChannel(formData);
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رابط القناة
                    </label>
                    <input
                      type="url"
                      name="channelUrl"
                      required
                      placeholder="https://youtube.com/@channelname"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الحالة
                    </label>
                    <select
                      name="status"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    >
                      <option value="featured">مميزة</option>
                      <option value="active">نشطة</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الأولوية (0-100)
                    </label>
                    <input
                      type="number"
                      name="priority"
                      min="0"
                      max="100"
                      defaultValue="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3 space-x-reverse mt-6">
                  <button
                    type="submit"
                    disabled={addChannelMutation.isPending}
                    className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors disabled:opacity-50"
                  >
                    {addChannelMutation.isPending ? 'جاري الإضافة...' : 'إضافة القناة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddChannelModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Action Modal (Remove/Block) */}
        {showActionModal && selectedItemForAction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                {selectedItemForAction.action === 'blacklist' ? 'تأكيد الحظر' : 'تأكيد الحذف'}
              </h3>
              
              <p className="text-gray-600 mb-4">
                {selectedItemForAction.action === 'blacklist' 
                  ? `هل أنت متأكد من حظر ${selectedItemForAction.type === 'video' ? 'الفيديو' : 'القناة'}:`
                  : `هل أنت متأكد من حذف ${selectedItemForAction.type === 'video' ? 'الفيديو' : 'القناة'} نهائياً:`
                }
              </p>
              
              <p className="font-medium text-gray-900 mb-4 p-3 bg-gray-50 rounded">
                {selectedItemForAction.name}
              </p>

              {selectedItemForAction.action === 'remove' && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                  <p className="text-red-800 text-sm">
                    ⚠️ تحذير: سيتم حذف هذا المحتوى نهائياً من النظام ولا يمكن استرداده.
                  </p>
                </div>
              )}

              <div className="flex space-x-3 space-x-reverse mt-6">
                <button
                  onClick={confirmAction}
                  disabled={blacklistVideoMutation.isPending || blacklistChannelMutation.isPending || removeVideoMutation.isPending || removeChannelMutation.isPending}
                  className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 ${
                    selectedItemForAction.action === 'blacklist' 
                      ? 'bg-orange-600 hover:bg-orange-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {(blacklistVideoMutation.isPending || blacklistChannelMutation.isPending || removeVideoMutation.isPending || removeChannelMutation.isPending) 
                    ? (selectedItemForAction.action === 'blacklist' ? 'جاري الحظر...' : 'جاري الحذف...')
                    : (selectedItemForAction.action === 'blacklist' ? 'تأكيد الحظر' : 'تأكيد الحذف')
                  }
                </button>
                <button
                  onClick={() => {
                    setShowActionModal(false);
                    setSelectedItemForAction(null);
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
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