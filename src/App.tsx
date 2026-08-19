import { Route, Switch } from 'wouter';
import { AudioPlayerProvider } from './components/AudioPlayer';
import { ThemeManager } from './components/ThemeManager';
import { HomePage } from './pages/HomePage';
import { AlbumPage } from './pages/AlbumPage';
import { ArtistPage } from './pages/ArtistPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrackPage } from './pages/TrackPage';
import { HistoryPage } from './pages/HistoryPage';
import { PlaylistPage } from './pages/PlaylistPage';
import { PlaylistsPage } from './pages/PlaylistsPage';

export default function App() {
  return (
    <AudioPlayerProvider>
      <ThemeManager />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/favorites" component={FavoritesPage} />
        <Route path="/playlists" component={PlaylistsPage} />
        <Route path="/playlists/:id" component={PlaylistPage} />
        <Route path="/history" component={HistoryPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route path="/artist/:id" component={ArtistPage} />
        <Route path="/album/:id" component={AlbumPage} />
        <Route path="/track/:id" component={TrackPage} />
        <Route component={NotFoundPage} />
      </Switch>
    </AudioPlayerProvider>
  );
}
