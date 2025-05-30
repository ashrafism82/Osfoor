import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
import { useState } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Edit3, 
  Save, 
  Camera,
  Eye,
  Heart,
  BookOpen,
  Clock,
  Settings,
  Shield,
  Bell,
  Newspaper
} from "lucide-react";

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  joinDate: string;
  avatar: string;
  bio: string;
  interests: string[];
  readingTime: string;
  articlesRead: number;
  savedArticles: number;
  followedTopics: number;
}

export default function ProfilePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'أحمد محمد علي',
    email: 'ahmed.mohamed@example.com',
    phone: '+966501234567',
    location: 'الرياض، المملكة العربية السعودية',
    joinDate: '2023-01-15',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    bio: 'صحفي ومهتم بالشؤون السياسية والاقتصادية. أحب متابعة الأخبار العالمية والمحلية وتحليل الأحداث الجارية.',
    interests: ['سياسة', 'اقتصاد', 'تكنولوجيا', 'رياضة', 'ثقافة'],
    readingTime: '2.5 ساعة يومياً',
    articlesRead: 1247,
    savedArticles: 89,
    followedTopics: 12
  });

  const [editForm, setEditForm] = useState(profile);

  const handleSave = () => {
    setProfile(editForm);
    setIsEditing(false);
    // Here you would save to backend
    console.log('Saving profile:', editForm);
  };

  const handleCancel = () => {
    setEditForm(profile);
    setIsEditing(false);
  };

  const recentActivity = [
    { type: 'read', title: 'تطورات الوضع الاقتصادي في المنطقة', time: 'منذ ساعتين', category: 'اقتصاد' },
    { type: 'saved', title: 'الذكاء الاصطناعي في التعليم', time: 'منذ 4 ساعات', category: 'تكنولوجيا' },
    { type: 'read', title: 'نتائج المباريات الأوروبية', time: 'أمس', category: 'رياضة' },
    { type: 'saved', title: 'معرض الفن المعاصر في دبي', time: 'أمس', category: 'ثقافة' }
  ];

  const savedArticles = [
    { title: 'مستقبل الطاقة المتجددة في السعودية', source: 'الاقتصادية', date: '2024-01-20', category: 'اقتصاد' },
    { title: 'تطوير الذكاء الاصطناعي في الجامعات', source: 'التقنية', date: '2024-01-18', category: 'تكنولوجيا' },
    { title: 'البطولة العربية لكرة القدم', source: 'الرياضة', date: '2024-01-15', category: 'رياضة' }
  ];

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar and Basic Info */}
            <div className="flex flex-col items-center md:items-start">
              <div className="relative">
                <img 
                  src={profile.avatar} 
                  alt="الصورة الشخصية"
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                />
                <button className="absolute bottom-2 left-2 bg-[#EC4E20] text-white p-2 rounded-full hover:bg-[#FF9505] transition-colors">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              
              <div className="text-center md:text-right mt-4">
                <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                <p className="text-gray-600 flex items-center justify-center md:justify-start mt-1">
                  <MapPin className="h-4 w-4 ml-1" />
                  {profile.location}
                </p>
                <p className="text-gray-500 flex items-center justify-center md:justify-start mt-1">
                  <Calendar className="h-4 w-4 ml-1" />
                  عضو منذ {new Date(profile.joinDate).toLocaleDateString('ar-SA')}
                </p>
              </div>
            </div>

            {/* Profile Details */}
            <div className="flex-1">
              {!isEditing ? (
                <>
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">نبذة شخصية</h2>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="flex items-center text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                    >
                      <Edit3 className="h-4 w-4 ml-1" />
                      تعديل
                    </button>
                  </div>
                  
                  <p className="text-gray-700 mb-6 leading-relaxed">{profile.bio}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-gray-400 ml-3" />
                      <span className="text-gray-700">{profile.email}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-5 w-5 text-gray-400 ml-3" />
                      <span className="text-gray-700">{profile.phone}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">الاهتمامات</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.interests.map((interest, index) => (
                        <span key={index} className="bg-[#EC4E20] text-white px-3 py-1 rounded-full text-sm">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">تعديل الملف الشخصي</h2>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                    <input 
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                    <input 
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      dir="ltr"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                    <input 
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      dir="ltr"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الموقع</label>
                    <input 
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">النبذة الشخصية</label>
                    <textarea 
                      value={editForm.bio}
                      onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button 
                      onClick={handleSave}
                      className="bg-[#EC4E20] text-white px-4 py-2 rounded-md hover:bg-[#FF9505] transition-colors flex items-center"
                    >
                      <Save className="h-4 w-4 ml-2" />
                      حفظ
                    </button>
                    <button 
                      onClick={handleCancel}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <BookOpen className="h-8 w-8 text-[#EC4E20] mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{profile.articlesRead}</div>
                <div className="text-sm text-gray-600">مقال مقروء</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <Heart className="h-8 w-8 text-[#EC4E20] mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{profile.savedArticles}</div>
                <div className="text-sm text-gray-600">مقال محفوظ</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <Eye className="h-8 w-8 text-[#EC4E20] mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{profile.followedTopics}</div>
                <div className="text-sm text-gray-600">موضوع متابع</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <Clock className="h-8 w-8 text-[#EC4E20] mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900">{profile.readingTime}</div>
                <div className="text-sm text-gray-600">وقت القراءة</div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">النشاط الأخير</h3>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full ml-3 ${
                        activity.type === 'read' ? 'bg-blue-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{activity.title}</h4>
                        <p className="text-xs text-gray-500">{activity.category} • {activity.time}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      activity.type === 'read' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {activity.type === 'read' ? 'قراءة' : 'حفظ'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">إجراءات سريعة</h3>
              <div className="space-y-3">
                <a 
                  href="/dashboard" 
                  className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Newspaper className="h-5 w-5 text-gray-400 ml-3" />
                  <span className="text-sm text-gray-700">الأخبار الشخصية</span>
                </a>
                <a 
                  href="/settings" 
                  className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Settings className="h-5 w-5 text-gray-400 ml-3" />
                  <span className="text-sm text-gray-700">إعدادات الحساب</span>
                </a>
                <a 
                  href="/dashboard" 
                  className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <BookOpen className="h-5 w-5 text-gray-400 ml-3" />
                  <span className="text-sm text-gray-700">لوحة التحكم</span>
                </a>
                <button className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-right">
                  <Shield className="h-5 w-5 text-gray-400 ml-3" />
                  <span className="text-sm text-gray-700">الخصوصية والأمان</span>
                </button>
                <button className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-right">
                  <Bell className="h-5 w-5 text-gray-400 ml-3" />
                  <span className="text-sm text-gray-700">إعدادات الإشعارات</span>
                </button>
              </div>
            </div>

            {/* Saved Articles */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">المقالات المحفوظة</h3>
              <div className="space-y-3">
                {savedArticles.slice(0, 3).map((article, index) => (
                  <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <h4 className="text-sm font-medium text-gray-900 mb-1">{article.title}</h4>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{article.source}</span>
                      <span className="text-xs bg-[#EC4E20] text-white px-2 py-1 rounded-full">
                        {article.category}
                      </span>
                    </div>
                  </div>
                ))}
                <button className="text-[#EC4E20] hover:text-[#FF9505] text-sm font-medium w-full text-center pt-2">
                  عرض جميع المحفوظات →
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
      <SignInModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}