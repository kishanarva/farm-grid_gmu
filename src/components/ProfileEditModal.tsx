import React, { useEffect, useState } from 'react';
import { getRoleProfile, RoleProfile, saveRoleProfile } from '../utils/session';
import { supabase } from '../lib/supabase';
import { compressImageFile } from '../utils/imageOptimize';

interface ProfileEditModalProps {
  role: 'farmer' | 'owner' | 'admin';
  onClose: () => void;
  onSaved: (profile: RoleProfile) => void;
}

const EXTRA_LABELS: Record<'farmer' | 'owner' | 'admin', string> = {
  farmer: 'Crops & Land Area',
  owner: 'Fleet Summary',
  admin: 'Designation / Role',
};

const LOCATION_LABELS: Record<'farmer' | 'owner' | 'admin', string> = {
  farmer: 'Farm Location',
  owner: 'Service Locations (Where You Provide Vehicles)',
  admin: 'Assigned Region',
};

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  role,
  onClose,
  onSaved,
}) => {
  const [form, setForm] = useState<RoleProfile>(() => getRoleProfile(role));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user || !active) return;
      const { data } = await supabase
        .from('user_profiles')
        .select('full_name, age, phone, email, location, business_name, primary_crop, avatar_url')
        .eq('id', authData.user.id)
        .maybeSingle();
      if (data && active) {
        setForm({
          name: data.full_name || '',
          age: data.age || 35,
          phone: data.phone || '',
          email: data.email || authData.user.email || '',
          location: data.location || '',
          extra: data.business_name || data.primary_crop || '',
          avatar: data.avatar_url || '',
        });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, 480, 0.8);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({ ...prev, avatar: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      saveRoleProfile(role, form);
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const updatePayload: Record<string, unknown> = {
          full_name: form.name.trim(),
          age: form.age,
          phone: form.phone.trim(),
          location: form.location.trim(),
          avatar_url: form.avatar,
        };
        if (role === 'owner') {
          updatePayload.business_name = form.extra.trim();
        } else if (role === 'farmer') {
          updatePayload.primary_crop = form.extra.trim();
        }
        await supabase.from('user_profiles').update(updatePayload).eq('id', authData.user.id);
      }
      onSaved(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg glass-card p-6 shadow-xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E5EAE5] pb-3">
          <div>
            <h2 className="font-headline text-[19px] font-bold text-[#17251C]">
              Edit {role.charAt(0).toUpperCase() + role.slice(1)} Profile
            </h2>
            <p className="text-[13px] text-[#718078]">
              Update your profile picture and personal details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="w-9 h-9 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Avatar Upload & Preview */}
          <div className="sm:col-span-2 p-4 rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#E9F5EA] text-[#075C35] font-headline text-[20px] font-bold flex items-center justify-center overflow-hidden shrink-0">
              {form.avatar ? (
                <img src={form.avatar} alt={form.name} className="w-full h-full object-cover" />
              ) : (
                initials || 'FG'
              )}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <label className="cursor-pointer w-fit px-4 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold hover:bg-[#D7ECD9]">
                <span>Upload Profile Picture</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.avatar}
                onChange={(e) => setForm((p) => ({ ...p, avatar: e.target.value }))}
                placeholder="Or paste photo URL..."
                className="w-full rounded-xl border border-[#E5EAE5] bg-white px-3 py-1.5 text-[12px]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">Age</label>
            <input
              type="number"
              min={18}
              max={100}
              value={form.age}
              onChange={(e) => setForm((p) => ({ ...p, age: Number(e.target.value) || 18 }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px] tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px] tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">
              {LOCATION_LABELS[role]}
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#718078]">
              {EXTRA_LABELS[role]}
            </label>
            <input
              type="text"
              value={form.extra}
              onChange={(e) => setForm((p) => ({ ...p, extra: e.target.value }))}
              className="rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5EAE5]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#E5EAE5] bg-white font-label text-[13px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

