import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Edit, Trash2, Plus, Save, Eye, X, Play, Users, ExternalLink, Calendar, Heart, Search, Filter, Ban, Info, RefreshCw } from "lucide-react";
import { SiX } from "react-icons/si";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import type { TwitterProfile, TwitterTweet } from "@shared/schema";



export default function TwitterManagementPage() {

  const [editingProfile, setEditingProfile] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tweets' | 'profiles' | 'rss-import' | 'system-info'>('tweets');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddProfileModal, setShowAddProfileModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedItemForAction, setSelectedItemForAction] = useState<{
    id: string;
    type: 'tweet' | 'profile';
    name: string;
    action: 'blacklist' | 'remove';
  } | null>(null);
  
  const queryClient = useQueryClient();

  // Fetch all profiles for admin management
  const { data: profiles = [], isLoading: profilesLoading } = useQuery({
    queryKey: ['/api/twitter/profiles'],
    refetchInterval: 30000,
  });

  // Fetch all tweets for admin management
  const { data: tweets = [], isLoading: tweetsLoading } = useQuery({
    queryKey: ['/api/twitter/tweets'],
    refetchInterval: 30000,
  });

  // Filter profiles based on search and status
  const filteredProfiles = (profiles as TwitterProfile[]).filter((profile: TwitterProfile) => {
    const matchesSearch = profile.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         profile.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (profile.displayName && profile.displayName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || profile.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filter tweets based on search and status
  const filteredTweets = (tweets as TwitterTweet[]).filter((tweet: TwitterTweet) => {
    const matchesSearch = tweet.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tweet.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tweet.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tweet.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Profile status update mutation
  const updateProfileStatusMutation = useMutation({
    mutationFn: async ({ handle, status }: { handle: string; status: string }) => {
      const response = await fetch(`/api/twitter/profiles/${handle}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update profile status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
    },
  });

  // Profile deletion mutation
  const deleteProfileMutation = useMutation({
    mutationFn: async (handle: string) => {
      const response = await fetch(`/api/twitter/profiles/${handle}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete profile');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
    },
  });

  // Tweet blacklist mutation
  const blacklistTweetMutation = useMutation({
    mutationFn: async ({ tweetId, reason }: { tweetId: string; reason: string }) => {
      const response = await fetch(`/api/twitter/tweets/${tweetId}/blacklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error('Failed to blacklist tweet');
      return response.json();
    },
    onSuccess: (result) => {
      if (result.alreadyBlacklisted) {
        console.log('⚠️ Tweet was already blacklisted');
      } else {
        console.log('✅ Tweet blacklisted successfully');
      }
      
      // Force immediate cache invalidation and data refresh
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/tweets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/trending-tweets'] });
      
      // Wait a moment and then refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/twitter/tweets'] });
        queryClient.refetchQueries({ queryKey: ['/api/twitter/trending-tweets'] });
      }, 100);
    },
    onError: (error) => {
      console.error('❌ Error blacklisting tweet:', error);
    }
  });

  // Tweet removal mutation
  const removeTweetMutation = useMutation({
    mutationFn: async ({ tweetId, reason }: { tweetId: string; reason: string }) => {
      const response = await fetch(`/api/twitter/tweets/${tweetId}/remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error('Failed to remove tweet');
      return response.json();
    },
    onSuccess: (result) => {
      if (result.alreadyRemoved) {
        console.log('⚠️ Tweet was already removed');
      } else {
        console.log('✅ Tweet removed successfully');
      }
      
      // Force immediate cache invalidation and data refresh
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/tweets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/trending-tweets'] });
      
      // Wait a moment and then refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/twitter/tweets'] });
        queryClient.refetchQueries({ queryKey: ['/api/twitter/trending-tweets'] });
      }, 100);
    },
    onError: (error) => {
      console.error('❌ Error removing tweet:', error);
    }
  });

  // Profile blacklist mutation
  const blacklistProfileMutation = useMutation({
    mutationFn: async ({ handle, reason }: { handle: string; reason: string }) => {
      const response = await fetch(`/api/twitter/profiles/${handle}/blacklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error('Failed to blacklist profile');
      return response.json();
    },
    onSuccess: (result) => {
      if (result.alreadyBlacklisted) {
        console.log('⚠️ Profile was already blacklisted');
      } else {
        console.log('✅ Profile blacklisted successfully');
      }
      
      // Force immediate cache invalidation and data refresh
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/trending-profiles'] });
      
      // Wait a moment and then refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/twitter/profiles'] });
        queryClient.refetchQueries({ queryKey: ['/api/twitter/trending-profiles'] });
      }, 100);
    },
    onError: (error) => {
      console.error('❌ Error blacklisting profile:', error);
    }
  });

  // Profile removal mutation
  const removeProfileMutation = useMutation({
    mutationFn: async ({ handle, reason }: { handle: string; reason: string }) => {
      const response = await fetch(`/api/twitter/profiles/${handle}/remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error('Failed to remove profile');
      return response.json();
    },
    onSuccess: (result) => {
      if (result.alreadyRemoved) {
        console.log('⚠️ Profile was already removed');
      } else {
        console.log('✅ Profile removed successfully');
      }
      
      // Force immediate cache invalidation and data refresh
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/twitter/trending-profiles'] });
      
      // Wait a moment and then refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/twitter/profiles'] });
        queryClient.refetchQueries({ queryKey: ['/api/twitter/trending-profiles'] });
      }, 100);
    },
    onError: (error) => {
      console.error('❌ Error removing profile:', error);
    }
  });

  // Helper functions for handling actions
  const formatNumber = (num: string | number) => {
    const numValue = typeof num === 'string' ? parseInt(num) || 0 : num;
    if (numValue >= 1000000) {
      return `${(numValue / 1000000).toFixed(1)}M`;
    } else if (numValue >= 1000) {
      return `${(numValue / 1000).toFixed(1)}K`;
    }
    return numValue.toString();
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

  const handleBlacklistTweet = (tweetId: string, tweetContent: string) => {
    setSelectedItemForAction({
      id: tweetId,
      type: 'tweet',
      name: tweetContent.substring(0, 50) + '...',
      action: 'blacklist'
    });
    setShowActionModal(true);
  };

  const handleBlacklistProfile = (handle: string, profileName: string) => {
    setSelectedItemForAction({
      id: handle,
      type: 'profile',
      name: profileName,
      action: 'blacklist'
    });
    setShowActionModal(true);
  };

  const handleRemoveTweet = (tweetId: string, tweetContent: string) => {
    setSelectedItemForAction({
      id: tweetId,
      type: 'tweet',
      name: tweetContent.substring(0, 50) + '...',
      action: 'remove'
    });
    setShowActionModal(true);
  };

  const handleRemoveProfile = (handle: string, profileName: string) => {
    setSelectedItemForAction({
      id: handle,
      type: 'profile',
      name: profileName,
      action: 'remove'
    });
    setShowActionModal(true);
  };

  const confirmAction = async () => {
    if (!selectedItemForAction) return;

    const reason = 'Admin decision'; // Default reason since user doesn't want to provide reasons

    try {
      if (selectedItemForAction.action === 'blacklist') {
        if (selectedItemForAction.type === 'tweet') {
          await blacklistTweetMutation.mutateAsync({ 
            tweetId: selectedItemForAction.id, 
            reason 
          });
        } else {
          await blacklistProfileMutation.mutateAsync({ 
            handle: selectedItemForAction.id, 
            reason 
          });
        }
      } else { // remove
        if (selectedItemForAction.type === 'tweet') {
          await removeTweetMutation.mutateAsync({ 
            tweetId: selectedItemForAction.id, 
            reason 
          });
        } else {
          await removeProfileMutation.mutateAsync({ 
            handle: selectedItemForAction.id, 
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

  if (profilesLoading || tweetsLoading) {
    return (
      <AdminDashboard>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      </AdminDashboard>
    );
  }

  return (
    <AdminDashboard>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <SiX className="h-6 w-6 text-[#EC4E20]" />
              إدارة اكس
            </h1>
            <p className="text-sm text-gray-600 mt-1">إدارة المحتوى العربي الرائج والحسابات المميزة</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button
              onClick={() => window.open('/category/اكس', '_blank')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Eye className="h-4 w-4 ml-2" />
              معاينة الصفحة
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('🔄 Starting X data refresh...');
                  
                  const response = await fetch('/api/twitter/refresh-all', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  });
                  
                  if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Refresh completed:', result);
                    
                    queryClient.invalidateQueries({ queryKey: ['/api/twitter/tweets'] });
                    queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
                    
                    alert('✅ تم تحديث المحتوى بنجاح!');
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
              <RefreshCw className="h-4 w-4 ml-2" />
              تحديث المحتوى
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('🔄 Starting profile metadata update...');
                  
                  const response = await fetch('/api/twitter/update-all-metadata', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  });
                  
                  if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Metadata update completed:', result);
                    
                    queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
                    
                    alert('✅ تم تحديث معلومات الحسابات بنجاح!\n\n📊 تم تحديث الصور الشخصية وأعداد المتابعين للحسابات');
                  } else {
                    console.error('❌ Metadata update failed:', response.statusText);
                    alert('فشل في تحديث معلومات الحسابات');
                  }
                } catch (error) {
                  console.error('❌ Error during metadata update:', error);
                  alert('حدث خطأ أثناء تحديث معلومات الحسابات');
                }
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center"
            >
              <Users className="h-4 w-4 ml-2" />
              تحديث معلومات الحسابات
            </button>
            <button
              onClick={() => setShowAddProfileModal(true)}
              className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#d63916] transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة حساب اكس
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('tweets')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'tweets'
                  ? 'border-[#EC4E20] text-[#EC4E20]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Play className="h-4 w-4 inline ml-2" />
              التغريدات المميزة ({filteredTweets.length})
            </button>
            <button
              onClick={() => setActiveTab('profiles')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profiles'
                  ? 'border-[#EC4E20] text-[#EC4E20]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Users className="h-4 w-4 inline ml-2" />
              الحسابات المميزة ({filteredProfiles.length})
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
              onClick={() => setActiveTab('system-info')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'system-info'
                  ? 'border-[#EC4E20] text-[#EC4E20]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Info className="h-4 w-4 inline ml-2" />
              معلومات النظام
            </button>
          </nav>
        </div>

        {/* Search and Filter Controls */}
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder={activeTab === 'tweets' ? "البحث في التغريدات..." : "البحث في الحسابات..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
            >
              <option value="all">جميع الحالات</option>
              <option value="featured">مميز</option>
              <option value="active">نشط</option>
              <option value="blacklisted">محظور</option>
            </select>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          
          {/* Tweets Tab */}
          {activeTab === 'tweets' && (
            <div className="p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">التغريدات المميزة</h2>
                <p className="text-sm text-gray-600 mt-1">
                  إدارة التغريدات من الحسابات المضافة وضبط حالتها
                </p>
              </div>

              <div className="space-y-4">
                {filteredTweets.map((tweet: TwitterTweet) => (
                  <div key={tweet.tweetId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{tweet.username}</span>
                          <span className="text-gray-500">{tweet.handle}</span>
                          <span className="text-xs text-gray-400">
                            {tweet.publishedAt ? new Date(tweet.publishedAt).toLocaleDateString('ar') : 'غير محدد'}
                          </span>
                        </div>
                        <p className="text-gray-900 mb-2">{tweet.content}</p>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Heart className="h-4 w-4" />
                            {tweet.likeCount}
                          </span>
                          <span>{tweet.retweetCount} إعادة تغريد</span>
                          <span>{tweet.replyCount} رد</span>
                          {tweet.hashtags && tweet.hashtags.length > 0 && (
                            <span className="text-[#EC4E20]">
                              {tweet.hashtags.join(' ')}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <select
                          value={tweet.status || 'active'}
                          onChange={(e) => {
                            // Handle tweet status update
                            console.log('Update tweet status:', tweet.tweetId, e.target.value);
                          }}
                          className="text-sm border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="active">نشط</option>
                          <option value="featured">مميز</option>
                          <option value="blacklisted">محظور</option>
                        </select>

                        {/* Blacklist button */}
                        <button
                          onClick={() => handleBlacklistTweet(tweet.tweetId, tweet.content)}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                          title="حظر التغريدة"
                        >
                          <Ban className="h-4 w-4" />
                        </button>

                        {/* Remove button */}
                        <button
                          onClick={() => handleRemoveTweet(tweet.tweetId, tweet.content)}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                          title="إزالة التغريدة"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                        {tweet.tweetUrl && (
                          <a
                            href={tweet.tweetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                    
                    {tweet.status === 'featured' && (
                      <div className="mt-2">
                        <span className="inline-block bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                          تغريدة مميزة
                        </span>
                      </div>
                    )}
                    {tweet.status === 'blacklisted' && (
                      <div className="mt-2">
                        <span className="inline-block bg-red-600 text-white text-xs px-2 py-1 rounded">
                          تغريدة محظورة
                        </span>
                      </div>
                    )}
                  </div>
                ))}

                {filteredTweets.length === 0 && (
                  <div className="text-center py-12">
                    <Play className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد تغريدات</h3>
                    <p className="text-gray-600">لم يتم العثور على تغريدات تطابق البحث</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Profiles Tab */}
          {activeTab === 'profiles' && (
            <div className="p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">الحسابات المميزة</h2>
                <p className="text-sm text-gray-600 mt-1">
                  إدارة حسابات اكس المضافة وضبط حالتها
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProfiles.map((profile: TwitterProfile) => (
                  <div key={profile.handle} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-center space-x-4 mb-3">
                        {profile.avatar ? (
                          <img
                            src={profile.avatar}
                            alt={profile.username}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-gray-600 text-sm font-medium">
                              {profile.username?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                        )}
                        <div>
                          <h3 className="font-medium text-gray-900">{profile.displayName}</h3>
                          <p className="text-sm text-gray-500">{profile.handle}</p>
                        </div>
                      </div>
                      
                      {profile.bio && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{profile.bio}</p>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span>{profile.followersCount} متابع</span>
                        <span>{profile.tweetsCount} تغريدة</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        {editingProfile === profile.handle ? (
                          <>
                            <select
                              defaultValue={profile.status || 'active'}
                              className="text-sm border border-gray-300 rounded px-2 py-1 flex-1 mr-2"
                              onChange={(e) => {
                                updateProfileStatusMutation.mutate({
                                  handle: profile.handle,
                                  status: e.target.value
                                });
                                setEditingProfile(null);
                              }}
                            >
                              <option value="active">نشط</option>
                              <option value="featured">مميز</option>
                              <option value="blacklisted">محظور</option>
                            </select>
                            <button
                              onClick={() => setEditingProfile(null)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingProfile(profile.handle)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            
                            {/* Blacklist button */}
                            <button
                              onClick={() => handleBlacklistProfile(profile.handle, profile.displayName || profile.username)}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                              title="حظر الحساب"
                            >
                              <Ban className="h-4 w-4" />
                            </button>

                            {/* Remove button */}
                            <button
                              onClick={() => handleRemoveProfile(profile.handle, profile.displayName || profile.username)}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                              title="إزالة الحساب"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            
                            {profile.profileUrl && (
                              <a
                                href={profile.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-gray-600"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                          </>
                        )}
                      </div>
                      
                      {profile.status === 'featured' && (
                        <div className="mt-2 text-center">
                          <span className="inline-block bg-[#EC4E20] text-white text-xs px-2 py-1 rounded">
                            حساب مميز
                          </span>
                        </div>
                      )}
                      {profile.status === 'blacklisted' && (
                        <div className="mt-2 text-center">
                          <span className="inline-block bg-red-600 text-white text-xs px-2 py-1 rounded">
                            حساب محظور
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {filteredProfiles.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد حسابات</h3>
                  <p className="text-gray-600">لم يتم العثور على حسابات تطابق البحث</p>
                </div>
              )}
            </div>
          )}

          {/* RSS Import Tab */}
          {activeTab === 'rss-import' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-blue-900 mb-4">
                  📥 استيراد تغريدات من RSS.app
                </h2>
                <div className="text-sm text-blue-800 space-y-3">
                  <p>أضف رابط RSS.app لاستيراد تغريدات مميزة مباشرة إلى النظام.</p>
                  <div className="bg-white p-4 rounded border border-blue-300">
                    <h3 className="font-medium mb-2">كيفية الاستيراد:</h3>
                    <div className="space-y-2 text-right">
                      <div>✅ أضف رابط RSS.app الخاص بالتغريدات</div>
                      <div>✅ النظام سيجلب التغريدات المحددة فوراً</div>
                      <div>✅ يمكن تعيين حالة التغريدات (مميزة، نشطة، مخفية)</div>
                      <div>✅ سيتم حفظ التغريدات في قاعدة البيانات</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">إضافة RSS Feed جديد</h3>
                
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  const rssUrl = formData.get('rssUrl') as string;
                  const status = formData.get('status') as string;
                  
                  try {
                    console.log('Starting Twitter RSS import:', { rssUrl, status });
                    
                    const response = await fetch('/api/twitter/import-rss', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ rssUrl, status }),
                    });
                    
                    const result = await response.json();
                    
                    if (response.ok) {
                      alert(`✅ ${result.message}`);
                      console.log('Import result:', result);
                    } else {
                      alert(`❌ Error: ${result.message}`);
                    }
                  } catch (error) {
                    console.error('Import error:', error);
                    alert('❌ Failed to import RSS feed');
                  }
                  
                  // Reset form
                  (e.target as HTMLFormElement).reset();
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رابط RSS.app
                      </label>
                      <input
                        type="url"
                        name="rssUrl"
                        required
                        placeholder="https://rss.app/feeds/..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        أدخل رابط RSS feed من rss.app للتغريدات المراد استيرادها
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        حالة التغريدات المستوردة
                      </label>
                      <select
                        name="status"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                        defaultValue="active"
                      >
                        <option value="featured">مميزة</option>
                        <option value="active">نشطة</option>
                        <option value="blacklisted">مخفية</option>
                      </select>
                    </div>
                    
                    <button
                      type="submit"
                      className="w-full bg-[#EC4E20] text-white py-2 px-4 rounded-lg hover:bg-[#d63916] transition-colors"
                    >
                      استيراد التغريدات
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">معلومات مهمة</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-start space-x-2">
                    <span className="text-[#EC4E20] font-bold">•</span>
                    <p>RSS.app يوفر feeds مخصصة لمحتوى اكس معين</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-[#EC4E20] font-bold">•</span>
                    <p>يمكن استيراد تغريدات من حسابات محددة أو هاشتاغات</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-[#EC4E20] font-bold">•</span>
                    <p>التغريدات المستوردة ستظهر في تبويب "التغريدات المميزة"</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-[#EC4E20] font-bold">•</span>
                    <p>يمكن تغيير حالة التغريدات لاحقاً من تبويب التغريدات</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* System Information Tab */}
          {activeTab === 'system-info' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">إعدادات اكس</h2>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  </div>
                  <div className="mr-3">
                    <p className="text-sm font-medium text-green-800">
                      نظام اكس نشط بنجاح
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      يتم جلب المحتوى من RSS feeds والحسابات المضافة مجاناً
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">إحصائيات التغريدات</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>المجموع:</span>
                      <span className="font-medium">{(tweets as TwitterTweet[]).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المميزة:</span>
                      <span className="font-medium text-[#EC4E20]">
                        {(tweets as TwitterTweet[]).filter((t: TwitterTweet) => t.status === 'featured').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>النشطة:</span>
                      <span className="font-medium text-green-600">
                        {(tweets as TwitterTweet[]).filter((t: TwitterTweet) => t.status === 'active').length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">إحصائيات الحسابات</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>المجموع:</span>
                      <span className="font-medium">{(profiles as TwitterProfile[]).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>المميزة:</span>
                      <span className="font-medium text-[#EC4E20]">
                        {(profiles as TwitterProfile[]).filter((p: TwitterProfile) => p.status === 'featured').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>النشطة:</span>
                      <span className="font-medium text-green-600">
                        {(profiles as TwitterProfile[]).filter((p: TwitterProfile) => p.status === 'active').length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-800 mb-2">💡 نصائح للمحتوى</h3>
                <div className="space-y-2 text-sm text-yellow-700">
                  <p>• استخدم <span className="bg-gray-200 text-[#EC4E20] px-1 rounded font-mono">#عصفور</span> في تغريداتك لطلب عرضها في المنصة</p>
                  <p>• الحسابات المميزة تظهر تغريداتها بأولوية أعلى</p>
                  <p>• يمكن استيراد تغريدات إضافية عبر RSS.app feeds</p>
                  <p>• النظام يدعم التغريدات العربية والإنجليزية</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add Profile Modal */}
        {showAddProfileModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">إضافة حساب اكس</h3>
                <button
                  onClick={() => setShowAddProfileModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const profileUrl = formData.get('profileUrl') as string;
                const status = formData.get('status') as string;
                const priority = parseInt(formData.get('priority') as string) || 0;
                
                try {
                  const response = await fetch('/api/twitter/profiles', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ profileUrl, status, priority }),
                  });
                  
                  const result = await response.json();
                  
                  if (response.ok) {
                    queryClient.invalidateQueries({ queryKey: ['/api/twitter/profiles'] });
                    setShowAddProfileModal(false);
                    alert('تم إضافة الحساب بنجاح!');
                  } else {
                    alert(`خطأ: ${result.message}`);
                  }
                } catch (error) {
                  alert('فشل في إضافة الحساب');
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رابط الحساب
                    </label>
                    <input
                      type="text"
                      name="profileUrl"
                      required
                      placeholder="https://x.com/username أو @username"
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
                      defaultValue="active"
                    >
                      <option value="active">نشط</option>
                      <option value="featured">مميز</option>
                      <option value="blacklisted">محظور</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الأولوية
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
                  
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-[#EC4E20] text-white py-2 px-4 rounded-lg hover:bg-[#d63916] transition-colors"
                    >
                      إضافة
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddProfileModal(false)}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Action Confirmation Modal */}
        {showActionModal && selectedItemForAction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {selectedItemForAction.action === 'blacklist' ? 'تأكيد الحظر' : 'تأكيد الإزالة'}
                </h3>
                <button
                  onClick={() => setShowActionModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <p className="text-gray-700 mb-2">
                  هل أنت متأكد من {selectedItemForAction.action === 'blacklist' ? 'حظر' : 'إزالة'} هذا {selectedItemForAction.type === 'tweet' ? 'التغريدة' : 'الحساب'}؟
                </p>
                <div className="bg-gray-100 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-900">
                    {selectedItemForAction.name}
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {selectedItemForAction.action === 'blacklist' 
                    ? 'سيتم إخفاء هذا المحتوى من الظهور في الموقع'
                    : 'سيتم حذف هذا المحتوى نهائياً'
                  }
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={confirmAction}
                  className={`flex-1 py-2 px-4 rounded-lg text-white font-medium transition-colors ${
                    selectedItemForAction.action === 'blacklist'
                      ? 'bg-yellow-600 hover:bg-yellow-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                  disabled={blacklistTweetMutation.isPending || removeTweetMutation.isPending || 
                           blacklistProfileMutation.isPending || removeProfileMutation.isPending}
                >
                  {(blacklistTweetMutation.isPending || removeTweetMutation.isPending || 
                    blacklistProfileMutation.isPending || removeProfileMutation.isPending)
                    ? 'جاري التنفيذ...'
                    : selectedItemForAction.action === 'blacklist' ? 'حظر' : 'إزالة'
                  }
                </button>
                <button
                  onClick={() => setShowActionModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                  disabled={blacklistTweetMutation.isPending || removeTweetMutation.isPending || 
                           blacklistProfileMutation.isPending || removeProfileMutation.isPending}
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