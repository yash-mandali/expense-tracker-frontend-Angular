import { Component, OnInit, signal, computed, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { CategoryService, CategoryWiseData } from '../../services/category.service';
import { TransactionSummary, Transaction } from '../../models';
import { ExportPdfComponent } from '../../components/shared/export-pdf/export-pdf.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink, ExportPdfComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('incomeChart') incomeChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('expenseChart') expenseChartRef!: ElementRef<HTMLCanvasElement>;

  summary = signal<TransactionSummary | null>(null);
  transactions = signal<Transaction[]>([]);
  showExportPdf = signal(false);
  incomeData = signal<CategoryWiseData[]>([]);
  expenseData = signal<CategoryWiseData[]>([]);
  loading = signal(true);

  recentTransactions = computed(() => this.transactions().slice(0, 5));

  private incomeChartInstance: Chart | null = null;
  private expenseChartInstance: Chart | null = null;

  readonly incomeColors = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5', '#059669', '#047857', '#065f46'];
  readonly expenseColors = ['#ef4444', '#f87171', '#fca5a5', '#fecaca', '#fee2e2', '#dc2626', '#b91c1c', '#991b1b'];

  constructor(
    public auth: AuthService,
    private txService: TransactionService,
    private catService: CategoryService
  ) {}

  ngOnInit() {
    this.txService.getSummary().subscribe(data => this.summary.set(data));
    this.txService.getAll(this.auth.getUserId()).subscribe(data => this.transactions.set(data));
    this.loadCategoryData();
  }

  ngAfterViewInit() {
    setTimeout(() => this.initCharts(), 500);
  }

  ngOnDestroy() {
    this.incomeChartInstance?.destroy();
    this.expenseChartInstance?.destroy();
  }

  loadCategoryData() {
    const userId = this.auth.getUserId();
    let incomeLoaded = false;
    let expenseLoaded = false;

    this.catService.getCategoryWiseData(userId, 'Income').subscribe(data => {
      this.incomeData.set(data);
      incomeLoaded = true;
      if (incomeLoaded && expenseLoaded) this.loading.set(false);
      this.updateCharts();
    });

    this.catService.getCategoryWiseData(userId, 'Expense').subscribe(data => {
      this.expenseData.set(data);
      expenseLoaded = true;
      if (incomeLoaded && expenseLoaded) this.loading.set(false);
      this.updateCharts();
    });
  }

  initCharts() {
    if (this.incomeChartRef?.nativeElement) {
      this.createChart(this.incomeChartRef.nativeElement, this.incomeData(), 'income');
    }
    if (this.expenseChartRef?.nativeElement) {
      this.createChart(this.expenseChartRef.nativeElement, this.expenseData(), 'expense');
    }
  }

  updateCharts() {
    if (this.incomeChartInstance && this.incomeData().length > 0) {
      this.updateChart(this.incomeChartInstance, this.incomeData());
    }
    if (this.expenseChartInstance && this.expenseData().length > 0) {
      this.updateChart(this.expenseChartInstance, this.expenseData());
    }
  }

  createChart(canvas: HTMLCanvasElement, data: CategoryWiseData[], type: 'income' | 'expense') {
    const colors = type === 'income' ? this.incomeColors : this.expenseColors;

    const chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.category),
        datasets: [{
          data: data.map(d => d.total),
          backgroundColor: colors.slice(0, data.length),
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleFont: { size: 13, weight: 'bold' },
            bodyFont: { size: 12 },
            padding: 12,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              label: function(context) {
                const value = context.parsed;
                const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const percentage = ((value / total) * 100).toFixed(1);
                return ` Rs. ${value.toLocaleString('en-IN')} (${percentage}%)`;
              }
            }
          }
        }
      }
    });

    if (type === 'income') {
      this.incomeChartInstance = chart;
    } else {
      this.expenseChartInstance = chart;
    }
  }

  updateChart(chart: Chart, data: CategoryWiseData[]) {
    chart.data.labels = data.map(d => d.category);
    chart.data.datasets[0].data = data.map(d => d.total);
    chart.update();
  }

  getIncomeColor(index: number): string {
    return this.incomeColors[index % this.incomeColors.length];
  }

  getExpenseColor(index: number): string {
    return this.expenseColors[index % this.expenseColors.length];
  }

  getUserName(): string {
    const profile = this.auth.userProfile();
    return profile?.fullName || `User #${this.auth.userId()}`;
  }

  get totalIncome(): number {
    return this.incomeData().reduce((sum, d) => sum + d.total, 0);
  }

  get totalExpense(): number {
    return this.expenseData().reduce((sum, d) => sum + d.total, 0);
  }
}
