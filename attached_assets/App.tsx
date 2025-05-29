import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { CategoryColumns } from './components/CategoryColumns';
import { CountryCards } from './components/CountryCards';
import { Footer } from './components/Footer';
import { SignInModal } from './components/SignInModal';
import { PersonalizedNews } from './components/PersonalizedNews';
import { CategoryPage } from './components/CategoryPage';
import { UserProfilePage } from './components/UserProfilePage';
import { CountryPage } from './components/CountryPage';
import { TermsOfService } from './components/TermsOfService';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { ContactUs } from './components/ContactUs';
import { ReligionPage } from './components/pages/ReligionPage';
import { SciencePage } from './components/pages/SciencePage';
import { HealthPage } from './components/pages/HealthPage';
import { CulturePage } from './components/pages/CulturePage';
import { YoutubePage } from './components/pages/YoutubePage';
import { TwitterPage } from './components/pages/TwitterPage';
export function App() {
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  // Listen for category selection events from footer
  useEffect(() => {
    const handleCategorySelect = (event: CustomEvent) => {
      setSelectedCategory(event.detail);
      setShowTerms(false);
      setShowPrivacy(false);
      setShowContact(false);
      setShowProfile(false);
      setSelectedCountry(null);
    };
    const handleNavigateToContact = () => {
      setShowContact(true);
      setShowTerms(false);
      setShowPrivacy(false);
      setShowProfile(false);
      setSelectedCategory(null);
      setSelectedCountry(null);
    };
    window.addEventListener('selectCategory' as any, handleCategorySelect as EventListener);
    window.addEventListener('navigateToContact' as any, handleNavigateToContact as EventListener);
    return () => {
      window.removeEventListener('selectCategory' as any, handleCategorySelect as EventListener);
      window.removeEventListener('navigateToContact' as any, handleNavigateToContact as EventListener);
    };
  }, []);
  const renderMainContent = () => {
    if (showTerms) {
      return <TermsOfService />;
    }
    if (showPrivacy) {
      return <PrivacyPolicy />;
    }
    if (showContact) {
      return <ContactUs />;
    }
    if (showProfile && isAuthenticated) {
      return <UserProfilePage />;
    }
    if (selectedCountry) {
      return <CountryPage countryId={selectedCountry} />;
    }
    if (selectedCategory) {
      switch (selectedCategory) {
        case 'دين':
          return <ReligionPage />;
        case 'علوم':
          return <SciencePage />;
        case 'صحة':
          return <HealthPage />;
        case 'ثقافة':
          return <CulturePage />;
        case 'يوتيوب':
          return <YoutubePage />;
        case 'تويتر':
          return <TwitterPage />;
        default:
          return <CategoryPage category={selectedCategory} />;
      }
    }
    return isAuthenticated ? <PersonalizedNews /> : <CategoryColumns />;
  };
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setShowTerms(false);
    setShowPrivacy(false);
    setShowContact(false);
    setShowProfile(false);
    setSelectedCountry(null);
  };
  return <div className="flex flex-col min-h-screen bg-gray-100 w-full" dir="rtl">
      <Header onSignInClick={() => setShowSignInModal(true)} onCategorySelect={handleCategorySelect} onCountrySelect={country => {
      setSelectedCountry(country);
      setSelectedCategory(null);
      setShowTerms(false);
      setShowPrivacy(false);
      setShowContact(false);
      setShowProfile(false);
    }} onProfileClick={() => {
      setShowProfile(true);
      setSelectedCategory(null);
      setSelectedCountry(null);
      setShowTerms(false);
      setShowPrivacy(false);
      setShowContact(false);
    }} isAuthenticated={isAuthenticated} />
      <main className="flex-grow w-full">{renderMainContent()}</main>
      <Footer onTermsClick={() => {
      setShowTerms(true);
      setShowPrivacy(false);
      setShowContact(false);
      setShowProfile(false);
      setSelectedCategory(null);
      setSelectedCountry(null);
    }} onPrivacyClick={() => {
      setShowPrivacy(true);
      setShowTerms(false);
      setShowContact(false);
      setShowProfile(false);
      setSelectedCategory(null);
      setSelectedCountry(null);
    }} onContactClick={() => {
      setShowContact(true);
      setShowTerms(false);
      setShowPrivacy(false);
      setShowProfile(false);
      setSelectedCategory(null);
      setSelectedCountry(null);
    }} />
      {showSignInModal && <SignInModal onClose={() => setShowSignInModal(false)} onSuccess={() => {
      setShowSignInModal(false);
      setIsAuthenticated(true);
    }} />}
    </div>;
}