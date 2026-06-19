"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/mock-auth';
import { getProducts } from '@/lib/mock-db';
import type { Product } from '@/types';
import { Hand, FlaskConical, Package, MessageSquare, TrendingUp, Inbox } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const prods = getProducts(user.id);
      setProducts(prods);
      setLoading(false);
    }
  }, [user]);

  const calcGlobalStats = () => {
    if (products.length === 0) {
      return { totalReviews: 0, totalAnalyses: 0, avgNps: 0 };
    }
    const totalReviews = products.reduce((acc, curr) => acc + curr.total_reviews, 0);
    const totalAnalyses = products.reduce((acc, curr) => acc + curr.total_analyses, 0);
    const avgNps = Math.round(products.reduce((acc, curr) => acc + curr.avg_nps, 0) / products.length);
    return { totalReviews, totalAnalyses, avgNps };
  };

  const { totalReviews, totalAnalyses, avgNps } = calcGlobalStats();

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {/* Welcome & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-1 flex items-center gap-2">Hola, {user?.name.split(' ')[0]} <Hand className="text-amber-500" size={28} /></h1>
          <p className="text-text-secondary">Monitorea la experiencia del cliente para todos tus productos y negocios.</p>
        </div>
        <Link href="/analyze" className="px-5 py-3 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm flex items-center gap-2">
          <FlaskConical size={16} /> Analizar Nuevas Reseñas
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="card p-6 bg-bg-card border border-border hover:shadow-md transition">
          <div className="flex items-center gap-3 mb-3 text-text-secondary">
            <Package size={20} />
            <span className="font-medium text-sm">Productos Monitoreados</span>
          </div>
          <div className="text-3xl font-bold text-text-primary font-mono">{products.length}</div>
        </div>

        {/* Stat 2 */}
        <div className="card p-6 bg-bg-card border border-border hover:shadow-md transition">
          <div className="flex items-center gap-3 mb-3 text-text-secondary">
            <FlaskConical size={20} />
            <span className="font-medium text-sm">Total Análisis</span>
          </div>
          <div className="text-3xl font-bold text-text-primary font-mono">{totalAnalyses}</div>
        </div>

        {/* Stat 3 */}
        <div className="card p-6 bg-bg-card border border-border hover:shadow-md transition">
          <div className="flex items-center gap-3 mb-3 text-text-secondary">
            <MessageSquare size={20} />
            <span className="font-medium text-sm">Reseñas Procesadas</span>
          </div>
          <div className="text-3xl font-bold text-text-primary font-mono">{totalReviews}</div>
        </div>

        {/* Stat 4 */}
        <div className="card p-6 bg-bg-card border border-border hover:shadow-md transition">
          <div className="flex items-center gap-3 mb-3 text-text-secondary">
            <TrendingUp size={20} />
            <span className="font-medium text-sm">NPS Promedio Global</span>
          </div>
          <div className={`text-3xl font-bold font-mono ${
            avgNps >= 50 ? 'text-success' : avgNps > 0 ? 'text-warning' : products.length === 0 ? 'text-text-primary' : 'text-danger'
          }`}>
            {products.length > 0 ? (avgNps > 0 ? `+${avgNps}` : avgNps) : '-'}
          </div>
        </div>
      </div>

      {/* Product Catalog Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-text-primary">Catálogo de Productos y Negocios</h2>
        
        {loading ? (
          <div className="p-12 text-center text-text-secondary">Cargando catálogo...</div>
        ) : products.length === 0 ? (
          <div className="card p-16 text-center bg-bg-card border border-border">
            <div className="flex justify-center mb-4"><Inbox size={48} className="text-text-muted" strokeWidth={1} /></div>
            <h3 className="text-xl font-bold text-text-primary mb-2">Aún no tienes productos o negocios</h3>
            <p className="text-text-secondary max-w-md mx-auto mb-6">Analiza reseñas pegando texto, buscando un negocio en Google Maps o subiendo un archivo JSON agrupado para ver estadísticas.</p>
            <Link href="/analyze" className="px-5 py-3 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm inline-block">
              Comenzar un Análisis
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="card p-6 bg-bg-card border border-border hover:border-accent-primary/50 hover:shadow-md transition duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex justify-between items-start">
                    <div className="w-16 h-16 bg-white border border-border p-1 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                      {product.thumbnail ? (
                        <img src={product.thumbnail} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                      ) : (
                        <Package size={32} className="text-text-muted" strokeWidth={1.5} />
                      )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      product.avg_sentiment === 'Positivo' ? 'bg-green-50 text-success border border-green-200' :
                      product.avg_sentiment === 'Negativo' ? 'bg-red-50 text-danger border border-red-200' :
                      'bg-yellow-50 text-warning border border-yellow-200'
                    }`}>
                      {product.avg_sentiment}
                    </span>
                  </div>

                  {/* Title & Info */}
                  <div>
                    <h3 className="font-bold text-text-primary text-lg group-hover:text-accent-primary transition duration-300 line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-text-secondary mt-1">
                      Último análisis: {new Date(product.last_analysis_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Quick stats */}
                  <div className="grid grid-cols-2 gap-4 py-2 border-t border-border mt-2">
                    <div>
                      <span className="text-xs text-text-secondary block">Reseñas</span>
                      <span className="text-base font-bold text-text-primary font-mono">{product.total_reviews}</span>
                    </div>
                    <div>
                      <span className="text-xs text-text-secondary block">Análisis</span>
                      <span className="text-base font-bold text-text-primary font-mono">{product.total_analyses}</span>
                    </div>
                  </div>
                </div>

                {/* Footer NPS */}
                <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-secondary font-medium">NPS Promedio</span>
                    <span className={`font-mono text-base font-bold ${
                      product.avg_nps >= 50 ? 'text-success' : product.avg_nps > 0 ? 'text-warning' : 'text-danger'
                    }`}>
                      {product.avg_nps > 0 ? `+${product.avg_nps}` : product.avg_nps}
                    </span>
                  </div>
                  <span className="text-xs text-accent-primary font-semibold group-hover:translate-x-1 transition duration-300">
                    Ver Detalles →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
