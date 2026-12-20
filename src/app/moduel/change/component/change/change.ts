import { Component } from '@angular/core';

@Component({
  selector: 'app-change',
  standalone: false,
  templateUrl: './change.html',
  styleUrl: './change.css',
})
export class Change {
  sections = [
    {
      icon: 'bi-clock-history',
      title: 'مدة الاستبدال والإرجاع (72 ساعة)',
      open: true,
      items: [
        'الاستبدال متاح خلال 72 ساعة من استلام الطلب.',
        'يجب أن يكون المنتج غير مستخدم وبحالته الأصلية الكاملة مع كافة الملحقات والتغليف.'
      ]
    },
    {
      icon: 'bi-shield-check',
      title: 'شروط قبول الاستبدال',
      open: true,
      items: [
        'لأسباب تتعلق بالسلامة العامة وجودة العناية الشخصية، لا يُقبل إرجاع أو استبدال المنتجات المفتوحة أو المستخدمة مثل الكريمات والسيرومات.',
        'التأكد من عدم فتح الختم المصنعي أو إتلاف العبوة الخارجية.',
        'التواصل مع فريق خدمة العملاء خلال المهلة المحددة مع رقم الطلب.'
      ]
    },
    {
      icon: 'bi-headset',
      title: 'خطوات تقديم طلب الاستبدال',
      open: false,
      items: [
        'التواصل عبر صفحة الدعم الفني أو الاتصال المباشر على الرقم 0784529784.',
        'تزويد الفريق برقم الطلب وصورة واضحة لحالة المنتج.',
        'يتم تنسيق الاستبدال عبر المندوب بأسرع وقت ممكن.'
      ]
    }
  ];

  toggle(index: number): void {
    this.sections[index].open = !this.sections[index].open;
  }
}
