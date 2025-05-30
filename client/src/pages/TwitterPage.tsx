import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { Heart, MessageCircle, Repeat, Share, TrendingUp, Hash } from "lucide-react";

// Mock data for demonstration - in a real app, this would come from Twitter API
const recommendedUsers = [
  {
    id: 'user1',
    name: 'محمد صلاح',
    username: '@MoSalah',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
    bio: 'لاعب كرة قدم مصري في ليفربول',
    followers: '10.2M',
    isVerified: true
  },
  {
    id: 'user2',
    name: 'أمل العوضي',
    username: '@AmalAlaoudhi',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5c5?w=80&h=80&fit=crop&crop=face',
    bio: 'كاتبة ومفكرة سعودية',
    followers: '2.8M',
    isVerified: true
  },
  {
    id: 'user3',
    name: 'عمرو أديب',
    username: '@AmrAdib',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face',
    bio: 'إعلامي مصري',
    followers: '5.1M',
    isVerified: true
  },
  {
    id: 'user4',
    name: 'نوال الكويتية',
    username: '@nawal',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face',
    bio: 'مطربة كويتية',
    followers: '3.2M',
    isVerified: true
  }
];

const trendingTweets = [
  {
    id: 'tweet1',
    user: {
      name: 'أحمد المصري',
      username: '@ahmed_masry',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face',
      isVerified: false
    },
    content: 'نحو مستقبل مشرق للعالم العربي 🌟 التكنولوجيا والابتكار هما مفتاح التقدم #التقنية_العربية #الابتكار',
    timestamp: 'منذ ساعتين',
    likes: 1250,
    retweets: 340,
    replies: 89,
    image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400&h=200&fit=crop'
  },
  {
    id: 'tweet2',
    user: {
      name: 'سارة الإماراتية',
      username: '@sarah_uae',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5c5?w=50&h=50&fit=crop&crop=face',
      isVerified: true
    },
    content: 'زيارة رائعة لمتحف المستقبل في دبي! تجربة تفاعلية مذهلة تأخذك في رحلة عبر الزمن 🚀 #دبي #المستقبل #الإمارات',
    timestamp: 'منذ 4 ساعات',
    likes: 2180,
    retweets: 567,
    replies: 124
  },
  {
    id: 'tweet3',
    user: {
      name: 'عبدالله السعودي',
      username: '@abdullah_ksa',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
      isVerified: false
    },
    content: 'القهوة العربية تراث لا يموت ☕ كل رشفة تحكي حكاية وتجمع القلوب #القهوة_العربية #التراث',
    timestamp: 'منذ 6 ساعات',
    likes: 890,
    retweets: 234,
    replies: 67
  },
  {
    id: 'tweet4',
    user: {
      name: 'ليلى المغربية',
      username: '@laila_morocco',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
      isVerified: true
    },
    content: 'الطبيعة المغربية خلابة في كل الفصول 🏔️ جبال الأطلس تكتسي بالثلوج البيضاء #المغرب #الطبيعة',
    timestamp: 'منذ 8 ساعات',
    likes: 1456,
    retweets: 423,
    replies: 156,
    image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=400&h=200&fit=crop'
  },
  {
    id: 'tweet5',
    user: {
      name: 'كريم اللبناني',
      username: '@karim_lebanon',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face',
      isVerified: false
    },
    content: 'بيروت مدينة لا تنام، الحياة فيها نابضة بالحيوية والثقافة 🎭 #بيروت #لبنان #الثقافة_العربية',
    timestamp: 'منذ 12 ساعة',
    likes: 756,
    retweets: 189,
    replies: 45
  }
];

const trendingHashtags = [
  { hashtag: '#السعودية_2030', tweets: '45.2K' },
  { hashtag: '#كأس_العالم', tweets: '32.8K' },
  { hashtag: '#التقنية_العربية', tweets: '28.1K' },
  { hashtag: '#رمضان_كريم', tweets: '156.7K' },
  { hashtag: '#الإمارات', tweets: '19.3K' },
  { hashtag: '#مصر', tweets: '67.4K' },
  { hashtag: '#الابتكار', tweets: '15.6K' },
  { hashtag: '#القهوة_العربية', tweets: '8.9K' },
  { hashtag: '#المغرب', tweets: '22.1K' },
  { hashtag: '#لبنان', tweets: '18.7K' }
];

