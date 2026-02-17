"use client";

import Link from "next/link";
import {
  MonitorPlay,
  Sparkles,
  Presentation,
  Video,
  MousePointer,
  ScrollText,
  Palette,
  Camera,
  ArrowRight,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

function getFeatures(t: Locale) {
  return [
    {
      icon: Sparkles,
      title: t.landing.featureAITitle,
      description: t.landing.featureAIDesc,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
    {
      icon: Presentation,
      title: t.landing.featureSlidesTitle,
      description: t.landing.featureSlidesDesc,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      icon: Video,
      title: t.landing.featureRecordingTitle,
      description: t.landing.featureRecordingDesc,
      color: "text-red-500",
      bg: "bg-red-50",
    },
    {
      icon: MousePointer,
      title: t.landing.featureCursorTitle,
      description: t.landing.featureCursorDesc,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      icon: ScrollText,
      title: t.landing.featureTeleprompterTitle,
      description: t.landing.featureTeleprompterDesc,
      color: "text-green-500",
      bg: "bg-green-50",
    },
    {
      icon: Camera,
      title: t.landing.featureWebcamTitle,
      description: t.landing.featureWebcamDesc,
      color: "text-cyan-500",
      bg: "bg-cyan-50",
    },
    {
      icon: Palette,
      title: t.landing.featureBackgroundTitle,
      description: t.landing.featureBackgroundDesc,
      color: "text-pink-500",
      bg: "bg-pink-50",
    },
    {
      icon: MonitorPlay,
      title: t.landing.featureAspectTitle,
      description: t.landing.featureAspectDesc,
      color: "text-indigo-500",
      bg: "bg-indigo-50",
    },
  ];
}

export default function HomePage() {
  const t = useT();
  const features = getFeatures(t);

  const steps = [
    { step: "1", title: t.landing.step1Title, desc: t.landing.step1Desc },
    { step: "2", title: t.landing.step2Title, desc: t.landing.step2Desc },
    { step: "3", title: t.landing.step3Title, desc: t.landing.step3Desc },
    { step: "4", title: t.landing.step4Title, desc: t.landing.step4Desc },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <MonitorPlay className="h-10 w-10 text-blue-600" />
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
                {t.landing.title}
              </h1>
            </div>

            <p className="text-xl md:text-2xl text-gray-600 mb-4 leading-relaxed">
              {t.landing.subtitle}
            </p>

            <p className="text-base text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t.landing.description}
            </p>

            <div className="flex items-center justify-center gap-4">
              <Link
                href="/editor"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
              >
                {t.landing.startCreating}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-4 text-sm text-gray-400">
              {t.landing.freeToUse}
            </p>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
          {t.landing.featuresHeading}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="p-5 rounded-xl border border-gray-100 bg-white hover:shadow-lg transition-shadow"
            >
              <div
                className={`w-10 h-10 rounded-lg ${feature.bg} flex items-center justify-center mb-4`}
              >
                <feature.icon className={`h-5 w-5 ${feature.color}`} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
            {t.landing.howItWorksHeading}
          </h2>

          <div className="space-y-8">
            {steps.map((item) => (
              <div key={item.step} className="flex gap-5">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
            >
              {t.landing.getStartedNow}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <MonitorPlay className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-gray-900">{t.common.appName}</span>
        </div>
        <p className="text-sm text-gray-400">
          {t.landing.footer}
        </p>
        <p className="text-xs text-gray-300 mt-2">
          {t.landing.footerPrivacy}
        </p>
      </footer>
    </div>
  );
}
