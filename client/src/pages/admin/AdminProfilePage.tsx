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
import { ObjectUploader } from "@/components/ObjectUploader";
import { apiRequest } from "@/lib/queryClient";
import type { UploadResult } from "@uppy/core";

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

  // Profile photo upload - try presigned URL first, fallback to direct upload
  const handleGetUploadParameters = async () => {
    try {
      const response = await apiRequest("POST", "/api/admin/profile-photo/upload");
      const data = await response.json();
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      console.error("Presigned URL failed, using direct upload:", error);
      // If presigned URL fails, use direct upload endpoint
      return {
        method: "POST" as const,
        url: "/api/admin/profile-photo/direct-upload",
        formData: true,
      };
    }
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      
      // Handle both direct upload and presigned URL responses
      let photoURL = uploadedFile.uploadURL;
      
      // If direct upload was used, the response will be in a different format
      if (uploadedFile.response && typeof uploadedFile.response === 'object') {
        const responseData = uploadedFile.response as any;
        if (responseData.photoUrl) {
          photoURL = responseData.photoUrl;
        }
      }

      if (!photoURL) {
        console.error("No photo URL found in upload result:", uploadedFile);
        toast({
          title: "خطأ في الرفع",
          description: "لم يتم الحصول على رابط الصورة",
          variant: "destructive",
        });
        return;
      }

      try {
        await apiRequest("PUT", `/api/admin/users/${(currentUser as any).id}/profile-photo`, { 
          profilePhotoURL: photoURL 
        });

        queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
        toast({
          title: "تم تحديث الصورة",
          description: "تم تحديث صورة الملف الشخصي بنجاح",
        });
      } catch (error) {
        console.error("Error updating profile photo:", error);
        toast({
          title: "خطأ في تحديث الصورة",
          description: "حدث خطأ أثناء حفظ صورة الملف الشخصي",
          variant: "destructive",
        });
      }
    } else {
      console.error("Upload failed:", result);
      toast({
        title: "فشل رفع الصورة",
        description: "تعذر رفع صورة الملف الشخصي. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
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

              <ObjectUploader
                maxNumberOfFiles={1}
                maxFileSize={5242880} // 5MB
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="w-full"
              >
                <Camera className="h-4 w-4 ml-2" />
                تغيير الصورة
              </ObjectUploader>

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