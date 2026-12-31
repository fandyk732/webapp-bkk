'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Target, CheckCircle2, Loader2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import CareerSurveyModal from '@/app/dashboard/components/CareerSurveyModal';

export default function SurveyWrapper() {
  const supabase = createClient();
  const router = useRouter();

  const [showSurveyModal, setShowSurveyModal] = useState(false);
  const [checking, setChecking] = useState(false);
  const [hasFilled, setHasFilled] = useState(false);
  const [userProfile, setUserProfile] = useState<{
    id: string;
    name: string;
    kelas: string;
    major: string;
    phone: string;
  } | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserProfile({
        id: user.id,
        name: user.user_metadata?.full_name || user.user_metadata?.name || 'Siswa BKK',
        kelas: user.user_metadata?.kelas || 'XII',
        major: user.user_metadata?.major || 'Siswa',
        phone: user.user_metadata?.phone || '',
      });

      const { data: surveyData } = await supabase
        .from('student_surveys')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (surveyData) setHasFilled(true);
    };

    checkStatus();
  }, []);

  const handleOpenSurvey = async () => {
    setChecking(true);
    const { data: { user } } = await supabase.auth.getUser();
    setChecking(false);

    if (!user) {
      toast.info('Silakan login dengan akun Google terlebih dahulu untuk mengisi survei minat.');
      router.push('/login');
      return;
    }

    if (!userProfile) {
      setUserProfile({
        id: user.id,
        name: user.user_metadata?.full_name || user.user_metadata?.name || 'Siswa BKK',
        kelas: user.user_metadata?.kelas || 'XII',
        major: user.user_metadata?.major || 'Siswa',
        phone: user.user_metadata?.phone || '',
      });
    }

    setShowSurveyModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenSurvey}
        disabled={checking}
        className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border transition-all active:scale-95 ${
          hasFilled
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            : 'bg-white text-slate-700 border-slate-200 hover:border-primary/40 hover:text-primary shadow-sm'
        }`}
      >
        {checking ? (
          <Loader2 size={16} className="animate-spin" />
        ) : hasFilled ? (
          <CheckCircle2 size={16} />
        ) : (
          <Target size={16} />
        )}
        <span>{hasFilled ? 'Survei Minat Terisi' : 'Isi Survei Minat'}</span>
      </button>

      {showSurveyModal && userProfile && (
        <CareerSurveyModal
          userId={userProfile.id}
          studentProfile={{
            name: userProfile.name,
            kelas: userProfile.kelas,
            major: userProfile.major,
            phone: userProfile.phone,
          }}
          onSuccess={() => {
            setHasFilled(true);
            setShowSurveyModal(false);
          }}
          onClose={() => setShowSurveyModal(false)}
        />
      )}
    </>
  );
}