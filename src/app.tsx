import React from 'react';
import { App, ZMPRouter, SnackbarProvider, AnimationRoutes, Route } from 'zmp-ui';

import BottomNav from '@/components/BottomNav';
import ComingSoon from '@/components/ComingSoon';
import IndexPage from '@/pages/index/index';

import QuizIndexPage from '@/pages/quiz/index';
import QuizTakePage from '@/pages/quiz/take';
import QuizResultPage from '@/pages/quiz/result';
import DvcPage from '@/pages/dvc/index';
import IhanoiPage from '@/pages/ihanoi/index';
import VneidPage from '@/pages/vneid/index';
import TtdtPage from '@/pages/ttdt/index';
import FeedbackIndexPage from '@/pages/feedback/index';
import FeedbackCreatePage from '@/pages/feedback/create';
import FeedbackDetailPage from '@/pages/feedback/detail';
import ReviewPage from '@/pages/feedback/review';
import BookingIndexPage from '@/pages/booking/index';
import BookingCreatePage from '@/pages/booking/create';
import HeritageIndexPage from '@/pages/heritage/index';
import HeritageDetailPage from '@/pages/heritage/detail';
import EventsIndexPage from '@/pages/events/index';
import EventsDetailPage from '@/pages/events/detail';
import SummaryPage from '@/pages/summary';
import ProfilePage from '@/pages/profile';
import NewsDetailPage from '@/pages/news/detail';
import NewsIndexPage from '@/pages/news';
import WardIntroductionPage from '@/pages/ward-introduction';

const MyApp: React.FC = () => {
  return (
    <App>
      <SnackbarProvider>
        <ZMPRouter>
          <AnimationRoutes>
            <Route path="/" element={<IndexPage />} />
            <Route path="/feedback" element={<FeedbackIndexPage />} />
            <Route path="/feedback-create" element={<FeedbackCreatePage />} />
            <Route path="/feedback-detail" element={<FeedbackDetailPage />} />
            <Route path="/booking" element={<BookingIndexPage />} />
            <Route path="/booking-create" element={<BookingCreatePage />} />
            <Route path="/heritage" element={<HeritageIndexPage />} />
            <Route path="/heritage-detail" element={<HeritageDetailPage />} />

            <Route path="/rating" element={<ReviewPage />} />
            <Route path="/events" element={<EventsIndexPage />} />
            <Route path="/events-detail" element={<EventsDetailPage />} />
            <Route path="/news-detail" element={<NewsDetailPage />} />
            <Route path="/news" element={<NewsIndexPage />} />
            <Route path="/education" element={<ComingSoon title="Giáo dục" />} />
            <Route path="/planning" element={<ComingSoon title="Quy hoạch" />} />
            <Route path="/services" element={<ComingSoon title="Dịch vụ đời sống" />} />
            <Route path="/social-security" element={<ComingSoon title="An sinh xã hội" />} />
            <Route path="/health" element={<ComingSoon title="Y tế" />} />
            <Route path="/summary" element={<SummaryPage />} />
            <Route path="/ward-introduction" element={<WardIntroductionPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            <Route path="/quiz" element={<QuizIndexPage />} />
            <Route path="/quiz-take" element={<QuizTakePage />} />
            <Route path="/quiz-result" element={<QuizResultPage />} />
            <Route path="/dvc" element={<DvcPage />} />
            <Route path="/ihanoi" element={<IhanoiPage />} />
            <Route path="/vneid" element={<VneidPage />} />
            <Route path="/ttdt" element={<TtdtPage />} />

            <Route path="*" element={<ComingSoon title="Đang phát triển" />} />
          </AnimationRoutes>
          <BottomNav />
        </ZMPRouter>
      </SnackbarProvider>
    </App>
  );
};

export default MyApp;
