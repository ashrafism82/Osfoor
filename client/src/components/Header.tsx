import { useState } from "react";
import { Search, Menu, ChevronDown, ChevronRight, Globe, X, Sun, Moon } from "lucide-react";
import { SiX, SiYoutube } from "react-icons/si";
import { trackEvent } from "@/lib/analytics";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";

interface NavigationItem {
  id: number;
  name: string;
  nameAr: string;
  nameEn?: string | null;
  type: string;
  slug: string;
  path?: string | null;
  parentId?: number | null;
  sortOrder: number;
  isActive: boolean;
  isCollapsible: boolean;
  showInHeader: boolean;
  showInMobile: boolean;
  openInNewTab: boolean;
  children?: NavigationItem[];
}

interface HeaderProps {
  // No authentication props needed
}

export function Header({}: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMobileMenus, setExpandedMobileMenus] = useState<Set<number>>(new Set());
  const { theme, setTheme, actualTheme } = useTheme();

  // Fetch navigation items from the pages management system
  const { data: navigationItems = [], isLoading } = useQuery<NavigationItem[]>({
    queryKey: ['/api/navigation/tree'],
    staleTime: 30000,
  });

  const toggleMobileMenu = (menuId: number) => {
    setExpandedMobileMenus(prev => {
      const newSet = new Set(prev);
      if (newSet.has(menuId)) {
        newSet.delete(menuId);
      } else {
        newSet.add(menuId);
      }
      return newSet;
    });
  };



  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      trackEvent('search_submit', 'search', searchQuery.trim());
      // Navigate to search results page
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <a href="/" onClick={() => trackEvent('navigation_click', 'header', 'logo')}>
              <img src="/osfoor.png" alt="عصفور" className="h-8 w-auto cursor-pointer" />
            </a>
          </div>

          {/* Mobile menu button and theme toggle - positioned on right for RTL */}
          <div className="md:hidden flex items-center space-x-2 space-x-reverse">
            {/* Theme Toggle for Mobile */}
            <button
              onClick={() => {
                const nextTheme = actualTheme === 'light' ? 'dark' : 'light';
                setTheme(nextTheme);
                trackEvent('theme_toggle', 'mobile_header', nextTheme);
              }}
              className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
              title={actualTheme === 'light' ? 'تبديل إلى الوضع الليلي' : 'تبديل إلى الوضع النهاري'}
            >
              {actualTheme === 'light' ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </button>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Dynamic Navigation */}
          <nav className="hidden md:flex space-x-6 space-x-reverse">
            {!isLoading && navigationItems
              .filter(item => item.isActive && item.showInHeader && !item.parentId)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map(item => {
                if (item.type === 'dropdown') {
                  const children = navigationItems.filter(child => 
                    child.parentId === item.id && child.isActive && child.showInHeader
                  ).sort((a, b) => a.sortOrder - b.sortOrder);
                  

                  
                  return (
                    <div key={item.id} className="relative group">
                      <button className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium flex items-center">
                        {item.nameAr === 'الدول' ? <Globe className="h-4 w-4 mr-2" /> : null}
                        {item.nameAr}
                        <ChevronDown className="mr-1 h-4 w-4" />
                      </button>
                      
                      <div className={`absolute left-0 mt-2 ${item.nameAr === 'الدول' ? 'w-80' : 'w-48'} bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200`}>
                        {children.length === 0 ? (
                          <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">لا توجد عناصر</div>
                        ) : item.nameAr === 'الدول' ? (
                          <div className="grid grid-cols-2 gap-1 px-2">
                            {children.map(child => (
                              <a 
                                key={child.id}
                                href={child.path || '#'} 
                                onClick={() => trackEvent('navigation_click', 'header', child.slug)}
                                className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md"
                                target={child.openInNewTab ? '_blank' : undefined}
                                rel={child.openInNewTab ? 'noopener noreferrer' : undefined}
                              >
                                {child.nameAr}
                              </a>
                            ))}
                          </div>
                        ) : (
                          children.map(child => (
                            <a 
                              key={child.id}
                              href={child.path || '#'} 
                              onClick={() => trackEvent('navigation_click', 'header', child.slug)}
                              className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100 dark:hover:bg-gray-700"
                              target={child.openInNewTab ? '_blank' : undefined}
                              rel={child.openInNewTab ? 'noopener noreferrer' : undefined}
                            >
                              {child.nameAr}
                            </a>
                          ))
                        )}
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <a 
                      key={item.id}
                      href={item.path || '#'} 
                      onClick={() => trackEvent('navigation_click', 'header', item.slug)}
                      className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium flex items-center"
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                    >
                      {/* Special icons for YouTube and Twitter */}
                      {item.slug === 'youtube' && <SiYoutube className="h-4 w-4 mr-1" />}
                      {item.slug === 'twitter' && <SiX className="h-4 w-4 mr-1" />}
                      
                      {/* Show text only for items that don't have special icons */}
                      {item.slug !== 'youtube' && item.slug !== 'twitter' && item.nameAr}
                      
                      {/* For YouTube and Twitter, show icons only, no text */}
                      {(item.slug === 'youtube' || item.slug === 'twitter') && (
                        <span className="sr-only">{item.nameAr}</span>
                      )}
                    </a>
                  );
                }
              })
            }
          </nav>

          {/* Right side controls */}
          <div className="hidden md:flex items-center space-x-4 space-x-reverse">
            {/* Search */}
            <div className="relative">
              {!isSearchOpen ? (
                <button 
                  onClick={() => {
                    setIsSearchOpen(true);
                    trackEvent('search_open', 'header', 'search_button');
                  }}
                  className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                >
                  <Search className="h-5 w-5" />
                </button>
              ) : (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setIsSearchOpen(false)}>
                  <div className="bg-white dark:bg-gray-800 w-full max-w-2xl mx-auto mt-20 rounded-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <form onSubmit={handleSearch} className="relative">
                        <input 
                          type="text" 
                          placeholder="البحث عن أخبار، مقالات، فعاليات..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full p-3 pr-10 text-right border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent dark:bg-gray-700 dark:text-white"
                          autoFocus
                        />
                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      </form>
                      <button
                        onClick={() => setIsSearchOpen(false)}
                        className="absolute top-2 left-2 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => {
                const nextTheme = actualTheme === 'light' ? 'dark' : 'light';
                setTheme(nextTheme);
                trackEvent('theme_toggle', 'header', nextTheme);
              }}
              className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
              title={actualTheme === 'light' ? 'تبديل إلى الوضع الليلي' : 'تبديل إلى الوضع النهاري'}
            >
              {actualTheme === 'light' ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {!isLoading && navigationItems
                .filter(item => item.isActive && item.showInMobile && !item.parentId)
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map(item => {
                  if (item.type === 'dropdown') {
                    const children = navigationItems.filter(child => 
                      child.parentId === item.id && child.isActive
                    ).sort((a, b) => a.sortOrder - b.sortOrder);
                    
                    const isExpanded = expandedMobileMenus.has(item.id);
                    
                    return (
                      <div key={item.id} className="space-y-1">
                        <button
                          onClick={() => toggleMobileMenu(item.id)}
                          className="w-full text-left text-[#EC4E20] px-3 py-2 text-base font-medium border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
                        >
                          <span>{item.nameAr}</span>
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                        {isExpanded && children.map(child => (
                          <a
                            key={child.id}
                            href={child.path || '#'}
                            onClick={() => {
                              trackEvent('navigation_click', 'mobile_header', child.slug);
                              setIsMobileMenuOpen(false);
                            }}
                            className="text-[#EC4E20] hover:text-[#FF9505] block px-6 py-2 text-base font-medium"
                            target={child.openInNewTab ? '_blank' : undefined}
                            rel={child.openInNewTab ? 'noopener noreferrer' : undefined}
                          >
                            {child.nameAr}
                          </a>
                        ))}
                      </div>
                    );
                  } else {
                    return (
                      <a
                        key={item.id}
                        href={item.path || '#'}
                        onClick={() => {
                          trackEvent('navigation_click', 'mobile_header', item.slug);
                          setIsMobileMenuOpen(false);
                        }}
                        className="text-[#EC4E20] hover:text-[#FF9505] block px-3 py-2 text-base font-medium flex items-center"
                        target={item.openInNewTab ? '_blank' : undefined}
                        rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                      >
                        {/* Special icons for YouTube and Twitter in mobile */}
                        {item.slug === 'youtube' && <SiYoutube className="h-4 w-4" />}
                        {item.slug === 'twitter' && <SiX className="h-4 w-4" />}
                        
                        {/* Show text for all items in mobile menu except YouTube and Twitter */}
                        {item.slug !== 'youtube' && item.slug !== 'twitter' && item.nameAr}
                      </a>
                    );
                  }
                })
              }
            </div>
          </div>
        )}
      </div>
    </header>
  );
}