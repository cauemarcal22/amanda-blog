import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, Save, Loader, Eye, EyeOff } from 'lucide-react';

interface AboutData {
  id: string;
  title: string;
  subtitle: string;
  main_text: string;
  work_style_text: string;
  profile_photo_url: string;
  background_image_url: string;
  face_detection_enabled: boolean;
  highlight_color: string;
}

export default function AboutManager() {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadAboutData();
  }, []);

  async function loadAboutData() {
    try {
      const { data, error } = await supabase
        .from('about_section')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setAboutData(data);
        if (data.profile_photo_url || data.background_image_url) {
          setPhotoPreview(data.profile_photo_url || data.background_image_url);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados sobre:', error);
    } finally {
      setLoading(false);
    }
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB.');
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPhotoPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  async function uploadPhotoToSupabase(file: File): Promise<string> {
    const fileName = `about-${Date.now()}-${file.name}`;

    const { data, error } = await supabase.storage
      .from('portfolio-media')
      .upload(fileName, file);

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('portfolio-media')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  }

  async function handleSave() {
    if (!aboutData) return;

    setSaving(true);
    try {
      let photoUrl = aboutData.profile_photo_url || aboutData.background_image_url;

      if (photoFile) {
        photoUrl = await uploadPhotoToSupabase(photoFile);
        setPhotoFile(null);
      }

      const { error } = await supabase
        .from('about_section')
        .update({
          title: aboutData.title,
          subtitle: aboutData.subtitle,
          main_text: aboutData.main_text,
          work_style_text: aboutData.work_style_text,
          profile_photo_url: photoUrl,
          face_detection_enabled: aboutData.face_detection_enabled,
          highlight_color: aboutData.highlight_color,
          updated_at: new Date().toISOString()
        })
        .eq('id', aboutData.id);

      if (error) throw error;

      alert('Configurações da seção "Sobre" salvas com sucesso!');
      loadAboutData();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin text-purple-600" size={32} />
      </div>
    );
  }

  if (!aboutData) {
    return <div className="text-center text-gray-600">Nenhum dado encontrado</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Gerenciar Seção "Sobre"</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título da Seção
            </label>
            <input
              type="text"
              value={aboutData.title}
              onChange={(e) => setAboutData({ ...aboutData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subtítulo
            </label>
            <input
              type="text"
              value={aboutData.subtitle}
              onChange={(e) => setAboutData({ ...aboutData, subtitle: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Texto Principal (Quem Sou)
          </label>
          <textarea
            value={aboutData.main_text}
            onChange={(e) => setAboutData({ ...aboutData, main_text: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Texto Secundário (Meu Trabalho)
          </label>
          <textarea
            value={aboutData.work_style_text}
            onChange={(e) => setAboutData({ ...aboutData, work_style_text: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Foto de Fundo
          </label>

          {photoPreview && (
            <div className="mb-4">
              <img
                src={photoPreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg"
              />
            </div>
          )}

          <div className="relative">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
              id="photo-upload"
            />
            <label
              htmlFor="photo-upload"
              className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500 transition"
            >
              <Upload size={20} className="mr-2 text-gray-600" />
              <span className="text-gray-700">Clique para fazer upload ou arraste a imagem</span>
            </label>
          </div>

          {photoFile && (
            <p className="text-sm text-green-600 mt-2">
              ✓ Arquivo selecionado: {photoFile.name}
            </p>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
          >
            {showAdvanced ? <EyeOff size={16} /> : <Eye size={16} />}
            <span className="ml-2">Configurações Avançadas</span>
          </button>

          {showAdvanced && (
            <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="face-detection"
                  checked={aboutData.face_detection_enabled}
                  onChange={(e) =>
                    setAboutData({ ...aboutData, face_detection_enabled: e.target.checked })
                  }
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
                <label htmlFor="face-detection" className="ml-2 text-sm font-medium text-gray-700">
                  Ativar Detecção Facial (destaca o rosto de Amanda)
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor do Destaque Facial
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={aboutData.highlight_color}
                    onChange={(e) =>
                      setAboutData({ ...aboutData, highlight_color: e.target.value })
                    }
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={aboutData.highlight_color}
                    onChange={(e) =>
                      setAboutData({ ...aboutData, highlight_color: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="#a82b83"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Cor usada para destacar o rosto na foto
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-6 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center transition"
        >
          {saving ? (
            <>
              <Loader className="animate-spin mr-2" size={18} />
              Salvando...
            </>
          ) : (
            <>
              <Save size={18} className="mr-2" />
              Salvar Configurações
            </>
          )}
        </button>
      </div>
    </div>
  );
}
