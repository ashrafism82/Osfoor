import React from 'react';
import { MessageCircle, Heart, Repeat2, Share } from 'lucide-react';
const trendingTopics = [{
  id: 1,
  name: '#العرب_يبدعون',
  tweetsCount: '50K تغريدة'
}, {
  id: 2,
  name: '#البيئة_العربية',
  tweetsCount: '35K تغريدة'
}
// Add more trending topics...
];
const featuredTweets = [{
  id: 1,
  author: 'ArabCreators',
  authorName: 'مبدعون عرب',
  profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop',
  text: 'نحو مستقبل مشرق بسواعد شبابنا العربي 🌟 #العرب_يبدعون',
  engagement: {
    replies: '1.2K',
    retweets: '3.5K',
    likes: '15K'
  },
  time: 'قبل 2 ساعة'
}, {
  id: 2,
  author: 'GreenArabia',
  authorName: 'البيئة العربية',
  profileImage: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=50&h=50&fit=crop',
  text: 'معاً نحو بيئة أنظف 🌱 كل عمل صغير يصنع فرقاً كبيراً #البيئة_العربية',
  engagement: {
    replies: '800',
    retweets: '2.1K',
    likes: '12K'
  },
  time: 'قبل 3 ساعات'
}
// Add more tweets...
];
export const TwitterPage = () => {
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#EC4E20] mb-2">تويتر</h1>
        <p className="text-gray-600">أبرز التغريدات والمواضيع المتداولة</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trending Topics */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              المواضيع المتداولة
            </h2>
            <div className="space-y-4">
              {trendingTopics.map(topic => <div key={topic.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <a href="#" className="block hover:bg-gray-50 rounded-md transition-colors p-2">
                    <h3 className="font-medium text-[#EC4E20]">{topic.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {topic.tweetsCount}
                    </p>
                  </a>
                </div>)}
            </div>
          </div>
        </div>
        {/* Featured Tweets */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {featuredTweets.map(tweet => <div key={tweet.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start">
                  <img src={tweet.profileImage} alt={tweet.author} className="w-12 h-12 rounded-full" />
                  <div className="mr-3 flex-1">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-900">
                        {tweet.authorName}
                      </span>
                      <span className="text-gray-500 text-sm mr-2">
                        @{tweet.author}
                      </span>
                      <span className="text-gray-500 text-sm mr-2">•</span>
                      <span className="text-gray-500 text-sm">
                        {tweet.time}
                      </span>
                    </div>
                    <p className="mt-2 text-gray-600">{tweet.text}</p>
                    <div className="flex items-center justify-between mt-4 text-gray-500">
                      <button className="flex items-center hover:text-[#EC4E20]">
                        <MessageCircle className="h-5 w-5" />
                        <span className="mr-2">{tweet.engagement.replies}</span>
                      </button>
                      <button className="flex items-center hover:text-green-600">
                        <Repeat2 className="h-5 w-5" />
                        <span className="mr-2">
                          {tweet.engagement.retweets}
                        </span>
                      </button>
                      <button className="flex items-center hover:text-red-600">
                        <Heart className="h-5 w-5" />
                        <span className="mr-2">{tweet.engagement.likes}</span>
                      </button>
                      <button className="flex items-center hover:text-[#EC4E20]">
                        <Share className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>)}
          </div>
        </div>
      </div>
    </div>;
};