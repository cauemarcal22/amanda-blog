import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { X, Save, Loader } from 'lucide-react';

interface PortfolioFormProps {
  itemId: string | null;
  onClose: () => void;
  onSave: () => void;
}

interface FormData {
  company_name: string;
  company_slug: string;
  category: string;
  brand_icon: string;
  description_html: string;
  video_url: string;
  local_images_path: string;
  images: string[];
  stats: Array<{ number: string; label: string }>;
  results: Array<{ value: string; name: string }>;
  social_links: { [key: string]: string };
  is_active: boolean;
  order_position: number;
}

const initialFormData: FormData = {
  company_name: '',
  company_slug: '',
  category: 'beleza',
  brand_icon: 'fas fa-briefcase',
  description_html: '',
  video_url: '',
  local_images_path: '',
  images: [],
  stats: [],
  results: [],
  social_links: {},
  is_active: true,
  order_position: 0,
};

export default function PortfolioForm({ itemId, onClose, onSave }: PortfolioFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (itemId) {
      loadItem();
    }
  }, [itemId]);

  const loadItem = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .eq('id', itemId)
        .single();

      if (error) throw error;
      if (data) {
        setFormData({
          company_name: data.company_name,
          company_slug: data.company_slug,
          category: data.category,
          brand_icon: data.brand_icon,
          description_html: data.description_html,
          video_url: data.video_url || '',
          local_images_path: data.local_images_path || '',
          images: data.images || [],
          stats: data.stats || [],
          results: data.results || [],
          social_links: data.social_links || {},
          is_active: data.is_active,
          order_position: data.order_position,
        });
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const dataToSave = {
        ...formData,
        company_slug: formData.company_slug || formData.company_name.toLowerCase().replace(/\s+/g, '-'),
      };

      if (itemId) {
        const { error } = await supabase
          .from('portfolio_items')
          .update(dataToSave)
          .eq('id', itemId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('portfolio_items')
          .insert([dataToSave]);

        if (error) throw error;
      }

      onSave();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addStat = () => {
    setFormData({
      ...formData,
      stats: [...formData.stats, { number: '', label: '' }],
    });
  };

  const removeStat = (index: number) => {
    setFormData({
      ...formData,
      stats: formData.stats.filter((_, i) => i !== index),
    });
  };

  const updateStat = (index: number, field: 'number' | 'label', value: string) => {
    const newStats = [...formData.stats];
    newStats[index][field] = value;
    setFormData({ ...formData, stats: newStats });
  };

  const addResult = () => {
    setFormData({
      ...formData,
      results: [...formData.results, { value: '', name: '' }],
    });
  };

  const removeResult = (index: number) => {
    setFormData({
      ...formData,
      results: formData.results.filter((_, i) => i !== index),
    });
  };

  const updateResult = (index: number, field: 'value' | 'name', value: string) => {
    const newResults = [...formData.results];
    newResults[index][field] = value;
    setFormData({ ...formData, results: newResults });
  };

  const addImage = () => {
    const url = prompt('Digite a URL da imagem:');
    if (url) {
      setFormData({
        ...formData,
        images: [...formData.images, url],
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">
            {itemId ? 'Editar Item' : 'Novo Item'} do Portfólio
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Empresa *
              </label>
              <input
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slug (URL)
              </label>
              <input
                type="text"
                value={formData.company_slug}
                onChange={(e) => setFormData({ ...formData, company_slug: e.target.value })}
                placeholder="auto-gerado se vazio"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              >
                <option value="beleza">Beleza & Cosméticos</option>
                <option value="moda">Moda & Lifestyle</option>
                <option value="alimentos">Alimentos</option>
                <option value="supermercados">Supermercados</option>
                <option value="tecnologia">Tecnologia</option>
                <option value="outros">Outros</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ícone (FontAwesome)
              </label>
              <input
                type="text"
                value={formData.brand_icon}
                onChange={(e) => setFormData({ ...formData, brand_icon: e.target.value })}
                placeholder="fas fa-briefcase"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordem de Exibição
              </label>
              <input
                type="number"
                value={formData.order_position}
                onChange={(e) => setFormData({ ...formData, order_position: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição HTML *
            </label>
            <textarea
              value={formData.description_html}
              onChange={(e) => setFormData({ ...formData, description_html: e.target.value })}
              required
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none font-mono text-sm"
              placeholder="<h3>Título</h3><p>Conteúdo...</p>"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL do Vídeo
              </label>
              <input
                type="text"
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                placeholder="/videos/campanha.mp4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Caminho das Imagens Locais
              </label>
              <input
                type="text"
                value={formData.local_images_path}
                onChange={(e) => setFormData({ ...formData, local_images_path: e.target.value })}
                placeholder="/images/campanhas/empresa/"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Imagens (URLs)
              </label>
              <button
                type="button"
                onClick={addImage}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                + Adicionar Imagem
              </button>
            </div>
            <div className="space-y-2">
              {formData.images.map((img, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={img}
                    onChange={(e) => {
                      const newImages = [...formData.images];
                      newImages[index] = e.target.value;
                      setFormData({ ...formData, images: newImages });
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Estatísticas
              </label>
              <button
                type="button"
                onClick={addStat}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                + Adicionar Estatística
              </button>
            </div>
            <div className="space-y-2">
              {formData.stats.map((stat, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={stat.number}
                    onChange={(e) => updateStat(index, 'number', e.target.value)}
                    placeholder="150K+"
                    className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => updateStat(index, 'label', e.target.value)}
                    placeholder="Visualizações"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeStat(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Resultados (Card)
              </label>
              <button
                type="button"
                onClick={addResult}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                + Adicionar Resultado
              </button>
            </div>
            <div className="space-y-2">
              {formData.results.map((result, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={result.value}
                    onChange={(e) => updateResult(index, 'value', e.target.value)}
                    placeholder="+150K"
                    className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                  <input
                    type="text"
                    value={result.name}
                    onChange={(e) => updateResult(index, 'name', e.target.value)}
                    placeholder="Views"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeResult(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <label htmlFor="is_active" className="ml-2 text-sm font-medium text-gray-700">
              Item ativo (visível no site)
            </label>
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Salvar
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