export default function TwitterPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Title */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">تويتر عربي</h1>
          <p className="text-gray-600 text-center">تابع أحدث التغريدات والنقاشات في العالم العربي</p>
        </section>

        <div className="flex gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {/* Recommended Users */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">حسابات مقترحة</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendedUsers.map((user) => (
                  <div key={user.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <img 
                          src={user.avatar} 
                          alt={user.name}
                          className="w-12 h-12 rounded-full mr-3"
                        />
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-semibold text-gray-900 ml-1">{user.name}</h3>
                            {user.isVerified && (
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{user.username}</p>
                        </div>
                      </div>
                      <button className="bg-black text-white px-4 py-1 rounded-full text-sm hover:bg-gray-800 transition-colors">
                        متابعة
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{user.bio}</p>
                    <p className="text-xs text-gray-500">{user.followers} متابع</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Trending Tweets */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">التغريدات الرائجة</h2>
              <div className="space-y-6">
                {trendingTweets.map((tweet) => (
                  <div key={tweet.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start mb-4">
                      <img 
                        src={tweet.user.avatar} 
                        alt={tweet.user.name}
                        className="w-12 h-12 rounded-full mr-3"
                      />
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <h3 className="font-semibold text-gray-900 ml-2">{tweet.user.name}</h3>
                          {tweet.user.isVerified && (
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center ml-1">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                          <span className="text-sm text-gray-500 ml-2">{tweet.user.username}</span>
                          <span className="text-sm text-gray-500">• {tweet.timestamp}</span>
                        </div>
                        <p className="text-gray-900 mb-3 leading-relaxed">{tweet.content}</p>
                        {tweet.image && (
                          <img 
                            src={tweet.image} 
                            alt="تغريدة"
                            className="w-full max-w-md h-48 object-cover rounded-lg mb-3"
                          />
                        )}
                        <div className="flex items-center space-x-6 space-x-reverse text-gray-500">
                          <button className="flex items-center hover:text-blue-500 transition-colors">
                            <MessageCircle className="h-5 w-5 ml-2" />
                            <span className="text-sm">{tweet.replies}</span>
                          </button>
                          <button className="flex items-center hover:text-green-500 transition-colors">
                            <Repeat className="h-5 w-5 ml-2" />
                            <span className="text-sm">{tweet.retweets}</span>
                          </button>
                          <button className="flex items-center hover:text-red-500 transition-colors">
                            <Heart className="h-5 w-5 ml-2" />
                            <span className="text-sm">{tweet.likes}</span>
                          </button>
                          <button className="hover:text-blue-500 transition-colors">
                            <Share className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Trending Hashtags Sidebar */}
          <div className="w-80">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <div className="flex items-center mb-4">
                <TrendingUp className="h-5 w-5 text-[#EC4E20] ml-2" />
                <h3 className="text-lg font-semibold text-gray-900">الهاشتاجات الرائجة</h3>
              </div>
              <div className="space-y-3">
                {trendingHashtags.map((item, index) => (
                  <div key={index} className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2 cursor-pointer">
                    <div className="flex items-center">
                      <Hash className="h-4 w-4 text-[#EC4E20] ml-2" />
                      <span className="font-medium text-gray-900">{item.hashtag}</span>
                    </div>
                    <span className="text-sm text-gray-500">{item.tweets} تغريدة</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">روج لعلامتك التجارية!</h3>
                <p className="text-sm opacity-90">
                  وصل إلى ملايين المستخدمين العرب على تويتر
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-xs">دعم</div>
                </div>
                <button className="bg-white text-blue-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  ابدأ الإعلان
                </button>
              </div>
            </div>
            
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
            <div className="absolute -left-2 -top-2 w-10 h-10 bg-white bg-opacity-10 rounded-full animate-ping"></div>
            <div className="absolute top-1/2 right-1/4 w-4 h-4 bg-yellow-400 bg-opacity-50 rounded-full animate-pulse"></div>
          </div>
        </section>

      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}