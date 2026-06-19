"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/mock-auth';
import { BarChart, TrendingUp, CheckCircle, Tag, Search, Clipboard, Rocket } from 'lucide-react';
import Logo from '@/components/Logo';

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
    <div className="min-h-screen bg-bg-primary text-text-primary overflow-x-hidden relative">
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-bg-card/90 backdrop-blur-md shadow-sm py-4' : 'py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Logo />
          </div>
          <div className="hidden md:flex items-center gap-8 text-text-secondary font-medium">
            <a href="#caracteristicas" className="hover:text-text-primary transition">Características</a>
            <a href="#precios" className="hover:text-text-primary transition">Precios</a>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/dashboard" className="px-5 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm">
                Ir al Dashboard
              </Link>
            ) : (
              <>
                <Link href="/dashboard" className="text-text-secondary hover:text-text-primary font-medium hidden md:block">
                  Ir al Dashboard
                </Link>
                <Link href="/analyze" className="px-5 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl transition shadow-sm text-sm">
                  Analizar Reseñas
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6">
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-accent-soft/30 blur-[120px] rounded-full -z-10"></div>
        <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] bg-accent-soft/20 blur-[120px] rounded-full -z-10"></div>
        
        <div className="text-center z-10 max-w-4xl mx-auto animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-accent-soft/60 px-4 py-2 rounded-full text-sm text-accent-hover mb-8 font-semibold border border-accent-primary/20">
            <Rocket size={16} /> Potenciado por Inteligencia Artificial
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 text-text-primary">
            Transforma Reseñas en<br />
            <span className="text-accent-primary">Decisiones Inteligentes</span>
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-10">
            Analiza cientos de reseñas de clientes en segundos. Obtén insights accionables, NPS estimado y recomendaciones organizadas por impacto para tu negocio.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link href="/analyze" className="px-8 py-4 bg-accent-primary hover:bg-accent-hover text-white text-lg font-bold rounded-2xl transition shadow-md">
              Analizar Reseñas Gratis →
            </Link>
            <a href="#caracteristicas" className="px-8 py-4 bg-bg-secondary hover:bg-bg-hover text-text-primary border border-border text-lg font-semibold rounded-2xl transition">
              Ver Cómo Funciona
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary font-medium">
            <span>✓ Sin tarjeta de crédito</span>
            <span>✓ Modo Google Maps incluido</span>
            <span>✓ Resultados en segundos</span>
          </div>
        </div>

        {/* Dashboard Preview Mockup */}
        <div className="mt-20 w-full max-w-5xl bg-bg-card rounded-2xl p-6 border border-border shadow-lg z-10 animate-fade-in-up">
          <div className="flex gap-2 mb-6 border-b border-border pb-4">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card bg-bg-secondary/40 border border-border rounded-xl p-6">
              <h3 className="text-sm font-semibold text-text-secondary mb-2">Sentimiento Promedio</h3>
              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold text-success font-mono">85%</div>
                <div className="px-3 py-1 bg-green-50 text-success border border-green-200 rounded-full text-xs font-semibold">Positivo</div>
              </div>
            </div>
            <div className="card bg-bg-secondary/40 border border-border rounded-xl p-6">
              <h3 className="text-sm font-semibold text-text-secondary mb-2">NPS Estimado</h3>
              <div className="text-4xl font-extrabold text-accent-primary font-mono">+64</div>
              <div className="mt-2.5 h-2 bg-bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 w-[82%]"></div>
              </div>
            </div>
            <div className="card bg-bg-secondary/40 border border-border rounded-xl p-6">
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Temas Clave Detectados</h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 bg-bg-card border border-border rounded-lg text-xs font-medium text-text-primary">Calidad de Producto (142)</span>
                <span className="px-2.5 py-1 bg-bg-card border border-border rounded-lg text-xs font-medium text-text-primary">Envío Veloz (89)</span>
                <span className="px-2.5 py-1 bg-bg-card border border-border rounded-lg text-xs font-medium text-text-primary">Precio Justo (64)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y border-border bg-bg-secondary/40">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-accent-primary font-mono mb-1">+10,000</div>
            <div className="text-sm text-text-secondary">Reseñas Analizadas</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-accent-primary font-mono mb-1">98%</div>
            <div className="text-sm text-text-secondary">Precisión de IA</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-accent-primary font-mono mb-1">&lt; 5s</div>
            <div className="text-sm text-text-secondary">Tiempo de Análisis</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-accent-primary font-mono mb-1">4.9/5</div>
            <div className="text-sm text-text-secondary">Satisfacción del Cliente</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="caracteristicas" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-text-primary">Todo lo que Necesitas para <br/>Entender a tus Clientes</h2>
            <div className="w-24 h-1.5 bg-accent-primary mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <BarChart size={24} className="text-accent-primary" />, title: 'Análisis de Sentimiento', desc: 'Clasifica automáticamente cada reseña como positiva, negativa o neutral con precisión de IA.' },
              { icon: <TrendingUp size={24} className="text-accent-primary" />, title: 'NPS Estimado', desc: 'Calcula el Net Promoter Score basado en el contenido real de las reseñas de tus clientes.' },
              { icon: <CheckCircle size={24} className="text-accent-primary" />, title: 'Acciones Priorizadas', desc: 'Recibe recomendaciones concretas ordenadas por impacto para mejorar tu negocio.' },
              { icon: <Tag size={24} className="text-accent-primary" />, title: 'Temas Principales', desc: 'Identifica automáticamente los temas más mencionados y su sentimiento asociado.' },
              { icon: <Search size={24} className="text-accent-primary" />, title: 'Palabras Clave', desc: 'Extrae las palabras más frecuentes para entender qué importa realmente a tus clientes.' },
              { icon: <Clipboard size={24} className="text-accent-primary" />, title: 'Reportes Completos', desc: 'Dashboards con métricas visuales, gráficos interactivos y datos exportables.' }
            ].map((feature, i) => (
              <div key={i} className="card bg-bg-card border border-border rounded-2xl p-8 hover:border-accent-primary/40 hover:shadow-md transition-all duration-300 animate-on-scroll opacity-0">
                <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center text-xl mb-6 border border-border">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-3">{feature.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="py-24 px-6 bg-bg-secondary/40 border-y border-border">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-text-primary">Planes que se Adaptan a tu Negocio</h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto mt-2">Comienza gratis y escala a medida que creces.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
            {/* Free */}
            <div className="card bg-bg-card border border-border rounded-3xl p-8 flex flex-col justify-between animate-on-scroll opacity-0">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">Gratis</h3>
                  <p className="text-text-secondary text-xs mt-1">Para probar la plataforma</p>
                </div>
                <div className="text-4xl font-bold text-text-primary font-mono">$0<span className="text-sm text-text-secondary font-sans">/mes</span></div>
                <ul className="space-y-3.5 text-sm">
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">3 análisis por mes</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Hasta 50 reseñas/análisis</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Análisis de sentimiento</span></li>
                  <li className="flex items-center gap-2 text-text-muted line-through">✗ <span>Acciones priorizadas</span></li>
                  <li className="flex items-center gap-2 text-text-muted line-through">✗ <span>Exportar reportes</span></li>
                </ul>
              </div>
              <Link href="/analyze" className="mt-8 w-full py-2.5 bg-bg-secondary hover:bg-bg-hover text-text-primary border border-border text-center font-bold rounded-xl transition text-sm block">Comenzar Gratis</Link>
            </div>

            {/* Pro */}
            <div className="card bg-bg-card border-2 border-accent-primary/60 rounded-3xl p-8 flex flex-col justify-between relative shadow-md animate-on-scroll opacity-0 md:-translate-y-4">
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <span className="bg-accent-primary text-white px-4 py-1 rounded-full text-xs font-bold shadow-sm">RECOMENDADO</span>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">Pro</h3>
                  <p className="text-text-secondary text-xs mt-1">Para equipos y empresas</p>
                </div>
                <div className="text-4xl font-bold text-text-primary font-mono">$49<span className="text-sm text-text-secondary font-sans">/mes</span></div>
                <ul className="space-y-3.5 text-sm">
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary font-semibold">Análisis ilimitados</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary font-semibold">Reseñas ilimitadas</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Reporte avanzado + NPS</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Acciones priorizadas</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Soporte prioritario 24/7</span></li>
                </ul>
              </div>
              <Link href="/analyze" className="mt-8 w-full py-3 bg-accent-primary hover:bg-accent-hover text-white text-center font-bold rounded-xl transition text-sm block shadow-sm">Probar Pro</Link>
            </div>

            {/* Starter */}
            <div className="card bg-bg-card border border-border rounded-3xl p-8 flex flex-col justify-between animate-on-scroll opacity-0">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">Starter</h3>
                  <p className="text-text-secondary text-xs mt-1">Para negocios en crecimiento</p>
                </div>
                <div className="text-4xl font-bold text-text-primary font-mono">$19<span className="text-sm text-text-secondary font-sans">/mes</span></div>
                <ul className="space-y-3.5 text-sm">
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">50 análisis por mes</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Hasta 500 reseñas/análisis</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Reporte completo</span></li>
                  <li className="flex items-center gap-2">✓ <span className="text-text-primary">Exportar reportes</span></li>
                  <li className="flex items-center gap-2 text-text-muted line-through">✗ <span>Soporte prioritario</span></li>
                </ul>
              </div>
              <Link href="/analyze" className="mt-8 w-full py-2.5 bg-bg-secondary hover:bg-bg-hover text-text-primary border border-border text-center font-bold rounded-xl transition text-sm block">Probar Starter</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative overflow-hidden flex flex-col items-center">
        <div className="card p-12 max-w-4xl text-center bg-accent-soft/30 border border-accent-primary/20 rounded-3xl shadow-sm animate-on-scroll opacity-0">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-text-primary">¿Listo para Transformar tus Reseñas en Acción?</h2>
          <p className="text-lg text-text-secondary mb-8">Empieza gratis hoy. Sin compromiso, sin tarjeta de crédito.</p>
          <Link href="/analyze" className="px-8 py-4 bg-accent-primary hover:bg-accent-hover text-white text-lg font-bold rounded-xl transition shadow-md inline-block">
            Comenzar Ahora →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-bg-sidebar border-t border-border pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-accent-primary">ReviewLens</span>
              <span className="text-xl">✨</span>
            </div>
            <p className="text-xs text-text-secondary max-w-xs leading-relaxed">Plataforma inteligente de análisis de reseñas para e-commerce y negocios locales.</p>
          </div>
          
          <div>
            <h4 className="font-bold text-sm text-text-primary mb-4">Producto</h4>
            <ul className="space-y-3 text-xs text-text-secondary">
              <li><a href="#caracteristicas" className="hover:text-accent-primary transition">Características</a></li>
              <li><a href="#precios" className="hover:text-accent-primary transition">Precios</a></li>
              <li><a href="#" className="hover:text-accent-primary transition">API</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-sm text-text-primary mb-4">Empresa</h4>
            <ul className="space-y-3 text-xs text-text-secondary">
              <li><a href="#" className="hover:text-accent-primary transition">Sobre Nosotros</a></li>
              <li><a href="#" className="hover:text-accent-primary transition">Blog</a></li>
              <li><a href="#" className="hover:text-accent-primary transition">Contacto</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-sm text-text-primary mb-4">Legal</h4>
            <ul className="space-y-3 text-xs text-text-secondary">
              <li><a href="#" className="hover:text-accent-primary transition">Términos de Servicio</a></li>
              <li><a href="#" className="hover:text-accent-primary transition">Política de Privacidad</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto border-t border-border pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-text-secondary">
          <p>© 2026 ReviewLens. Todos los derechos reservados.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-accent-primary transition">Twitter</a>
            <a href="#" className="hover:text-accent-primary transition">LinkedIn</a>
            <a href="#" className="hover:text-accent-primary transition">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
