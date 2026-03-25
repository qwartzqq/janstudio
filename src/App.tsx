/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, PerspectiveCamera, Text, Environment, ContactShadows } from "@react-three/drei";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import * as THREE from "three";
import { 
  Smile, 
  User, 
  Zap, 
  Box, 
  Globe, 
  Cpu, 
  Layers, 
  ArrowRight,
  Mail,
  Twitter,
  Instagram,
  Github,
  Send
} from "lucide-react";

// --- 3D Components ---

const MorphingIcon = () => {
  const pointsRef = useRef<THREE.Points>(null!);
  
  const count = 2500;
  const envelopePoints = useMemo(() => {
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      if (r < 0.25) { // Top edge
        pts[i * 3] = (Math.random() - 0.5) * 4;
        pts[i * 3 + 1] = 1.25;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.5) { // Bottom edge
        pts[i * 3] = (Math.random() - 0.5) * 4;
        pts[i * 3 + 1] = -1.25;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.625) { // Left edge
        pts[i * 3] = -2;
        pts[i * 3 + 1] = (Math.random() - 0.5) * 2.5;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.75) { // Right edge
        pts[i * 3] = 2;
        pts[i * 3 + 1] = (Math.random() - 0.5) * 2.5;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.875) { // Flap line 1
        const p = Math.random();
        pts[i * 3] = -2 + p * 2;
        pts[i * 3 + 1] = 1.25 - p * 1.25;
        pts[i * 3 + 2] = 0.1;
      } else { // Flap line 2
        const p = Math.random();
        pts[i * 3] = 2 - p * 2;
        pts[i * 3 + 1] = 1.25 - p * 1.25;
        pts[i * 3 + 2] = 0.1;
      }
    }
    return pts;
  }, []);

  const telegramPoints = useMemo(() => {
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      // Vertices: A(2.5, 0), B(-1.5, 1.5), C(-1, 0), D(-1.5, -1.5)
      if (r < 0.2) { // Edge AB
        const p = Math.random();
        pts[i * 3] = 2.5 * (1 - p) + (-1.5) * p;
        pts[i * 3 + 1] = 0 * (1 - p) + 1.5 * p;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.4) { // Edge AD
        const p = Math.random();
        pts[i * 3] = 2.5 * (1 - p) + (-1.5) * p;
        pts[i * 3 + 1] = 0 * (1 - p) + (-1.5) * p;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.55) { // Edge BC
        const p = Math.random();
        pts[i * 3] = -1.5 * (1 - p) + (-1) * p;
        pts[i * 3 + 1] = 1.5 * (1 - p) + 0 * p;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.7) { // Edge DC
        const p = Math.random();
        pts[i * 3] = -1.5 * (1 - p) + (-1) * p;
        pts[i * 3 + 1] = -1.5 * (1 - p) + 0 * p;
        pts[i * 3 + 2] = 0;
      } else if (r < 0.85) { // Edge AC (Center line)
        const p = Math.random();
        pts[i * 3] = 2.5 * (1 - p) + (-1) * p;
        pts[i * 3 + 1] = 0;
        pts[i * 3 + 2] = 0;
      } else { // Tail/Wing line
        const p = Math.random();
        pts[i * 3] = -1 * (1 - p) + (-0.5) * p;
        pts[i * 3 + 1] = 0 * (1 - p) + (-0.8) * p;
        pts[i * 3 + 2] = 0;
      }
    }
    return pts;
  }, []);

  const currentPositions = useRef(new Float32Array(envelopePoints));

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const phase = (t % 8) / 8; // 8 second cycle
    const isTG = phase > 0.5;
    const target = isTG ? telegramPoints : envelopePoints;
    
    const lerpFactor = 0.05;
    
    for (let i = 0; i < count * 3; i++) {
      // Subtle jitter to make it feel alive
      const jitter = (Math.random() - 0.5) * 0.01;
      currentPositions.current[i] += (target[i] - currentPositions.current[i]) * lerpFactor + jitter;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y = Math.sin(t * 0.3) * 0.2;
    pointsRef.current.rotation.z = Math.cos(t * 0.2) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={currentPositions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="black" transparent opacity={0.7} sizeAttenuation />
    </points>
  );
};

const LetterScene = () => {
  return (
    <>
      <ambientLight intensity={1} />
      <pointLight position={[5, 5, 5]} intensity={2} />
      <MorphingIcon />
    </>
  );
};

