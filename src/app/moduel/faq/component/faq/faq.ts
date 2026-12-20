import { Component } from '@angular/core';

@Component({
  selector: 'app-faq',
  standalone: false,
  templateUrl: './faq.html',
  styleUrl: './faq.css',
})
export class Faq {
  searchTerm = '';

  faqs = [
    {
      question: 'هل المنتجات أصلية 100%؟',
      answer: 'نعم، جميع منتجاتنا أصلية 100% ونتعامل مباشرة مع موزعين معتمدين وعلامات تجارية موثوقة.',
      open: true
    },
    {
      question: 'كم مدة التوصيل داخل العراق؟',
      answer: 'التوصيل لجميع محافظات العراق خلال يومين، أما البصرة وأطرافها خلال يوم واحد فقط.',
      open: false
    },
    {
      question: 'ما هي أجور التوصيل؟',
      answer: 'أجور التوصيل 5 آلاف دينار لجميع المحافظات، و3 آلاف للبصرة، و4 آلاف لأطراف البصرة.',
      open: false
    },
    {
      question: 'هل يمكنني استبدال أو إرجاع المنتج؟',
      answer: 'نعم، يمكن الاستبدال خلال 72 ساعة من استلام الطلب بشرط أن يكون المنتج غير مستخدم وفي حالته الأصلية.',
      open: false
    },
    {
      question: 'هل تقدمون استشارات مجانية؟',
      answer: 'نعم، نقدم استشارة أولية مجانية لمساعدتك في اختيار الروتين والمنتجات المناسبة لبشرتك.',
      open: false
    },
    {
      question: 'كيف أتابع طلبي؟',
      answer: 'يمكنك متابعة حالة كل طلب من صفحة "طلباتي" داخل حسابك، أو التواصل مع فريق الدعم الفني.',
      open: false
    },
    {
      question: 'هل الشحن متوفر لكل المحافظات؟',
      answer: 'نعم، نوصل لجميع محافظات العراق.',
      open: false
    },
    {
      question: 'ما هي طرق الدفع المتاحة؟',
      answer: 'الدفع نقداً عند الاستلام متاح حالياً لضمان راحتك واطمئنانك التام.',
      open: false
    },
    {
      question: 'هل المنتجات مناسبة للبشرة الحساسة؟',
      answer: 'نوفر مجموعة كبيرة من المنتجات المناسبة للبشرة الحساسة، ويمكنك طلب استشارة مجانية لمساعدتك في الاختيار.',
      open: false
    },
    {
      question: 'كيف أتواصل مع الدعم؟',
      answer: 'يمكنك إرسال رسالة من صفحة الدعم الفني أو الاتصال على 0784529784 خلال ساعات العمل.',
      open: false
    }
  ];

  get filteredFaqs() {
    const q = this.searchTerm.trim();
    if (!q) return this.faqs;
    return this.faqs.filter(f => f.question.includes(q) || f.answer.includes(q));
  }

  toggle(faq: { open: boolean }): void {
    faq.open = !faq.open;
  }
}
