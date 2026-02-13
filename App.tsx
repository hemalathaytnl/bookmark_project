
import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { AuthView } from './components/AuthView';
import { Dashboard } from './components/Dashboard';
import { User, Bookmark, AppStatus } from './types';

// Real-time synchronization channel
const syncChannel = new BroadcastChannel('bookmark_sync');

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.UNAUTHENTICATED);
  const [user, setUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  // Mock persistence: Load from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('sb_user');
    const savedBookmarks = localStorage.getItem('sb_bookmarks');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setStatus(AppStatus.AUTHENTICATED);
    }

    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  // Real-time sync listener
  useEffect(() => {
    const handleSync = (event: MessageEvent) => {
      if (event.data.type === 'SYNC_BOOKMARKS') {
        const remoteBookmarks = JSON.parse(localStorage.getItem('sb_bookmarks') || '[]');
        setBookmarks(remoteBookmarks);
      }
    };

    syncChannel.addEventListener('message', handleSync);
    return () => syncChannel.removeEventListener('message', handleSync);
  }, []);

  const handleLogin = (mockUser: User) => {
    setStatus(AppStatus.AUTHENTICATING);
    setTimeout(() => {
      setUser(mockUser);
      localStorage.setItem('sb_user', JSON.stringify(mockUser));
      setStatus(AppStatus.AUTHENTICATED);
    }, 1000);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sb_user');
    setStatus(AppStatus.UNAUTHENTICATED);
  };

  const addBookmark = useCallback((bookmark: Bookmark) => {
    setBookmarks(prev => {
      const updated = [bookmark, ...prev];
      localStorage.setItem('sb_bookmarks', JSON.stringify(updated));
      syncChannel.postMessage({ type: 'SYNC_BOOKMARKS' });
      return updated;
    });
  }, []);

  const deleteBookmark = useCallback((id: string) => {
    setBookmarks(prev => {
      const updated = prev.filter(b => b.id !== id);
      localStorage.setItem('sb_bookmarks', JSON.stringify(updated));
      syncChannel.postMessage({ type: 'SYNC_BOOKMARKS' });
      return updated;
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={user} onLogout={handleLogout} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {status === AppStatus.UNAUTHENTICATED && (
          <AuthView onLogin={handleLogin} />
        )}
        
        {status === AppStatus.AUTHENTICATING && (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-slate-600 font-medium">Signing in with Google...</p>
          </div>
        )}
        
        {status === AppStatus.AUTHENTICATED && user && (
          <Dashboard 
            user={user} 
            bookmarks={bookmarks.filter(b => b.userId === user.id)}
            onAdd={addBookmark}
            onDelete={deleteBookmark}
          />
        )}
      </main>

      <footer className="py-6 border-t border-slate-200 text-center text-slate-400 text-sm">
        &copy; {new Date().getFullYear()} Smart Bookmark Manager. Built with Gemini.
      </footer>
    </div>
  );
};

export default App;
