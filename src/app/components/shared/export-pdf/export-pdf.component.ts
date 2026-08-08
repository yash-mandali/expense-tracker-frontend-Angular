import { Component, signal, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ExportPdfService, PdfTransaction } from '../../../services/export-pdf.service';
import { AuthService } from '../../../services/auth.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-export-pdf',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './export-pdf.component.html',
  styleUrls: ['./export-pdf.component.css']
})
export class ExportPdfComponent {
  @Output() close = new EventEmitter<void>();
  @ViewChild('pdfTemplate') pdfTemplate!: ElementRef;

  loading = signal(false);
  toast = signal<{ message: string; type: 'success' | 'error' } | null>(null);
  transactions = signal<PdfTransaction[]>([]);

  form = {
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  };

  months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  years = [2024, 2025, 2026, 2027];

  constructor(
    private exportPdfService: ExportPdfService,
    private auth: AuthService
  ) {}

  onClose() {
    this.close.emit();
  }

  showToast(message: string, type: 'success' | 'error') {
    this.toast.set({ message, type });
    setTimeout(() => this.toast.set(null), 3000);
  }

  get totalIncome(): number {
    return this.transactions()
      .filter(t => t.transactionType === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get totalExpense(): number {
    return this.transactions()
      .filter(t => t.transactionType === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get balance(): number {
    return this.totalIncome - this.totalExpense;
  }

  get categoryWiseSpending(): { category: string; total: number }[] {
    const categoryMap = new Map<string, number>();
    this.transactions().forEach(t => {
      if (t.transactionType === 'Expense') {
        const current = categoryMap.get(t.categoryName) || 0;
        categoryMap.set(t.categoryName, current + t.amount);
      }
    });
    return Array.from(categoryMap.entries()).map(([category, total]) => ({ category, total }));
  }

  get monthName(): string {
    return this.months.find(m => m.value === this.form.month)?.name || '';
  }

  get today(): string {
    return new Date().toLocaleDateString('en-IN');
  }

  async generatePdf() {
    this.loading.set(true);

    const request = {
      userId: this.auth.getUserId(),
      fromDate: new Date(this.form.fromDate).toISOString(),
      toDate: new Date(this.form.toDate).toISOString(),
      month: this.form.month,
      year: this.form.year
    };

    this.exportPdfService.exportPdf(request).subscribe({
      next: async (data) => {
        this.transactions.set(data);

        await new Promise(r => setTimeout(r, 100));

        const element = this.pdfTemplate.nativeElement;

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth - 20;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let heightLeft = imgHeight;
        let position = 10;

        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - 20;

        while (heightLeft > 0) {
          position = heightLeft - imgHeight + 10;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
          heightLeft -= pageHeight - 20;
        }

        pdf.save(`ExpenseTracker_${this.monthName}_${this.form.year}.pdf`);

        this.loading.set(false);
        this.showToast('PDF downloaded successfully', 'success');
        setTimeout(() => this.onClose(), 1500);
      },
      error: (err) => {
        this.loading.set(false);
        this.showToast(err.error?.message || 'Failed to generate PDF', 'error');
      }
    });
  }
}
