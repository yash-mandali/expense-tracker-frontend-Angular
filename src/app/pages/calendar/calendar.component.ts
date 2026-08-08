import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { Transaction } from '../../models';

interface CalendarDay {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  transactions: Transaction[];
  totalIncome: number;
  totalExpense: number;
}

@Component({
  selector: 'app-calendar',
  imports: [DatePipe],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
  currentDate = signal(new Date());
  transactions = signal<Transaction[]>([]);
  selectedDate = signal<Date | null>(null);
  loading = signal(true);

  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  calendarDays = computed(() => {
    const year = this.currentDate().getFullYear();
    const month = this.currentDate().getFullYear();
    const firstDay = new Date(year, this.currentDate().getMonth(), 1);
    const lastDay = new Date(year, this.currentDate().getMonth() + 1, 0);
    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days: CalendarDay[] = [];
    const today = new Date();

    // Previous month days
    const prevMonthLastDay = new Date(year, this.currentDate().getMonth(), 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      const date = new Date(year, this.currentDate().getMonth() - 1, prevMonthLastDay - i);
      days.push(this.createCalendarDay(date, false, today));
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const date = new Date(year, this.currentDate().getMonth(), i);
      days.push(this.createCalendarDay(date, true, today));
    }

    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const date = new Date(year, this.currentDate().getMonth() + 1, i);
      days.push(this.createCalendarDay(date, false, today));
    }

    return days;
  });

  selectedDateTransactions = computed(() => {
    const selected = this.selectedDate();
    if (!selected) return [];
    return this.getTransactionsForDate(selected);
  });

  selectedDateTotals = computed(() => {
    const txs = this.selectedDateTransactions();
    return {
      income: txs.filter(t => t.transactionType === 'Income').reduce((sum, t) => sum + t.amount, 0),
      expense: txs.filter(t => t.transactionType === 'Expense').reduce((sum, t) => sum + t.amount, 0),
      count: txs.length
    };
  });

  currentMonthYear = computed(() => {
    const date = this.currentDate();
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  });

  constructor(
    public auth: AuthService,
    private txService: TransactionService
  ) {}

  ngOnInit() {
    this.loadTransactions();
  }

  loadTransactions() {
    this.loading.set(true);
    this.txService.getAll(this.auth.getUserId()).subscribe(data => {
      this.transactions.set(data);
      this.loading.set(false);
    });
  }

  createCalendarDay(date: Date, isCurrentMonth: boolean, today: Date): CalendarDay {
    const transactions = this.getTransactionsForDate(date);
    return {
      date,
      dayNumber: date.getDate(),
      isCurrentMonth,
      isToday: date.toDateString() === today.toDateString(),
      transactions,
      totalIncome: transactions.filter(t => t.transactionType === 'Income').reduce((sum, t) => sum + t.amount, 0),
      totalExpense: transactions.filter(t => t.transactionType === 'Expense').reduce((sum, t) => sum + t.amount, 0)
    };
  }

  getTransactionsForDate(date: Date): Transaction[] {
    const dateStr = date.toDateString();
    return this.transactions().filter(t => {
      const txDate = new Date(t.transactionDate);
      return txDate.toDateString() === dateStr;
    });
  }

  prevMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() - 1, 1));
    this.selectedDate.set(null);
  }

  nextMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() + 1, 1));
    this.selectedDate.set(null);
  }

  goToToday() {
    this.currentDate.set(new Date());
    this.selectedDate.set(new Date());
  }

  selectDate(date: Date) {
    this.selectedDate.set(date);
  }

  closeDetails() {
    this.selectedDate.set(null);
  }

  formatSelectedDate(): string {
    const date = this.selectedDate();
    if (!date) return '';
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
}
