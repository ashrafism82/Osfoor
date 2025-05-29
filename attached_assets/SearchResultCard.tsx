import React from 'react';
import { Clock, Eye, PlayCircle } from 'lucide-react';
interface SearchResult {
  id: number;
  type: 'news' | 'video' | 'article';
  title: string;
  excerpt: string;
  source: string;
  date: string;
  category: string;
  image?: string;
  thumbnail?: string;
  views?: string;
  duration?: string;
  readTime?: string;
}
interface SearchResultCardProps {
  result: SearchResult;
}
export const SearchResultCard: React.FC<SearchResultCardProps> = ({
  result
}) => {
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'news':
        return 'خبر';
      case 'video':
        return 'فيديو';
      case 'article':
        return 'مقال';
      default:
        return type;
    }
  };
  return <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="flex">
        {/* Thumbnail */}
        {(result.image || result.thumbnail) && <div className="relative w-48 flex-shrink-0">
            <img src={result.image || result.thumbnail} alt={result.title} className="w-full h-full object-cover" />
            {result.type === 'video' && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                <PlayCircle className="h-12 w-12 text-white opacity-80" />
              </div>}
          </div>}
        {/* Content */}
        <div className="flex-1 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 text-xs rounded-full ${result.type === 'news' ? 'bg-red-100 text-red-800' : result.type === 'video' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
              {getTypeLabel(result.type)}
            </span>
            <span className="text-sm text-gray-600">{result.category}</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {result.title}
          </h3>
          <p className="text-gray-600 text-sm mb-4">{result.excerpt}</p>
          <div className="flex items-center text-sm text-gray-500 gap-4">
            <span>{result.source}</span>
            <span>•</span>
            <span>{result.date}</span>
            {result.duration && <>
                <span>•</span>
                <span className="flex items-center">
                  <Clock className="h-4 w-4 ml-1" />
                  {result.duration}
                </span>
              </>}
            {result.views && <>
                <span>•</span>
                <span className="flex items-center">
                  <Eye className="h-4 w-4 ml-1" />
                  {result.views}
                </span>
              </>}
            {result.readTime && <>
                <span>•</span>
                <span className="flex items-center">
                  <Clock className="h-4 w-4 ml-1" />
                  {result.readTime}
                </span>
              </>}
          </div>
        </div>
      </div>
    </div>;
};