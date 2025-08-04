import React from 'react';
import InteractiveTimelineVisualization from '../components/InteractiveTimelineVisualization';

const TimelineVisualizationPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            الجدول الزمني التفاعلي
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            استكشف المحتوى والاتجاهات عبر الزمن باستخدام التصور التفاعلي متعدد اللغات
          </p>
        </div>
        
        <InteractiveTimelineVisualization />
      </div>
    </div>
  );
};

export default TimelineVisualizationPage;