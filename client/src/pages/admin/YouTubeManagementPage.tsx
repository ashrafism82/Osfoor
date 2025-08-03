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
  const [editingVideo, setEditingVideo] = useState<string | null>(null);
  const [editingChannel, setEditingChannel] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'videos' | 'channels' | 'rss-import' | 'settings'>('videos');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);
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

  // Add video mutation
  const addVideoMutation = useMutation({
    mutationFn: async (videoData: any) => {
      const response = await fetch('/api/youtube/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(videoData),
      });
      if (!response.ok) throw new Error('Failed to add video');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/youtube/trending-videos'] });
      setShowAddVideoModal(false);
    },
  });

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

  const handleAddVideo = async (formData: FormData) => {
    const videoData = {
      videoUrl: formData.get('videoUrl'),
      status: formData.get('status') || 'featured',
      priority: parseInt(formData.get('priority') as string) || 0,
      adminUser: 'admin'
    };
    
    await addVideoMutation.mutateAsync(videoData);
  };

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
                  placeholder="البحث في الفيديوهات والقنوات..."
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
                الفيديوهات الرائجة ({filteredVideos.length})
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
            {activeTab === 'videos' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">الفيديوهات الرائجة</h2>
                  <button
                    onClick={() => setShowAddVideoModal(true)}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة فيديو مميز
                  </button>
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
                        <span>إجمالي الفيديوهات:</span>
                        <span className="font-medium">{trendingVideos.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>فيديوهات نشطة:</span>
                        <span className="font-medium text-green-600">
                          {trendingVideos.filter((v: YouTubeVideo) => v.status === 'active').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>فيديوهات مميزة:</span>
                        <span className="font-medium text-yellow-600">
                          {trendingVideos.filter((v: YouTubeVideo) => v.status === 'featured').length}
                        </span>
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

                {/* RSS.app Integration Guide */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">إضافة RSS.app Feeds المخصصة</h3>
                  <div className="text-sm text-blue-800 space-y-2">
                    <p>لإضافة RSS feeds مخصصة من RSS.app:</p>
                    <ol className="list-decimal list-inside space-y-1 mr-4">
                      <li>انتقل إلى موقع <code className="bg-blue-100 px-1 rounded">rss.app</code></li>
                      <li>أنشئ RSS feed مخصص لقناة يوتيوب</li>
                      <li>أضف فلاتر: لغة عربية، كلمات مفتاحية</li>
                      <li>انسخ رابط RSS.xml المُولد</li>
                      <li>الصق الرابط في حقل "Channel URL" أعلاه</li>
                    </ol>
                    <p className="font-medium">✅ الفوائد: مجاني، بلا حدود، فلترة ذكية للمحتوى العربي</p>
                  </div>
                </div>
              </div>
            )}

            {/* RSS Import Tab */}
            {activeTab === 'rss-import' && (
              <div className="p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">RSS Feeds جاهزة للاستخدام</h2>
                    <p className="text-gray-600">روابط RSS مباشرة من Replit - لا حاجة لرفع ملفات خارجية</p>
                  </div>

                  {/* Direct RSS Feed URLs */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6">
                    <h3 className="font-semibold text-green-900 mb-4 flex items-center">
                      <ExternalLink className="h-5 w-5 ml-2" />
                      RSS Feeds مباشرة من التطبيق - جاهزة للاستخدام فوراً
                    </h3>
                    
                    <div className="space-y-4 text-sm text-green-800">
                      <div className="bg-white rounded-lg p-4 border border-green-100">
                        <h4 className="font-medium mb-3">RSS Feeds حسب الدولة</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇸🇦 السعودية</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/SA`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇪🇬 مصر</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/EG`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇦🇪 الإمارات</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/AE`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇯🇴 الأردن</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/JO`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇱🇧 لبنان</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/LB`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span>🇰🇼 الكويت</span>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/rss/youtube/trending/KW`;
                                  navigator.clipboard.writeText(url);
                                  alert('تم نسخ الرابط!');
                                }}
                                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                              >
                                نسخ
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg p-4 border border-green-100">
                        <h4 className="font-medium mb-3">RSS Feed متعدد المناطق</h4>
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded border">
                          <div>
                            <span className="font-medium">🌍 جميع الدول العربية</span>
                            <p className="text-xs text-gray-600 mt-1">محتوى مدمج من 6 دول عربية</p>
                          </div>
                          <button
                            onClick={() => {
                              const url = `${window.location.origin}/rss/youtube/trending/multi-region`;
                              navigator.clipboard.writeText(url);
                              alert('تم نسخ الرابط!');
                            }}
                            className="px-3 py-2 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                          >
                            نسخ الرابط
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">كيفية الاستخدام</h3>
                      <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">1.</span>
                          <p>انقر على "نسخ" بجانب الدولة المطلوبة</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">2.</span>
                          <p>انتقل إلى تبويب "القنوات المميزة"</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">3.</span>
                          <p>الصق الرابط في حقل "Channel URL"</p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-[#EC4E20] font-bold">4.</span>
                          <p>احفظ وستظهر الفيديوهات الرائجة</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">معلومات النظام</h3>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>المصدر:</span>
                          <span className="font-medium text-green-600">Replit مباشر</span>
                        </div>
                        <div className="flex justify-between">
                          <span>التحديث:</span>
                          <span className="font-medium">تلقائي كل 5 دقائق</span>
                        </div>
                        <div className="flex justify-between">
                          <span>المحتوى:</span>
                          <span className="font-medium">عربي مفلتر</span>
                        </div>
                        <div className="flex justify-between">
                          <span>التكلفة:</span>
                          <span className="font-medium text-blue-600">مجاني 100%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>التوافق:</span>
                          <span className="font-medium">جميع قارئات RSS</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Test RSS Feed */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">اختبار RSS Feed</h3>
                    <div className="text-sm text-blue-800 space-y-2">
                      <p>لاختبار RSS feed، انقر على الرابط أدناه لمشاهدة المحتوى مباشرة:</p>
                      <div className="bg-white p-3 rounded border">
                        <a 
                          href="/rss/youtube/trending/SA" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 font-mono text-xs break-all"
                        >
                          {window.location.origin}/rss/youtube/trending/SA
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Video Modal */}
        {showAddVideoModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">إضافة فيديو مميز</h3>
                <button
                  onClick={() => setShowAddVideoModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                handleAddVideo(formData);
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رابط الفيديو
                    </label>
                    <input
                      type="url"
                      name="videoUrl"
                      required
                      placeholder="https://youtube.com/watch?v=..."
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
                      <option value="featured">مميز</option>
                      <option value="active">نشط</option>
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
                    disabled={addVideoMutation.isPending}
                    className="flex-1 px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors disabled:opacity-50"
                  >
                    {addVideoMutation.isPending ? 'جاري الإضافة...' : 'إضافة الفيديو'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddVideoModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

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