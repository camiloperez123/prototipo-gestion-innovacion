"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/mock-auth';

export default function LandingPage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up');
            entry.target.classList.remove('opacity-0');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-[#f0f0f5] overflow-x-hidden relative">
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass py-4' : 'py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold gradient-text">ReviewLens</span>
            <span className="text-xl">✨</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[#8888a0] font-medium">
            <a href="#caracteristicas" className="hover:text-white transition">Características</a>
            <a href="#precios" className="hover:text-white transition">Precios</a>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/dashboard" className="btn-gradient">
                Ir al Dashboard
              </Link>
            ) : (
              <>
                <Link href="/dashboard" className="text-[#8888a0] hover:text-white font-medium hidden md:block">
                  Ir al Dashboard
                </Link>
                <Link href="/analyze" className="btn-gradient">
                  Analizar Reseñas
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6">
        <div className="orb orb-violet w-[500px] h-[500px] top-[-100px] left-[-100px] animate-float"></div>
        <div className="orb orb-cyan w-[600px] h-[600px] bottom-[-200px] right-[-200px] animate-float delay-300"></div>
        
        <div className="text-center z-10 max-w-4xl mx-auto animate-fade-in-up">
          <div className="inline-block glass px-4 py-2 rounded-full text-sm text-[#06b6d4] mb-8 font-medium border border-[#06b6d4]/30">
            🚀 Potenciado por Inteligencia Artificial
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
            Transforma Reseñas en<br />
            <span className="gradient-text">Decisiones Inteligentes</span>
          </h1>
          <p className="text-xl text-[#8888a0] max-w-2xl mx-auto mb-10">
            Analiza cientos de reseñas de clientes en segundos. Obtén insights accionables, NPS estimado y recomendaciones priorizadas para tu e-commerce.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link href="/analyze" className="btn-gradient text-lg px-8 py-4">
              Analizar Reseñas Gratis →
            </Link>
            <a href="#caracteristicas" className="btn-outline text-lg px-8 py-4 bg-white/5">
              Ver Cómo Funciona
            </a>
          </div>
          <div className="flex items-center justify-center gap-6 text-sm text-[#8888a0] font-medium">
            <span className="flex items-center gap-2">✓ Sin tarjeta de crédito</span>
            <span className="flex items-center gap-2">✓ 3 análisis gratis</span>
            <span className="flex items-center gap-2">✓ Resultados en segundos</span>
          </div>
        </div>

        {/* Dashboard Preview Mockup */}
        <div className="mt-20 w-full max-w-5xl glass rounded-2xl p-6 border border-white/10 glow animate-float delay-500 z-10">
          <div className="flex gap-2 mb-6 border-b border-white/10 pb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-1 glass bg-white/5 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-2">Sentimiento</h3>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-mono text-green-400">85%</div>
                <div className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">Positivo</div>
              </div>
            </div>
            <div className="col-span-1 glass bg-white/5 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-2">NPS Estimado</h3>
              <div className="text-5xl font-mono text-[#06b6d4]">64</div>
              <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 w-[82%]"></div>
              </div>
            </div>
            <div className="col-span-1 glass bg-white/5 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Temas Clave</h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-white/10 rounded-md text-sm">Calidad (142)</span>
                <span className="px-3 py-1 bg-white/10 rounded-md text-sm">Envío (89)</span>
                <span className="px-3 py-1 bg-white/10 rounded-md text-sm">Precio (64)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-mono font-bold gradient-text mb-2">+10,000</div>
            <div className="text-[#8888a0]">Reseñas Analizadas</div>
          </div>
          <div>
            <div className="text-4xl font-mono font-bold gradient-text mb-2">98%</div>
            <div className="text-[#8888a0]">Precisión de IA</div>
          </div>
          <div>
            <div className="text-4xl font-mono font-bold gradient-text mb-2">&lt; 5s</div>
            <div className="text-[#8888a0]">Tiempo de Análisis</div>
          </div>
          <div>
            <div className="text-4xl font-mono font-bold gradient-text mb-2">4.9/5</div>
            <div className="text-[#8888a0]">Satisfacción</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="caracteristicas" className="py-32 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Todo lo que Necesitas para <br/>Entender a tus Clientes</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: '📊', title: 'Análisis de Sentimiento', desc: 'Clasifica automáticamente cada reseña como positiva, negativa o neutral con precisión de IA.' },
              { icon: '📈', title: 'NPS Estimado', desc: 'Calcula el Net Promoter Score basado en el contenido real de las reseñas de tus clientes.' },
              { icon: '✅', title: 'Acciones Priorizadas', desc: 'Recibe recomendaciones concretas ordenadas por impacto para mejorar tu negocio.' },
              { icon: '🏷️', title: 'Temas Principales', desc: 'Identifica automáticamente los temas más mencionados y su sentimiento asociado.' },
              { icon: '🔍', title: 'Palabras Clave', desc: 'Extrae las palabras más frecuentes para entender qué importa realmente a tus clientes.' },
              { icon: '📋', title: 'Reportes Completos', desc: 'Dashboards con métricas visuales, gráficos interactivos y datos exportables.' }
            ].map((feature, i) => (
              <div key={i} className="glass bg-[#141420]/50 rounded-2xl p-8 hover:scale-105 hover:border-[#7c3aed]/30 transition-all duration-300 animate-on-scroll opacity-0">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#7c3aed]/20 to-[#06b6d4]/20 flex items-center justify-center text-2xl mb-6 border border-white/10">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-[#8888a0] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="py-32 px-6 relative bg-gradient-to-b from-[#030712] to-[#0a0a1a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Planes que se Adaptan a tu Negocio</h2>
            <p className="text-[#8888a0] text-lg max-w-2xl mx-auto">Comienza gratis y escala a medida que creces.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
            {/* Free */}
            <div className="glass bg-[#141420]/80 rounded-3xl p-8 animate-on-scroll opacity-0 border border-white/5">
              <h3 className="text-2xl font-bold mb-2">Gratis</h3>
              <p className="text-[#8888a0] mb-6">Para probar la plataforma</p>
              <div className="text-5xl font-mono font-bold mb-8">$0<span className="text-lg text-[#8888a0] font-sans">/mes</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">3 análisis por mes</span></li>
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Hasta 50 reseñas/análisis</span></li>
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Análisis de sentimiento</span></li>
                <li className="flex items-center gap-3 opacity-50">❌ <span>Acciones priorizadas</span></li>
                <li className="flex items-center gap-3 opacity-50">❌ <span>Exportar reportes</span></li>
              </ul>
              <Link href="/analyze" className="btn-outline w-full block text-center py-3">Comenzar Gratis</Link>
            </div>

            {/* Pro */}
            <div className="relative animate-on-scroll opacity-0 md:-translate-y-4">
              <div className="absolute inset-0 bg-gradient-to-b from-[#7c3aed] to-[#06b6d4] rounded-3xl blur-md opacity-50"></div>
              <div className="relative glass bg-[#141420] rounded-3xl p-10 border border-[#7c3aed]/50 glow z-10">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">POPULAR</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <p className="text-[#8888a0] mb-6">Para equipos y empresas</p>
                <div className="text-5xl font-mono font-bold mb-8">$49<span className="text-lg text-[#8888a0] font-sans">/mes</span></div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5] font-semibold">Análisis ilimitados</span></li>
                  <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5] font-semibold">Reseñas ilimitadas</span></li>
                  <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Reporte avanzado + NPS</span></li>
                  <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Acciones priorizadas</span></li>
                  <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Soporte prioritario 24/7</span></li>
                </ul>
                <Link href="/analyze" className="btn-gradient w-full block text-center py-4 text-lg">Probar Pro</Link>
              </div>
            </div>

            {/* Starter */}
            <div className="glass bg-[#141420]/80 rounded-3xl p-8 animate-on-scroll opacity-0 border border-white/5">
              <h3 className="text-2xl font-bold mb-2">Starter</h3>
              <p className="text-[#8888a0] mb-6">Para negocios en crecimiento</p>
              <div className="text-5xl font-mono font-bold mb-8">$19<span className="text-lg text-[#8888a0] font-sans">/mes</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">50 análisis por mes</span></li>
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Hasta 500 reseñas/análisis</span></li>
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Reporte completo</span></li>
                <li className="flex items-center gap-3">✅ <span className="text-[#f0f0f5]">Exportar reportes</span></li>
                <li className="flex items-center gap-3 opacity-50">❌ <span>Soporte prioritario</span></li>
              </ul>
              <Link href="/analyze" className="btn-outline w-full block text-center py-3 border-[#06b6d4]/50 text-[#06b6d4] hover:bg-[#06b6d4]/10">Probar Starter</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#7c3aed]/20 to-[#06b6d4]/20 animate-gradient"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 glass rounded-3xl p-12 border border-white/10 animate-on-scroll opacity-0">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">¿Listo para Transformar tus Reseñas en Acción?</h2>
          <p className="text-xl text-[#8888a0] mb-10">Empieza gratis hoy. Sin compromiso, sin tarjeta de crédito.</p>
          <Link href="/analyze" className="btn-gradient text-xl px-10 py-5 inline-block">
            Comenzar Ahora →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a0a14] border-t border-white/10 pt-20 pb-10 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl font-bold gradient-text">ReviewLens</span>
              <span className="text-xl">✨</span>
            </div>
            <p className="text-[#8888a0] mb-6">Plataforma inteligente de análisis de reseñas para e-commerce.</p>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-white">Producto</h4>
            <ul className="space-y-4 text-[#8888a0]">
              <li><a href="#caracteristicas" className="hover:text-white transition">Características</a></li>
              <li><a href="#precios" className="hover:text-white transition">Precios</a></li>
              <li><a href="#" className="hover:text-white transition">API</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-white">Empresa</h4>
            <ul className="space-y-4 text-[#8888a0]">
              <li><a href="#" className="hover:text-white transition">Sobre Nosotros</a></li>
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Contacto</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-white">Legal</h4>
            <ul className="space-y-4 text-[#8888a0]">
              <li><a href="#" className="hover:text-white transition">Términos de Servicio</a></li>
              <li><a href="#" className="hover:text-white transition">Política de Privacidad</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-[#8888a0] text-sm">
          <p>© 2024 ReviewLens. Todos los derechos reservados.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white">Twitter</a>
            <a href="#" className="hover:text-white">LinkedIn</a>
            <a href="#" className="hover:text-white">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