const FloatingShape = ({ position, color, speed = 1, distort = 0.4 }: any) => {
  const mesh = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    mesh.current.rotation.x = Math.cos(t / 4) / 2;
    mesh.current.rotation.y = Math.sin(t / 4) / 2;
    mesh.current.position.y = position[1] + Math.sin(t * speed) / 2;
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={mesh} args={[1, 64, 64]} position={position}>
        <MeshDistortMaterial
          color={color}
          speed={speed}
          distort={distort}
          radius={1}
          metalness={0.8}
          roughness={0.2}
        />
      </Sphere>
    </Float>
  );
};

const Scene = () => {
  const { viewport } = useThree();
  const shapes = useMemo(() => [
    { position: [-4, 2, -5], color: "#ffffff", speed: 1.2, distort: 0.3 },
    { position: [4, -2, -8], color: "#333333", speed: 0.8, distort: 0.5 },
    { position: [0, 0, -12], color: "#111111", speed: 0.5, distort: 0.2 },
    { position: [-6, -4, -10], color: "#ffffff", speed: 1.5, distort: 0.6 },
    { position: [6, 4, -6], color: "#222222", speed: 1, distort: 0.4 },
  ], []);

  return (
    <>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
      <pointLight position={[-10, -10, -10]} />
      
      {shapes.map((props, i) => (
        <FloatingShape key={i} {...props} />
      ))}

      <ContactShadows
        position={[0, -4, 0]}
        opacity={0.4}
        scale={20}
        blur={2}
        far={4.5}
      />
    </>
  );
};

// --- UI Components ---

const services = [
  { title: "Эмодзи для Telegram", icon: <Smile /> },
  { title: "Статические аватарки", icon: <User /> },
  { title: "Анимированные аватарки", icon: <Zap /> },
  { title: "3D Дизайн", icon: <Box /> },
  { title: "Дизайн для сайтов", icon: <Globe /> },
  { title: "Дизайн для ботов", icon: <Cpu /> },
  { title: "Дизайн экосистем", icon: <Layers /> },
];

