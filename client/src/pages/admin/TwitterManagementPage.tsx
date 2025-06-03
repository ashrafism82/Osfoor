import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Edit, Trash2, Plus, Save, GripVertical, Eye, X, MessageCircle, UserCheck } from "lucide-react";
import { useState } from "react";

interface TwitterTweet {
  id: string;
  username: string;
  handle: string;
  avatar: string;
  content: string;
  contentAr: string;
  timestamp: string;
  likes: string;
  retweets: string;
  replies: string;
  tweetUrl: string;
  order: number;
  isActive: boolean;
}

interface TwitterProfile {
  id: string;
  username: string;
  handle: string;
  bio: string;
  bioAr: string;
  avatar: string;
  followers: string;
  following: string;
  tweets: string;
  verified: boolean;
  profileUrl: string;
  order: number;
  isActive: boolean;
}

export default function TwitterManagementPage() {
  const [editingTweet, setEditingTweet] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'tweets' | 'profiles'>('tweets');

  // Trending tweets - reflecting exact website structure
  const [trendingTweets, setTrendingTweets] = useState<TwitterTweet[]>([
    {
      id: "tweet_1",
      username: "Al Jazeera Arabic",
      handle: "@AJArabic",
      avatar: "/api/placeholder/40/40",
      content: "Breaking: Important political developments in the Middle East region continue to unfold",
      contentAr: "عاجل: التطورات السياسية المهمة في منطقة الشرق الأوسط تستمر في التكشف",
      timestamp: "منذ ساعتين",
      likes: "2.5K",
      retweets: "1.8K",
      replies: "342",
      tweetUrl: "https://twitter.com/AJArabic/status/example1",
      order: 1,
      isActive: true
    },
    {
      id: "tweet_2",
      username: "Al Arabiya",
      handle: "@AlArabiya",
      avatar: "/api/placeholder/40/40",
      content: "Economic summit discusses regional trade partnerships and future cooperation",
      contentAr: "قمة اقتصادية تناقش الشراكات التجارية الإقليمية والتعاون المستقبلي",
      timestamp: "منذ 3 ساعات",
      likes: "1.9K",
      retweets: "1.2K",
      replies: "287",
      tweetUrl: "https://twitter.com/AlArabiya/status/example2",
      order: 2,
      isActive: true
    },
    {
      id: "tweet_3",
      username: "BBC Arabic",
      handle: "@BBCArabic",
      avatar: "/api/placeholder/40/40",
      content: "Technology innovation expo showcases latest developments in artificial intelligence",
      contentAr: "معرض الابتكار التقني يعرض أحدث التطورات في الذكاء الاصطناعي",
      timestamp: "منذ 4 ساعات", 
      likes: "3.1K",
      retweets: "2.3K",
      replies: "456",
      tweetUrl: "https://twitter.com/BBCArabic/status/example3",
      order: 3,
      isActive: true
    },
    {
      id: "tweet_4",
      username: "beIN Sports",
      handle: "@beINSPORTS",
      avatar: "/api/placeholder/40/40",
      content: "World Cup preparations intensify as teams gear up for the tournament",
      contentAr: "استعدادات كأس العالم تشتد مع استعداد الفرق للبطولة",
      timestamp: "منذ 5 ساعات",
      likes: "4.2K",
      retweets: "3.1K",
      replies: "567",
      tweetUrl: "https://twitter.com/beINSPORTS/status/example4",
      order: 4,
      isActive: true
    },
    {
      id: "tweet_5",
      username: "Bloomberg Arabic",
      handle: "@BloombergArabic",
      avatar: "/api/placeholder/40/40",
      content: "Market analysis shows positive trends in regional investment sectors",
      contentAr: "تحليل السوق يظهر اتجاهات إيجابية في قطاعات الاستثمار الإقليمية",
      timestamp: "منذ 6 ساعات",
      likes: "1.7K",
      retweets: "1.1K",
      replies: "198",
      tweetUrl: "https://twitter.com/BloombergArabic/status/example5",
      order: 5,
      isActive: true
    },
    {
      id: "tweet_6",
      username: "National Geographic Arabic",
      handle: "@NatGeoArabic",
      avatar: "/api/placeholder/40/40",
      content: "Archaeological discovery reveals new insights into ancient Arab civilizations",
      contentAr: "اكتشاف أثري يكشف رؤى جديدة حول الحضارات العربية القديمة",
      timestamp: "منذ 8 ساعات",
      likes: "2.8K",
      retweets: "2.0K",
      replies: "334",
      tweetUrl: "https://twitter.com/NatGeoArabic/status/example6",
      order: 6,
      isActive: true
    },
    {
      id: "tweet_7",
      username: "Reuters Arabic",
      handle: "@ReutersArabic",
      avatar: "/api/placeholder/40/40",
      content: "Climate summit addresses environmental challenges facing the Arab region",
      contentAr: "قمة المناخ تعالج التحديات البيئية التي تواجه المنطقة العربية",
      timestamp: "منذ 10 ساعات",
      likes: "2.1K",
      retweets: "1.5K",
      replies: "267",
      tweetUrl: "https://twitter.com/ReutersArabic/status/example7",
      order: 7,
      isActive: true
    },
    {
      id: "tweet_8",
      username: "CNN Arabic",
      handle: "@CNNArabic",
      avatar: "/api/placeholder/40/40",
      content: "Health ministry announces new medical research initiatives for the region",
      contentAr: "وزارة الصحة تعلن عن مبادرات بحثية طبية جديدة للمنطقة",
      timestamp: "منذ 12 ساعة",
      likes: "1.6K",
      retweets: "987",
      replies: "145",
      tweetUrl: "https://twitter.com/CNNArabic/status/example8",
      order: 8,
      isActive: true
    }
  ]);

  // Recommended Twitter profiles
  const [recommendedProfiles, setRecommendedProfiles] = useState<TwitterProfile[]>([
    {
      id: "profile_1",
      username: "Al Jazeera Arabic",
      handle: "@AJArabic",
      bio: "Breaking news and analysis from the Arab world",
      bioAr: "أخبار عاجلة وتحليلات من العالم العربي",
      avatar: "/api/placeholder/64/64",
      followers: "15.2M",
      following: "2.1K",
      tweets: "45.8K",
      verified: true,
      profileUrl: "https://twitter.com/AJArabic",
      order: 1,
      isActive: true
    },
    {
      id: "profile_2",
      username: "Al Arabiya",
      handle: "@AlArabiya",
      bio: "News and current affairs from the Middle East",
      bioAr: "أخبار وشؤون جارية من الشرق الأوسط",
      avatar: "/api/placeholder/64/64",
      followers: "12.8M",
      following: "1.8K",
      tweets: "38.2K",
      verified: true,
      profileUrl: "https://twitter.com/AlArabiya",
      order: 2,
      isActive: true
    },
    {
      id: "profile_3",
      username: "BBC Arabic",
      handle: "@BBCArabic",
      bio: "International news in Arabic language",
      bioAr: "أخبار دولية باللغة العربية",
      avatar: "/api/placeholder/64/64",
      followers: "8.5M",
      following: "987",
      tweets: "29.1K",
      verified: true,
      profileUrl: "https://twitter.com/BBCArabic",
      order: 3,
      isActive: true
    },
    {
      id: "profile_4",
      username: "beIN Sports",
      handle: "@beINSPORTS",
      bio: "Sports news and live coverage",
      bioAr: "أخبار رياضية وتغطية مباشرة",
      avatar: "/api/placeholder/64/64",
      followers: "18.9M",
      following: "3.2K",
      tweets: "67.4K",
      verified: true,
      profileUrl: "https://twitter.com/beINSPORTS",
      order: 4,
      isActive: true
    },
    {
      id: "profile_5",
      username: "Reuters Arabic",
      handle: "@ReutersArabic",
      bio: "Global news and financial information",
      bioAr: "أخبار عالمية ومعلومات مالية",
      avatar: "/api/placeholder/64/64",
      followers: "6.7M",
      following: "1.1K",
      tweets: "42.3K",
      verified: true,
      profileUrl: "https://twitter.com/ReutersArabic",
      order: 5,
      isActive: true
    },
    {
      id: "profile_6",
      username: "CNN Arabic",
      handle: "@CNNArabic",
      bio: "Breaking news and analysis",
      bioAr: "أخبار عاجلة وتحليلات",
      avatar: "/api/placeholder/64/64",
      followers: "9.3M",
      following: "1.5K",
      tweets: "34.7K",
      verified: true,
      profileUrl: "https://twitter.com/CNNArabic",
      order: 6,
      isActive: true
    }
  ]);

  const currentTweets = [...trendingTweets].sort((a, b) => a.order - b.order);
  const currentProfiles = [...recommendedProfiles].sort((a, b) => a.order - b.order);

  const handleTweetEdit = (tweetId: string, field: string, value: string) => {
    setTrendingTweets(prev =>
      prev.map(tweet =>
        tweet.id === tweetId ? { ...tweet, [field]: value } : tweet
      )
    );
    setHasChanges(true);
  };

  const handleProfileEdit = (profileId: string, field: string, value: string | boolean) => {
    setRecommendedProfiles(prev =>
      prev.map(profile =>
        profile.id === profileId ? { ...profile, [field]: value } : profile
      )
    );
    setHasChanges(true);
  };

  const handleAddTweet = () => {
    const newId = `tweet_${Date.now()}`;
    const newOrder = Math.max(...currentTweets.map(t => t.order)) + 1;
    
    const newTweet: TwitterTweet = {
      id: newId,
      username: "New Account",
      handle: "@newaccount",
      avatar: "/api/placeholder/40/40",
      content: "New tweet content",
      contentAr: "محتوى التغريدة الجديدة",
      timestamp: "الآن",
      likes: "0",
      retweets: "0",
      replies: "0",
      tweetUrl: "https://twitter.com/newaccount/status/new",
      order: newOrder,
      isActive: true
    };
    
    setTrendingTweets(prev => [...prev, newTweet]);
    setHasChanges(true);
    setEditingTweet(newId);
  };

  const handleAddProfile = () => {
    const newId = `profile_${Date.now()}`;
    const newOrder = Math.max(...currentProfiles.map(p => p.order)) + 1;
    
    const newProfile: TwitterProfile = {
      id: newId,
      username: "New Profile",
      handle: "@newprofile",
      bio: "Profile description",
      bioAr: "وصف الملف الشخصي",
      avatar: "/api/placeholder/64/64",
      followers: "0",
      following: "0",
      tweets: "0",
      verified: false,
      profileUrl: "https://twitter.com/newprofile",
      order: newOrder,
      isActive: true
    };
    
    setRecommendedProfiles(prev => [...prev, newProfile]);
    setHasChanges(true);
    setEditingProfile(newId);
  };

  const handleDeleteTweet = (tweetId: string) => {
    if (confirm('هل تريد حذف هذه التغريدة؟')) {
      setTrendingTweets(prev => prev.filter(tweet => tweet.id !== tweetId));
      setHasChanges(true);
    }
  };

  const handleDeleteProfile = (profileId: string) => {
    if (confirm('هل تريد حذف هذا الملف الشخصي؟')) {
      setRecommendedProfiles(prev => prev.filter(profile => profile.id !== profileId));
      setHasChanges(true);
    }
  };

  const handleToggleTweet = (tweetId: string) => {
    setTrendingTweets(prev =>
      prev.map(tweet =>
        tweet.id === tweetId ? { ...tweet, isActive: !tweet.isActive } : tweet
      )
    );
    setHasChanges(true);
  };

  const handleToggleProfile = (profileId: string) => {
    setRecommendedProfiles(prev =>
      prev.map(profile =>
        profile.id === profileId ? { ...profile, isActive: !profile.isActive } : profile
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

  const handleTweetDrop = (e: React.DragEvent, targetTweetId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetTweetId) return;

    const tweets = [...currentTweets];
    const draggedIndex = tweets.findIndex(t => t.id === draggedItem);
    const targetIndex = tweets.findIndex(t => t.id === targetTweetId);
    
    const [draggedTweet] = tweets.splice(draggedIndex, 1);
    tweets.splice(targetIndex, 0, draggedTweet);
    
    const updatedTweets = tweets.map((tweet, index) => ({
      ...tweet,
      order: index + 1
    }));

    setTrendingTweets(updatedTweets);
    setHasChanges(true);
    setDraggedItem(null);
  };

  const handleProfileDrop = (e: React.DragEvent, targetProfileId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetProfileId) return;

    const profiles = [...currentProfiles];
    const draggedIndex = profiles.findIndex(p => p.id === draggedItem);
    const targetIndex = profiles.findIndex(p => p.id === targetProfileId);
    
    const [draggedProfile] = profiles.splice(draggedIndex, 1);
    profiles.splice(targetIndex, 0, draggedProfile);
    
    const updatedProfiles = profiles.map((profile, index) => ({
      ...profile,
      order: index + 1
    }));

    setRecommendedProfiles(updatedProfiles);
    setHasChanges(true);
    setDraggedItem(null);
  };

  const handleSaveChanges = () => {
    console.log('Saving Twitter changes:', { trendingTweets, recommendedProfiles });
    setHasChanges(false);
    alert('تم حفظ التغييرات بنجاح');
  };

  const handlePreviewPage = () => {
    window.open('/twitter', '_blank');
  };

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة تويتر</h1>
            <p className="text-sm text-gray-600 mt-1">إدارة التغريدات الرائجة والملفات الشخصية الموصى بها</p>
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
                onClick={() => setActiveTab('tweets')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'tweets'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <MessageCircle className="h-4 w-4 inline ml-2" />
                التغريدات الرائجة ({currentTweets.filter(t => t.isActive).length})
              </button>
              <button
                onClick={() => setActiveTab('profiles')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'profiles'
                    ? 'border-[#EC4E20] text-[#EC4E20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <UserCheck className="h-4 w-4 inline ml-2" />
                الملفات الموصى بها ({currentProfiles.filter(p => p.isActive).length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'tweets' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">التغريدات الرائجة</h2>
                  <button
                    onClick={handleAddTweet}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة تغريدة
                  </button>
                </div>

                <div className="space-y-4">
                  {currentTweets.map((tweet) => (
                    <div
                      key={tweet.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, tweet.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleTweetDrop(e, tweet.id)}
                      className={`border rounded-lg p-4 transition-all ${
                        draggedItem === tweet.id ? 'opacity-50' : 'hover:shadow-md'
                      } ${!tweet.isActive ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
                    >
                      <div className="flex items-start space-x-4 space-x-reverse">
                        <div className="cursor-move text-gray-400 mt-2">
                          <GripVertical className="h-5 w-5" />
                        </div>

                        <img
                          src={tweet.avatar}
                          alt={tweet.username}
                          className="w-12 h-12 rounded-full object-cover"
                        />

                        <div className="flex-1 space-y-3">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <span className="font-medium">{tweet.username}</span>
                            <span className="text-gray-500 text-sm">{tweet.handle}</span>
                            <span className="text-gray-400 text-sm">•</span>
                            <span className="text-gray-400 text-sm">{tweet.timestamp}</span>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <label className="text-xs text-gray-500">المحتوى بالعربية</label>
                              {editingTweet === tweet.id ? (
                                <textarea
                                  value={tweet.contentAr}
                                  onChange={(e) => handleTweetEdit(tweet.id, 'contentAr', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                  rows={3}
                                />
                              ) : (
                                <div className="text-sm">{tweet.contentAr}</div>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">المحتوى بالإنجليزية</label>
                              {editingTweet === tweet.id ? (
                                <textarea
                                  value={tweet.content}
                                  onChange={(e) => handleTweetEdit(tweet.id, 'content', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                  rows={3}
                                />
                              ) : (
                                <div className="text-sm text-gray-600">{tweet.content}</div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-6 space-x-reverse text-sm text-gray-500">
                            <span>💬 {tweet.replies}</span>
                            <span>🔄 {tweet.retweets}</span>
                            <span>❤️ {tweet.likes}</span>
                          </div>

                          {editingTweet === tweet.id && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <input
                                type="text"
                                value={tweet.username}
                                onChange={(e) => handleTweetEdit(tweet.id, 'username', e.target.value)}
                                placeholder="اسم المستخدم"
                                className="px-2 py-1 border rounded text-sm"
                              />
                              <input
                                type="text"
                                value={tweet.handle}
                                onChange={(e) => handleTweetEdit(tweet.id, 'handle', e.target.value)}
                                placeholder="معرف المستخدم"
                                className="px-2 py-1 border rounded text-sm"
                              />
                              <input
                                type="url"
                                value={tweet.tweetUrl}
                                onChange={(e) => handleTweetEdit(tweet.id, 'tweetUrl', e.target.value)}
                                placeholder="رابط التغريدة"
                                className="px-2 py-1 border rounded text-sm md:col-span-2"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleToggleTweet(tweet.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              tweet.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {tweet.isActive ? 'نشط' : 'معطل'}
                          </button>
                          
                          <button
                            onClick={() => setEditingTweet(editingTweet === tweet.id ? null : tweet.id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteTweet(tweet.id)}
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

            {activeTab === 'profiles' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">الملفات الشخصية الموصى بها</h2>
                  <button
                    onClick={handleAddProfile}
                    className="px-4 py-2 bg-[#EC4E20] text-white rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة ملف شخصي
                  </button>
                </div>

                <div className="space-y-4">
                  {currentProfiles.map((profile) => (
                    <div
                      key={profile.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, profile.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleProfileDrop(e, profile.id)}
                      className={`border rounded-lg p-4 transition-all ${
                        draggedItem === profile.id ? 'opacity-50' : 'hover:shadow-md'
                      } ${!profile.isActive ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
                    >
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <div className="cursor-move text-gray-400">
                          <GripVertical className="h-5 w-5" />
                        </div>

                        <div className="relative">
                          <img
                            src={profile.avatar}
                            alt={profile.username}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          {profile.verified && (
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs">✓</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs text-gray-500">اسم المستخدم</label>
                              {editingProfile === profile.id ? (
                                <input
                                  type="text"
                                  value={profile.username}
                                  onChange={(e) => handleProfileEdit(profile.id, 'username', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="font-medium text-sm flex items-center">
                                  {profile.username}
                                  {profile.verified && <span className="text-blue-500 ml-1">✓</span>}
                                </div>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">معرف المستخدم</label>
                              {editingProfile === profile.id ? (
                                <input
                                  type="text"
                                  value={profile.handle}
                                  onChange={(e) => handleProfileEdit(profile.id, 'handle', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              ) : (
                                <div className="text-sm text-gray-600">{profile.handle}</div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                            <div>المتابعون: {profile.followers}</div>
                            <div>يتابع: {profile.following}</div>
                            <div>التغريدات: {profile.tweets}</div>
                          </div>

                          <div>
                            <label className="text-xs text-gray-500">النبذة الشخصية</label>
                            {editingProfile === profile.id ? (
                              <textarea
                                value={profile.bioAr}
                                onChange={(e) => handleProfileEdit(profile.id, 'bioAr', e.target.value)}
                                className="w-full px-2 py-1 border rounded text-sm"
                                rows={2}
                              />
                            ) : (
                              <div className="text-sm text-gray-600">{profile.bioAr}</div>
                            )}
                          </div>

                          {editingProfile === profile.id && (
                            <div className="space-y-2">
                              <textarea
                                value={profile.bio}
                                onChange={(e) => handleProfileEdit(profile.id, 'bio', e.target.value)}
                                placeholder="النبذة بالإنجليزية"
                                className="w-full px-2 py-1 border rounded text-sm"
                                rows={2}
                              />
                              <input
                                type="url"
                                value={profile.profileUrl}
                                onChange={(e) => handleProfileEdit(profile.id, 'profileUrl', e.target.value)}
                                placeholder="رابط الملف الشخصي"
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                              <label className="flex items-center space-x-2 space-x-reverse">
                                <input
                                  type="checkbox"
                                  checked={profile.verified}
                                  onChange={(e) => handleProfileEdit(profile.id, 'verified', e.target.checked)}
                                  className="rounded"
                                />
                                <span className="text-sm">حساب موثق</span>
                              </label>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <button
                            onClick={() => handleToggleProfile(profile.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              profile.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {profile.isActive ? 'نشط' : 'معطل'}
                          </button>
                          
                          <button
                            onClick={() => setEditingProfile(editingProfile === profile.id ? null : profile.id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteProfile(profile.id)}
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
            <li>• اسحب وأفلت التغريدات أو الملفات الشخصية لإعادة ترتيبها</li>
            <li>• انقر على أيقونة التعديل لتغيير تفاصيل المحتوى</li>
            <li>• استخدم زر التفعيل/الإلغاء لإظهار أو إخفاء المحتوى</li>
            <li>• لا تنس حفظ التغييرات بعد الانتهاء</li>
          </ul>
        </div>
      </div>
    </AdminDashboard>
  );
}