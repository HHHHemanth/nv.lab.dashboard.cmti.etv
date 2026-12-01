"use client"
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion"
import { DashboardLayout } from "../../components/dashboard-layout2"
import BlurText from "../../components/BlurText";
import EngHeroSection from "../../components/EngHeroSection";
import FooterSection from "../../components/FooterSection";
import EnergyTimeDomainGraph from "../../components/EnergyTimeDomain";
import EnergyFFTGraph from "@/components/EnergyFFTGraph";
import EnergyTimeDomainGraph2 from "../../components/EnergyTimeDomain2";
import EnergyFFTGraph2 from "@/components/EnergyFFTGraph2";
import EnergyTimeDomainGraph3 from "../../components/EnergyTimeDomain3";
import EnergyFFTGraph3 from "@/components/EnergyFFTGraph3";
import DiagnosisCard from "@/components/DiagnosisCard";
export default function EnergyPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
        // no ease needed here typically
      },
    },
  };

  function ScrollOnHash() {
    const pathname = usePathname();
    useEffect(() => {
      if (typeof window === "undefined") return;
      const hash = window.location.hash;
      if (!hash) return;
      setTimeout(() => {
        const id = hash.replace("#", "");
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }, [pathname]);
    return null;
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] as any,
      },
    },
  };

  return (
    <DashboardLayout>
      <DiagnosisCard />
      <ScrollOnHash />        {/* render it here */}

      <motion.div
        className="mt-20 max-w-6xl mx-auto space-y-12"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <section id="eng-hero-section">
          {/* Hero Section */}
          <EngHeroSection itemVariants={itemVariants} />
        </section>
        
        <BlurText
          text="Current Analysis"
          delay={300}
          animateBy="words"
          direction="top"
          className="text-5xl mb-10 font-bold mt-20"
        />
        <EnergyTimeDomainGraph />
        <EnergyFFTGraph />
        <BlurText
          text="Voltage Analysis"
          delay={300}
          animateBy="words"
          direction="top"
          className="text-5xl mb-10 font-bold mt-20"
        />
        <EnergyTimeDomainGraph2 />
        <EnergyFFTGraph2 />
        <BlurText
          text="Power Analysis"
          delay={300}
          animateBy="words"
          direction="top"
          className="text-5xl mb-10 font-bold mt-20"
        />
        <EnergyTimeDomainGraph3 />
        <EnergyFFTGraph3 />
        <FooterSection />
      </motion.div>

    </DashboardLayout>


  )




}