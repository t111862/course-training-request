import type { Dictionary } from "@/dictionaries/en";

export const ar: Dictionary = {
  siteName: "طلبات التدريب",
  siteDescription: "طلبات التدريب المقدمة من الموظفين إلى مديرهم.",
  skipToContent: "انتقل إلى المحتوى",
  language: { label: "اللغة", en: "English", ar: "العربية" },
  home: {
    title: "الطلبات المقدمة",
    intro: "جميع طلبات التدريب التي أرسلها موظفوك، من الأحدث إلى الأقدم.",
  },
  filters: {
    searchLabel: "البحث في الطلبات",
    searchPlaceholder: "الدورة أو الموظف أو الإدارة",
    statusLabel: "التصفية حسب الحالة",
    all: "الكل",
  },
  status: { pending: "قيد المراجعة", approved: "مقبول", rejected: "مرفوض" },
  fields: {
    starts: "البدء",
    course: "الدورة",
    employee: "الموظف",
    submitted: "تاريخ التقديم",
    duration: "المدة",
    cost: "التكلفة",
    status: "الحالة",
  },
  currency: "د.ك",
  days: {
    one: "يوم واحد",
    two: "يومان",
    few: "{count} أيام",
    many: "{count} يومًا",
    other: "{count} يوم",
  },
  results: {
    zero: "لا توجد طلبات",
    one: "طلب واحد",
    two: "طلبان",
    few: "{count} طلبات",
    many: "{count} طلبًا",
    other: "{count} طلب",
  },
  empty: {
    title: "لا توجد طلبات مطابقة",
    body: "جرّب كلمة أخرى أو حالة مختلفة.",
    action: "مسح التصفية",
  },
  notFound: {
    title: "الصفحة غير موجودة",
    body: "هذه الصفحة غير موجودة أو تم نقلها.",
    action: "الذهاب إلى الطلبات",
  },
};
