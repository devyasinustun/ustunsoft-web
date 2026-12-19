import { z } from "zod";

const localizedText = z.object({ tr: z.string().min(1), en: z.string().min(1) });
const localizedList = z.object({
  tr: z.array(z.string().min(1)),
  en: z.array(z.string().min(1)),
});

const imageSchema = z.object({
  src: z.string().startsWith("/apps/"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
// Mağazada tek set varsa iki dil aynı görselleri listeler.
const localizedImages = z.object({ tr: z.array(imageSchema), en: z.array(imageSchema) });

// Uygulamanın kendi hesapları; sitedeki sırası SocialLinks'te sabit.
const socialSchema = z.object({
  instagram: z.url().startsWith("https://www.instagram.com/").optional(),
  tiktok: z.url().startsWith("https://www.tiktok.com/@").optional(),
  youtube: z.url().startsWith("https://www.youtube.com/@").optional(),
});
// Her dil kendi hesaplarını listeler; tek hesap varsa iki dilde aynı link yazılır.
const localizedSocial = z.object({ tr: socialSchema, en: socialSchema });

// Sunucuda veri tutan uygulamaların silme sayfası (Google Play'in istediği web adresi).
// Başlıklar ve e-posta adresi messages'tan gelir; buradakiler uygulamaya özel metinler.
const dataDeletionSchema = z.object({
  title: localizedText,
  metaDescription: localizedText,
  intro: localizedText,
  inAppSteps: localizedList,
  inAppNote: localizedText,
  emailSubject: localizedText,
  emailDetails: localizedText,
  emailDeadlineDays: z.number().int().positive(),
  deleted: localizedList,
  deletedNote: localizedText,
  kept: localizedList,
  keptNote: localizedText,
});

export const appSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    packageName: z.string().min(1),
    name: localizedText,
    category: z.enum(["game", "app"]),
    status: z.enum(["published", "coming-soon"]),
    featured: z.boolean(),
    // Ana sayfadaki öne çıkan kartında "Yeni" etiketi gösterir; yeniliği geçince kaldırılır.
    isNew: z.boolean().optional(),
    // Aynı indirme basamağında büyük olan önce gelir; verilmezse 0.
    priority: z.number().int().optional(),
    accentColor: z.string().regex(/^#[0-9a-f]{6}$/i),
    playUrl: z.url().optional(),
    shortDescription: localizedText,
    description: localizedText,
    features: localizedList,
    stats: z
      .object({
        // Google Play'in gösterdiği alt sınır (10K+ için 10000).
        downloads: z.number().int().nonnegative(),
        rating: z.number().min(1).max(5).optional(),
        // Google Play'deki oy sayısı; verilirse JSON-LD aggregateRating'e eklenir.
        ratingCount: z.number().int().positive().optional(),
      })
      .optional(),
    ageRating: z.string().optional(),
    // Google Play'deki ilk yayın tarihi, YYYY-MM-DD. Sıralamada kullanılır.
    releasedAt: z.iso.date().optional(),
    // YYYY-MM
    updatedAt: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional(),
    icon: z.string().startsWith("/apps/").optional(),
    screenshots: localizedImages,
    social: localizedSocial.optional(),
    dataDeletion: dataDeletionSchema.optional(),
  })
  .refine((app) => app.status !== "published" || app.playUrl, {
    message: "published uygulamada playUrl zorunlu",
    path: ["playUrl"],
  });

export const appsSchema = z.array(appSchema);

export type App = z.infer<typeof appSchema>;
export type AppImage = z.infer<typeof imageSchema>;
export type AppCategory = App["category"];
export type AppStatus = App["status"];
export type SocialPlatform = keyof z.infer<typeof socialSchema>;
