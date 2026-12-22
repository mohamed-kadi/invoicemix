export const accounts = {
  en: {
    plans: "Plans", signIn: "Sign in", signUp: "Sign up", guest: "Continue as guest",
    heading: "Choose how you work", intro: "Guest is available today. Free and Pro are planned, and pricing hasn’t been set.",
    now: "Available now", soon: "Coming soon", preview: "Account preview",
    notice: "Sign-in and registration aren’t available yet. You can use the full invoice finder as a guest.",
    email: "Email address", password: "Password", name: "Full name", switchIn: "Already have an account?", switchUp: "New to InvoiceMix?",
    compare: "Compare plans", review: "Preview signup",
    tiers: [
      ["Guest", "For a quick payment check", "Enter invoices or upload a file", "Match exact totals or set a tolerance", "Export CSV and save scenarios in this browser"],
      ["Free", "For regular reconciliation", "Everything in Guest", "Save scenarios to your account", "Reopen searches across devices"],
      ["Pro", "For finance teams", "Everything in Free", "Match multiple payments in one batch", "Share a workspace and reports with your team"],
    ],
  },
  fr: {
    plans: "Offres", signIn: "Connexion", signUp: "Inscription", guest: "Continuer sans compte",
    heading: "Choisissez votre offre", intro: "Le mode invité est disponible. Les offres Gratuite et Pro sont en préparation. Les tarifs restent à définir.",
    now: "Disponible", soon: "À venir", preview: "Aperçu du compte",
    notice: "La connexion et l’inscription ne sont pas encore disponibles. Toutes les fonctions actuelles restent accessibles sans compte.",
    email: "Adresse e-mail", password: "Mot de passe", name: "Nom complet", switchIn: "Déjà un compte ?", switchUp: "Nouveau sur InvoiceMix ?",
    compare: "Comparer les offres", review: "Aperçu de l’inscription",
    tiers: [
      ["Invité", "Pour vérifier un paiement", "Saisie manuelle ou import de fichier", "Montant exact ou écart autorisé", "Export CSV et scénarios dans ce navigateur"],
      ["Gratuite", "Pour les rapprochements réguliers", "Toutes les fonctions du mode invité", "Sauvegarde dans votre compte", "Accès à vos recherches sur plusieurs appareils"],
      ["Pro", "Pour les équipes financières", "Toutes les fonctions de l’offre gratuite", "Traitement de plusieurs paiements par lot", "Espace de travail et rapports partagés"],
    ],
  },
  ar: {
    plans: "الخطط", signIn: "تسجيل الدخول", signUp: "إنشاء حساب", guest: "المتابعة كضيف",
    heading: "اختر ما يناسب عملك", intro: "وضع الضيف متاح الآن. نخطط لإطلاق الخطتين المجانية والاحترافية ولم نحدّد الأسعار بعد.",
    now: "متاح الآن", soon: "قريبًا", preview: "معاينة الحساب",
    notice: "تسجيل الدخول وإنشاء الحسابات غير متاحين حاليًا. يمكنك استخدام كل أدوات مطابقة الفواتير كضيف.",
    email: "البريد الإلكتروني", password: "كلمة المرور", name: "الاسم الكامل", switchIn: "لديك حساب؟", switchUp: "جديد على InvoiceMix؟",
    compare: "مقارنة الخطط", review: "معاينة التسجيل",
    tiers: [
      ["ضيف", "للتحقق من دفعة واحدة", "إدخال الفواتير أو رفع ملف", "مطابقة تامة أو بفارق محدد", "تصدير CSV وحفظ السيناريوهات في هذا المتصفح"],
      ["مجانية", "للمطابقة المنتظمة", "كل مزايا الضيف", "حفظ السيناريوهات في حسابك", "فتح عمليات البحث من أجهزة مختلفة"],
      ["احترافية", "للفرق المالية", "كل مزايا الخطة المجانية", "مطابقة دفعات متعددة في وقت واحد", "مساحة عمل وتقارير مشتركة مع الفريق"],
    ],
  },
} as const;
