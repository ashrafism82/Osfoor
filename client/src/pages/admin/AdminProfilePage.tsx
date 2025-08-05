import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Camera, Save, Eye, EyeOff } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const profileUpdateSchema = z.object({
  fullName: z.string().min(2, "الاسم الكامل مطلوب"),
  email: z.string().email("عنوان بريد إلكتروني صحيح مطلوب"),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل").optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => {
  if (data.newPassword && !data.currentPassword) {
    return false;
  }
  if (data.newPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "كلمة المرور الجديدة وتأكيدها يجب أن يكونا متطابقين",
});

type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>;

export default function AdminProfilePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Get current admin user
  const { data: currentUser, isLoading } = useQuery({
    queryKey: ["/api/admin/me"],
  });

  const form = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: (currentUser as any)?.fullName || "",
      email: (currentUser as any)?.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Reset form when user data loads
  if (currentUser && !form.getValues().fullName) {
    form.reset({
      fullName: (currentUser as any).fullName,
      email: (currentUser as any).email,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  }

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileUpdateForm) => {
      const updateData: any = {
        fullName: data.fullName,
        email: data.email,
      };

      if (data.newPassword && data.currentPassword) {
        updateData.password = data.newPassword;
        updateData.currentPassword = data.currentPassword;
      }

      const response = await apiRequest("PUT", `/api/admin/users/${(currentUser as any).id}`, updateData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم التحديث بنجاح",
        description: "تم تحديث ملفك الشخصي بنجاح",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
      // Clear password fields
      form.setValue("currentPassword", "");
      form.setValue("newPassword", "");
      form.setValue("confirmPassword", "");
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message || "حدث خطأ أثناء تحديث الملف الشخصي",
        variant: "destructive",
      });
    },
  });

  // Simple file upload handler
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "نوع ملف غير صحيح",
        description: "يرجى رفع ملف صورة فقط",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "حجم الملف كبير جداً",
        description: "يجب أن يكون حجم الصورة أقل من 5 ميجابايت",
        variant: "destructive",
      });
      return;
    }

    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/admin/profile-photo/direct-upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.photoUrl) {
        throw new Error('No photo URL returned');
      }

      // Update the user's profile photo in the database
      await apiRequest("PUT", `/api/admin/users/${(currentUser as any).id}/profile-photo`, { 
        profilePhotoURL: result.photoUrl 
      });

      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
      toast({
        title: "تم تحديث الصورة",
        description: "تم تحديث صورة الملف الشخصي بنجاح",
      });

      // Clear the input
      event.target.value = '';
    } catch (error) {
      console.error("Photo upload error:", error);
      toast({
        title: "خطأ في رفع الصورة",
        description: "تعذر رفع صورة الملف الشخصي. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      </AdminLayout>
    );
  }

  const roleNames = {
    manager: "مدير",
    editor: "محرر",
    ad_executive: "مدير إعلانات",
    social_media_specialist: "أخصائي وسائل التواصل",
    support_specialist: "أخصائي دعم",
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3">
          <User className="h-6 w-6 text-orange-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">الملف الشخصي</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Photo Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-right">صورة الملف الشخصي</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="flex justify-center">
                {(currentUser as any)?.profilePhotoUrl ? (
                  <img
                    src={(currentUser as any).profilePhotoUrl}
                    alt="صورة الملف الشخصي"
                    className="w-24 h-24 rounded-full object-cover border-4 border-orange-200"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center border-4 border-orange-200">
                    <User className="h-12 w-12 text-orange-600" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="photo-upload" className="cursor-pointer">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full"
                    disabled={uploadingPhoto}
                    asChild
                  >
                    <span>
                      <Camera className="h-4 w-4 ml-2" />
                      {uploadingPhoto ? "جاري الرفع..." : "تغيير الصورة"}
                    </span>
                  </Button>
                </Label>
                <Input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                />
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>{roleNames[(currentUser as any)?.role as keyof typeof roleNames] || (currentUser as any)?.role}</p>
                <p className="text-xs">تم الانضمام: {(currentUser as any)?.createdAt ? new Date((currentUser as any).createdAt).toLocaleDateString("en-GB") : "غير محدد"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-right">معلومات الحساب</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit((data) => updateProfileMutation.mutate(data))} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName" className="text-right block mb-2">الاسم الكامل</Label>
                    <Input
                      id="fullName"
                      {...form.register("fullName")}
                      className="text-right"
                      dir="rtl"
                    />
                    {form.formState.errors.fullName && (
                      <p className="text-red-500 text-sm mt-1 text-right">
                        {form.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-right block mb-2">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      className="text-right"
                      dir="rtl"
                    />
                    {form.formState.errors.email && (
                      <p className="text-red-500 text-sm mt-1 text-right">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Password Change Section */}
                <div className="border-t pt-4 mt-6">
                  <h3 className="font-semibold text-right mb-4">تغيير كلمة المرور</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="relative">
                      <Label htmlFor="currentPassword" className="text-right block mb-2">كلمة المرور الحالية</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrentPassword ? "text" : "password"}
                          {...form.register("currentPassword")}
                          className="text-right pr-10"
                          dir="rtl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Label htmlFor="newPassword" className="text-right block mb-2">كلمة المرور الجديدة</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          {...form.register("newPassword")}
                          className="text-right pr-10"
                          dir="rtl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {form.formState.errors.newPassword && (
                        <p className="text-red-500 text-sm mt-1 text-right">
                          {form.formState.errors.newPassword.message}
                        </p>
                      )}
                    </div>

                    <div className="relative">
                      <Label htmlFor="confirmPassword" className="text-right block mb-2">تأكيد كلمة المرور</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          {...form.register("confirmPassword")}
                          className="text-right pr-10"
                          dir="rtl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {form.formState.errors.confirmPassword && (
                        <p className="text-red-500 text-sm mt-1 text-right">
                          {form.formState.errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    {updateProfileMutation.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2"></div>
                    ) : (
                      <Save className="h-4 w-4 ml-2" />
                    )}
                    حفظ التغييرات
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}