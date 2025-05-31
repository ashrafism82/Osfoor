import { AdminDashboard } from "../../components/admin/AdminDashboard";
import { Search, Filter, Plus, Edit, Trash2, ExternalLink, Calendar, Tag, MessageCircle, Heart, Repeat2 } from "lucide-react";
import { useState } from "react";

export default function TwitterManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedTweets, setSelectedTweets] = useState<number[]>([]);

  // Button handlers
  const handleEditTweet = (tweetId: number) => {
    console.log('تعديل إعدادات التغريدة:', tweetId);
  };

  const handleDeleteTweet = (tweetId: number) => {
    if (confirm('هل تريد إزالة هذه التغريدة من التجميع؟')) {
      console.log('إزالة التغريدة:', tweetId);
    }
  };

  const handleSelectAll = () => {
    if (selectedTweets.length === aggregatedTweets.length) {
      setSelectedTweets([]);
    } else {
      setSelectedTweets(aggregatedTweets.map(tweet => tweet.id));
    }
  };

  const aggregatedTweets = [
    {
      id: 1,
      content: "عاجل: تطورات مهمة في قطاع التكنولوجيا المالية بالمنطقة العربية تشهد نمواً متسارعاً مع إطلاق منصات جديدة للدفع الرقمي",
      category: "تكنولوجيا",
      account: "@TechNewsArabic",
      accountName: "أخبار التكنولوجيا العربية",
      profileUrl: "https://twitter.com/TechNewsArabic",
      status: "تم التجميع",
      publishDate: "20/01/2024",
      likes: "2.5K",
      retweets: "1.2K",
      replies: "340",
      originalLink: "https://twitter.com/TechNewsArabic/status/1234567890",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 2,
      content: "🏆 انتهت مباراة كأس العرب بنتيجة مثيرة! الأهداف والأحداث المثيرة التي شهدتها المباراة النهائية #كأس_العرب #كرة_القدم",
      category: "رياضة",
      account: "@ArabSportsNews",
      accountName: "الأخبار الرياضية العربية",
      profileUrl: "https://twitter.com/ArabSportsNews",
      status: "تم التجميع",
      publishDate: "19/01/2024",
      likes: "5.7K",
      retweets: "3.2K",
      replies: "890",
      originalLink: "https://twitter.com/ArabSportsNews/status/1234567891",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 3,
      content: "🔬 اكتشاف طبي جديد في علاج الأمراض المزمنة يبشر بالخير للمرضى في المنطقة العربية. الدراسة أجريت في مستشفى الملك فيصل التخصصي",
      category: "صحة",
      account: "@HealthNewsAR",
      accountName: "الأخبار الصحية العربية",
      profileUrl: "https://twitter.com/HealthNewsAR",
      status: "قيد المعالجة",
      publishDate: "18/01/2024",
      likes: "1.8K",
      retweets: "950",
      replies: "230",
      originalLink: "https://twitter.com/HealthNewsAR/status/1234567892",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616c9a2b2cc?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 4,
      content: "📈 أسواق الأسهم العربية تحقق مكاسب قوية اليوم مع ارتفاع مؤشرات البورصات الخليجية بنسب تتراوح بين 2-4% #الأسواق #الاستثمار",
      category: "أعمال",
      account: "@BusinessArabic",
      accountName: "الأعمال العربية",
      profileUrl: "https://twitter.com/BusinessArabic",
      status: "تم التجميع",
      publishDate: "17/01/2024",
      likes: "3.1K",
      retweets: "1.7K",
      replies: "420",
      originalLink: "https://twitter.com/BusinessArabic/status/1234567893",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face"
    },
    {
      id: 5,
      content: "🎨 معرض الفنون المعاصرة في دبي يفتتح أبوابه بمشاركة فنانين من جميع أنحاء العالم العربي. أعمال فنية رائعة تعكس الثقافة العربية الحديثة",
      category: "ثقافة",
      account: "@CultureArabic",
      accountName: "الثقافة العربية",
      profileUrl: "https://twitter.com/CultureArabic",
      status: "تم التجميع",
      publishDate: "16/01/2024",
      likes: "2.3K",
      retweets: "1.1K",
      replies: "180",
      originalLink: "https://twitter.com/CultureArabic/status/1234567894",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face"
    }
  ];

  const categories = ["all", "تكنولوجيا", "رياضة", "صحة", "أعمال", "ثقافة"];
  const statuses = ["all", "تم التجميع", "قيد المعالجة", "خطأ في التجميع"];

  const filteredTweets = aggregatedTweets.filter(tweet => {
    const matchesSearch = tweet.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tweet.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tweet.accountName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || tweet.category === filterCategory;
    const matchesStatus = filterStatus === "all" || tweet.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <AdminDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة محتوى تويتر</h1>
            <p className="text-sm text-gray-600 mt-1">التغريدات والحسابات المتداولة من تويتر مع روابط للمحتوى الأصلي</p>
          </div>
          <div className="flex space-x-3 space-x-reverse">
            <button className="bg-[#EC4E20] text-white px-4 py-2 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center">
              <Plus className="h-4 w-4 ml-2" />
              إضافة حساب جديد
            </button>
            <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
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
                placeholder="البحث في التغريدات والحسابات..."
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

        {/* Tweets List */}
        <div className="space-y-4">
          {filteredTweets.map((tweet) => (
            <div key={tweet.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4 space-x-reverse">
                <img 
                  src={tweet.avatar} 
                  alt={tweet.accountName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <a 
                        href={tweet.profileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="font-bold text-gray-900 hover:text-blue-600"
                      >
                        {tweet.accountName}
                      </a>
                      <span className="text-gray-500 text-sm">{tweet.account}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500 text-sm flex items-center">
                        <Calendar className="h-3 w-3 ml-1" />
                        {tweet.publishDate}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        tweet.status === 'تم التجميع' ? 'bg-green-100 text-green-800' :
                        tweet.status === 'قيد المعالجة' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {tweet.status}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center">
                        <Tag className="h-3 w-3 ml-1" />
                        {tweet.category}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-900 mb-4 leading-relaxed">
                    {tweet.content}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6 space-x-reverse text-gray-500">
                      <span className="flex items-center text-sm">
                        <MessageCircle className="h-4 w-4 ml-1" />
                        {tweet.replies}
                      </span>
                      <span className="flex items-center text-sm">
                        <Repeat2 className="h-4 w-4 ml-1" />
                        {tweet.retweets}
                      </span>
                      <span className="flex items-center text-sm">
                        <Heart className="h-4 w-4 ml-1" />
                        {tweet.likes}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <a 
                        href={tweet.originalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700"
                        title="عرض على تويتر"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button 
                        onClick={() => handleEditTweet(tweet.id)}
                        className="text-yellow-600 hover:text-yellow-800"
                        title="تعديل إعدادات التجميع"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteTweet(tweet.id)}
                        className="text-red-600 hover:text-red-800"
                        title="إزالة من التجميع"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
                checked={selectedTweets.length === aggregatedTweets.length}
                onChange={handleSelectAll}
              />
              <span className="text-sm text-gray-600">تحديد الكل</span>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <button 
                disabled={selectedTweets.length === 0}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
              >
                عرض المحدد
              </button>
              <button 
                disabled={selectedTweets.length === 0}
                className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 disabled:opacity-50"
              >
                إعادة تجميع المحدد
              </button>
              <button 
                disabled={selectedTweets.length === 0}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
              >
                إزالة المحدد
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboard>
  );
}