const Marquee = ({ text, reverse = false }: { text: string; reverse?: boolean }) => {
  return (
    <div className="overflow-hidden whitespace-nowrap py-8 border-y border-white/5 bg-black/50 backdrop-blur-sm">
      <motion.div
        animate={{ x: reverse ? [-1000, 0] : [0, -1000] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="inline-block"
      >
        <span className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter px-4 opacity-20">
          {text} • {text} • {text} • {text} • {text} • {text} •
        </span>
      </motion.div>
    </div>
  );
};

export default function App() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  
  const rotateX = useTransform(smoothProgress, [0, 1], [0, 360]);
  const scale = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [1, 1.2, 1.2, 1]);
  const opacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  return (
    <div className="relative bg-black text-white selection:bg-white selection:text-black">
      {/* 3D Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas shadows dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene />
            <Environment preset="city" />
          </Suspense>
        </Canvas>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 p-8 flex justify-between items-center mix-blend-difference">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display font-bold tracking-tighter"
        >
          JAN.DESIGN
        </motion.div>
        <div className="flex gap-12 text-[10px] uppercase tracking-[0.4em] font-bold">
          <a href="#services" className="hover:line-through transition-all">Services</a>
          <a href="#contact" className="hover:line-through transition-all">Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[150vh] z-10 flex flex-col items-center">
        <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center overflow-hidden">
          <motion.div 
            style={{ opacity }}
            className="text-center z-20"
          >
            <motion.h1 
              initial={{ scale: 0.5, opacity: 0, filter: "blur(20px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 2, ease: "circOut" }}
              className="text-[15vw] font-display font-bold leading-[0.8] tracking-tighter uppercase mix-blend-difference"
            >
              JAN<br />STUDIO
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-12 text-xs uppercase tracking-[1em] opacity-50"
            >
              Уникальный дизайн для сайтов / проектов / личного использования
            </motion.p>
          </motion.div>

          {/* Floating 3D-like CSS elements */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute w-[80vw] h-[80vw] border border-white/5 rounded-full pointer-events-none"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute w-[60vw] h-[60vw] border border-white/10 rounded-full pointer-events-none"
          />
        </div>
      </section>

      <Marquee text="Artistic Excellence" />

      {/* Services Section with 3D Perspective */}
      <section id="services" className="relative z-10 py-64 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="mb-32"
          >
            <h2 className="text-8xl md:text-[15rem] font-display font-bold tracking-tighter uppercase leading-none opacity-10 absolute -left-12 top-0 pointer-events-none">
              Services
            </h2>
            <h2 className="text-6xl md:text-8xl font-display font-bold tracking-tighter uppercase relative z-10">
              услуги
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {services.map((service, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50, rotateX: 45 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: i * 0.1, duration: 0.8 }}
                whileHover={{ scale: 1.05, rotateY: 10 }}
                className="group relative h-[400px] glass p-12 flex flex-col justify-between preserve-3d cursor-none"
              >
                <div className="text-white/20 group-hover:text-white transition-colors duration-500">
                  {React.cloneElement(service.icon as React.ReactElement<any>, { size: 48 })}
                </div>
                <div>
                  <h3 className="text-3xl font-display font-bold uppercase tracking-tighter mb-4">
                    {service.title}
                  </h3>
                  <div className="w-0 group-hover:w-full h-px bg-white transition-all duration-700" />
                </div>
                
                {/* Decorative 3D background inside card */}
                <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 overflow-hidden">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/20 rounded-full animate-ping" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Marquee text="3D Design • Animation • Interface" reverse />

      {/* Artistic Quote Section */}
      <section className="h-screen flex items-center justify-center px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, filter: "blur(50px)" }}
          whileInView={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 2 }}
          className="text-center max-w-4xl"
        >
          <h3 className="text-4xl md:text-7xl font-display font-bold italic tracking-tighter leading-tight">
            "Design is not just what it looks like and feels like. Design is how it works in three dimensions."
          </h3>
        </motion.div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative z-10 py-64 px-8 bg-white text-black overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-24">
            {/* 3D Letter Animation Area */}
            <div className="w-full lg:w-1/2 h-[400px] md:h-[600px] relative">
              <Canvas camera={{ position: [0, 0, 8], fov: 35 }}>
                <Suspense fallback={null}>
                  <LetterScene />
                </Suspense>
              </Canvas>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[300px] h-[300px] border border-black/5 rounded-full animate-ping" />
              </div>
            </div>
            
            <div className="flex flex-col gap-12 items-start lg:w-1/2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-4xl md:text-6xl font-display font-bold tracking-tighter uppercase mb-6 leading-tight">
                  Готовы превратить вашу идею в цифровое произведение искусства?
                </h2>
                <p className="text-xl font-medium opacity-60 mb-8">
                  Свяжитесь со мной для обсуждения вашего проекта.
                </p>
                
                <a 
                  href="https://t.me/scupaet" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex items-center gap-6 text-3xl md:text-5xl font-display font-bold hover:tracking-widest transition-all duration-500"
                >
                  <span>@SCUPAET</span>
                  <div className="w-16 h-16 border border-black rounded-full flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                    <Send className="w-6 h-6" />
                  </div>
                </a>
              </motion.div>

              <div className="flex gap-6 pt-12 border-t border-black/10 w-full">
                <a href="https://t.me/x0quit" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity flex items-center gap-2 font-bold uppercase tracking-widest text-xs">
                  <Send className="w-4 h-4" /> Telegram
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 p-12 bg-white text-black border-t border-black/10 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] uppercase tracking-[0.5em] font-bold">
        <div>© 2026 ARTISTIC PORTFOLIO</div>
        <div className="flex gap-12">
          <span className="hover:underline cursor-pointer">Privacy</span>
          <span className="hover:underline cursor-pointer">Terms</span>
        </div>
        <div>Minimalism meets 3D</div>
      </footer>

      {/* Custom Cursor Artistic Element (Optional, but user said "don't change cursor", so I'll add a following element instead) */}
      <motion.div 
        className="fixed top-0 left-0 w-8 h-8 border border-white rounded-full pointer-events-none z-[9999] mix-blend-difference"
        animate={{ 
          scale: [1, 1.5, 1],
          opacity: [0.5, 1, 0.5]
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      {/* Global Blur Transition Overlay */}
      <motion.div 
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        className="fixed inset-0 bg-black z-[100] pointer-events-none backdrop-blur-3xl"
      />
    </div>
  );
}
