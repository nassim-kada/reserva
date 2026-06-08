"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Phone, Mail, Shield, Heart, Camera, MapPin, Building2, Stethoscope, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useFavorites, useDoctorSettings, useUpdateDoctorSettings, useSpecialties } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const navigate = router.push;
  const { toast } = useToast();
  const { t } = useLang();
  const [editing, setEditing] = useState(false);

  // user-level fields
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  // doctor-level fields
  const [specialtyId, setSpecialtyId] = useState<string>("");
  const [clinicName, setClinicName] = useState("");
  const [clinicPhone, setClinicPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: favorites } = useFavorites();
  const { data: doctorSettings } = useDoctorSettings(user?.role === "doctor");
  const { data: specialties } = useSpecialties();
  const updateDoctorSettings = useUpdateDoctorSettings();

  // Sync doctor fields when settings load or editing begins
  useEffect(() => {
    if (doctorSettings) {
      setSpecialtyId(doctorSettings.specialtyId ? String(doctorSettings.specialtyId) : "");
      setClinicName(doctorSettings.clinicName ?? "");
      setClinicPhone(doctorSettings.phone ?? "");
      setAddress(doctorSettings.address ?? "");
      setCity(doctorSettings.city ?? "");
    }
  }, [doctorSettings]);

  useEffect(() => {
    if (user === null) {
      router.push("/login");
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  async function handleSave() {
    setSaving(true);
    try {
      await apiFetch("/users/profile", { method: "PATCH", body: JSON.stringify({ name, phone }) });
      if (user!.role === "doctor") {
        await updateDoctorSettings.mutateAsync({
          clinicName,
          address,
          city,
          phone: clinicPhone,
          ...(specialtyId ? { specialtyId: Number(specialtyId) } : {}),
        });
      }
      await refreshUser();
      setEditing(false);
      toast({ title: "Profil mis à jour" });
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      await apiFetch("/auth/account", { method: "DELETE" });
      localStorage.removeItem("token");
      navigate("/");
      window.location.reload();
    } catch (e) {
      toast({ title: "Erreur", description: e instanceof Error ? e.message : "Échec de la suppression", variant: "destructive" });
      setDeleting(false);
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: t("error"), description: "Image must be under 2MB", variant: "destructive" });
      return;
    }
    setUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target?.result as string;
        await apiFetch("/users/profile", { method: "PATCH", body: JSON.stringify({ avatarUrl: dataUrl }) });
        await refreshUser();
        toast({ title: t("uploadPhoto") + " ✓" });
        setUploadingPhoto(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
      setUploadingPhoto(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-6">{t("myProfile")}</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-600 to-navy-700 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0)
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-teal-600 hover:bg-teal-700 flex items-center justify-center shadow-md transition-colors"
            >
              {uploadingPhoto
                ? <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                : <Camera className="w-3.5 h-3.5 text-white" />
              }
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
            <p className="text-sm text-gray-500">{user.email}</p>
            <Badge className="mt-1 capitalize bg-teal-100 text-teal-700 border-0">{user.role}</Badge>
          </div>
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <Label>{t("fullName")}</Label>
              <Input value={name} onChange={e => setName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>{t("phoneOptional")}</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1" />
            </div>

            {user.role === "doctor" && (
              <>
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Informations du cabinet</p>
                </div>
                <div>
                  <Label>Spécialité</Label>
                  <select
                    value={specialtyId}
                    onChange={e => setSpecialtyId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <option value="">Sélectionner une spécialité</option>
                    {specialties?.map(s => (
                      <option key={s.id} value={String(s.id)}>
                        {s.nameFr ?? s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Nom du cabinet</Label>
                  <Input
                    value={clinicName}
                    onChange={e => setClinicName(e.target.value)}
                    placeholder="Ex: Cabinet médical El Shifa"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Téléphone du cabinet</Label>
                  <Input
                    type="tel"
                    value={clinicPhone}
                    onChange={e => setClinicPhone(e.target.value)}
                    placeholder="Ex: 023 XX XX XX"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Adresse exacte</Label>
                  <Input
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Ex: 12 Rue des Frères Bouadou"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Commune / Wilaya</Label>
                  <Input
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="Ex: Alger"
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(false)} className="flex-1">{t("cancel")}</Button>
              <Button onClick={handleSave} disabled={saving} className="flex-1 bg-teal-600 hover:bg-teal-700">
                {saving ? "..." : t("saveChanges")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <User className="w-4 h-4 text-gray-400" /> {user.name}
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <Mail className="w-4 h-4 text-gray-400" /> {user.email}
            </div>
            {user.phone && (
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Phone className="w-4 h-4 text-gray-400" /> {user.phone}
              </div>
            )}
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <Shield className="w-4 h-4 text-gray-400" /> <span className="capitalize">{user.role}</span>
            </div>

            {user.role === "doctor" && doctorSettings && (
              <>
                <div className="border-t border-gray-100 pt-3 mt-1" />
                {doctorSettings.specialty && (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Stethoscope className="w-4 h-4 text-teal-400" />
                    <span>{doctorSettings.specialty}</span>
                  </div>
                )}
                <div className="flex items-start gap-3 text-sm text-gray-700">
                  <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  {doctorSettings.clinicName
                    ? <span className="font-medium">{doctorSettings.clinicName}</span>
                    : <span className="text-gray-400 italic">Cabinet non renseigné</span>
                  }
                </div>
                {doctorSettings.phone ? (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Phone className="w-4 h-4 text-teal-400" />
                    <span>{doctorSettings.phone}</span>
                    <span className="text-xs text-gray-400">(cabinet)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-sm text-gray-400 italic">
                    <Phone className="w-4 h-4" /> Tél. cabinet non renseigné
                  </div>
                )}
                <div className="flex items-start gap-3 text-sm text-gray-700">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  {(doctorSettings.address || doctorSettings.city) ? (
                    <span>{[doctorSettings.address, doctorSettings.city].filter(Boolean).join(", ")}, Algérie</span>
                  ) : (
                    <span className="text-gray-400 italic">Adresse non renseignée</span>
                  )}
                </div>
              </>
            )}

            <Button
              onClick={() => {
                setName(user.name);
                setPhone(user.phone ?? "");
                setEditing(true);
              }}
              variant="outline"
              size="sm"
              className="mt-2"
            >
              {t("editProfile")}
            </Button>
          </div>
        )}
      </div>

      {user.role === "patient" && favorites && favorites.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-400" /> {t("favoriteDoctors")} ({favorites.length})
          </h3>
          <div className="space-y-3">
            {favorites.map(doc => (
              <button
                key={doc.id}
                onClick={() => navigate(`/doctors/${doc.id}`)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-teal-600 to-navy-700 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {doc.avatarUrl
                    ? <img src={doc.avatarUrl} alt={doc.name} className="w-full h-full object-cover" />
                    : doc.name.charAt(0)
                  }
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{doc.name}</p>
                  <p className="text-xs text-gray-500">{doc.specialty} · {doc.city}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h3 className="font-semibold text-red-700 mb-1 flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4" /> Zone dangereuse
        </h3>
        <p className="text-xs text-red-600 mb-4">
          La suppression de votre compte est définitive. Toutes vos données seront effacées et ne pourront pas être récupérées.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="border-red-300 text-red-600 hover:bg-red-100 hover:text-red-700 hover:border-red-400"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="w-3.5 h-3.5 mr-1.5" />
          Supprimer mon compte
        </Button>
      </div>

      {/* Confirmation modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => !deleting && setConfirmDelete(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <h2 className="font-bold text-gray-900">Supprimer le compte</h2>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              Cette action est <strong>irréversible</strong>. Votre compte,{" "}
              {user.role === "doctor"
                ? "vos ordonnances, templates, rendez-vous et toutes vos données"
                : "vos rendez-vous, favoris et toutes vos données"}{" "}
              seront définitivement supprimés.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Annuler
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={handleDeleteAccount}
                disabled={deleting}
              >
                {deleting ? "Suppression..." : "Confirmer"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
