import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Instagram, Music, Save, Loader, Eye, EyeOff } from 'lucide-react';

interface SocialFeedSetting {
  id: string;
  platform: 'instagram' | 'tiktok';
  profile_url: string;
  username: string;
  is_enabled: boolean;
  posts_count: number;
  last_synced?: string;
}

export default function SocialFeedManager() {
  const [settings, setSettings] = useState<SocialFeedSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('social_feed_settings')
        .select('*')
        .order('platform', { ascending: true });

      if (error) throw error;
      setSettings(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const extractUsername = (url: string): string => {
    const patterns = [
      /instagram\.com\/([^\/\?]+)/,
      /tiktok\.com\/@([^\/\?]+)/,
      /tiktok\.com\/([^\/\?]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1].replace('@', '');
      }
    }

    return url.replace(/[^a-zA-Z0-9_]/g, '');
  };

  const handleUrlChange = (platform: 'instagram' | 'tiktok', url: string) => {
    const username = extractUsername(url);
    setSettings(settings.map(s =>
      s.platform === platform
        ? { ...s, profile_url: url, username }
        : s
    ));
  };

  const handleToggleEnabled = async (platform: 'instagram' | 'tiktok') => {
    const setting = settings.find(s => s.platform === platform);
    if (!setting) return;

    try {
      const { error } = await supabase
        .from('social_feed_settings')
        .update({ is_enabled: !setting.is_enabled })
        .eq('platform', platform);

      if (error) throw error;

      setSettings(settings.map(s =>
        s.platform === platform
          ? { ...s, is_enabled: !s.is_enabled }
          : s
      ));

      setSuccess(`${platform} ${!setting.is_enabled ? 'ativado' : 'desativado'} com sucesso!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      for (const setting of settings) {
        const { error } = await supabase
          .from('social_feed_settings')
          .update({
            profile_url: setting.profile_url,
            username: setting.username,
            posts_count: setting.posts_count,
            updated_at: new Date().toISOString()
          })
          .eq('platform', setting.platform);

        if (error) throw error;
      }

      setSuccess('Configurações salvas com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const instagramSetting = settings.find(s => s.platform === 'instagram');
  const tiktokSetting = settings.find(s => s.platform === 'tiktok');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Gerenciar Feed Social</h2>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {instagramSetting && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-pink-500 to-orange-500 rounded-lg">
                  <Instagram className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Instagram</h3>
                  <p className="text-sm text-gray-500">Configure seu feed do Instagram</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleEnabled('instagram')}
                className={`p-2 rounded-lg transition ${
                  instagramSetting.is_enabled
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
              >
                {instagramSetting.is_enabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Perfil
                </label>
                <input
                  type="text"
                  value={instagramSetting.profile_url}
                  onChange={(e) => handleUrlChange('instagram', e.target.value)}
                  placeholder="https://instagram.com/seu_usuario"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Username detectado: @{instagramSetting.username}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Posts
                </label>
                <input
                  type="number"
                  value={instagramSetting.posts_count}
                  onChange={(e) => setSettings(settings.map(s =>
                    s.platform === 'instagram'
                      ? { ...s, posts_count: parseInt(e.target.value) || 12 }
                      : s
                  ))}
                  min="1"
                  max="30"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Status: <span className="font-medium">{instagramSetting.is_enabled ? 'Ativo' : 'Inativo'}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {tiktokSetting && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-black rounded-lg">
                  <Music className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">TikTok</h3>
                  <p className="text-sm text-gray-500">Configure seu feed do TikTok</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleEnabled('tiktok')}
                className={`p-2 rounded-lg transition ${
                  tiktokSetting.is_enabled
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
              >
                {tiktokSetting.is_enabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Perfil
                </label>
                <input
                  type="text"
                  value={tiktokSetting.profile_url}
                  onChange={(e) => handleUrlChange('tiktok', e.target.value)}
                  placeholder="https://tiktok.com/@seu_usuario"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent outline-none"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Username detectado: @{tiktokSetting.username}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Posts
                </label>
                <input
                  type="number"
                  value={tiktokSetting.posts_count}
                  onChange={(e) => setSettings(settings.map(s =>
                    s.platform === 'tiktok'
                      ? { ...s, posts_count: parseInt(e.target.value) || 6 }
                      : s
                  ))}
                  min="1"
                  max="30"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent outline-none"
                />
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Status: <span className="font-medium">{tiktokSetting.is_enabled ? 'Ativo' : 'Inativo'}</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between bg-white rounded-xl shadow-md p-6">
        <div>
          <h3 className="font-semibold text-gray-800">Informações Importantes</h3>
          <p className="text-sm text-gray-600 mt-1">
            Cole a URL completa do seu perfil (ex: https://instagram.com/seu_usuario)
          </p>
          <p className="text-sm text-gray-600">
            O sistema detectará automaticamente seu username e carregará os posts públicos
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Salvar Alterações
            </>
          )}
        </button>
      </div>
    </div>
  );
}
