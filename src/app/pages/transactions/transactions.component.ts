import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { CategoryService } from '../../services/category.service';
import { Transaction, Category } from '../../models';
import { ExportPdfComponent } from '../../components/shared/export-pdf/export-pdf.component';

@Component({
  selector: 'app-transactions',
  imports: [FormsModule, CurrencyPipe, DatePipe, ExportPdfComponent],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {
  transactions = signal<Transaction[]>([]);
  filteredTransactions = signal<Transaction[]>([]);
  categories = signal<Category[]>([]);
  showForm = signal(false);
  showExportPdf = signal(false);
  editId = signal<number | null>(null);
  filterType = 'all';

  form = {
    transactionId: 0, userId: 0, categoryId: 0, amount: 0,
    description: '', transactionType: '', transactionDate: ''
  };

  constructor(
    private auth: AuthService,
    private txService: TransactionService,
    private catService: CategoryService
  ) {}

  ngOnInit() {
    this.form.userId = this.auth.getUserId();
    this.form.transactionDate = new Date().toISOString().split('T')[0];
    this.loadTransactions();
    this.loadCategories();
  }

  loadTransactions() {
    this.txService.getAll(this.auth.getUserId()).subscribe(data => {
      this.transactions.set(data);
      this.applyFilter();
    });
  }

  loadCategories() {
    this.catService.getAll(this.auth.getUserId()).subscribe(data => this.categories.set(data));
  }

  filteredCategories() {
    return this.categories().filter(c => c.type === this.form.transactionType);
  }

  onTypeChange() {
    this.form.categoryId = 0;
  }

  toggleForm() {
    if (this.showForm()) {
      this.resetForm();
    } else {
      this.showForm.set(true);
    }
  }

  applyFilter() {
    const filtered = this.filterType === 'all'
      ? this.transactions()
      : this.transactions().filter(t => t.transactionType === this.filterType);
    this.filteredTransactions.set(filtered);
  }

  getCategoryName(id: number): string {
    return this.categories().find(c => c.categoryId === id)?.categoryName || '-';
  }

  saveTransaction() {
    const payload = {
      userId: this.form.userId,
      categoryId: +this.form.categoryId,
      amount: +this.form.amount,
      description: this.form.description || null,
      transactionType: this.form.transactionType,
      transactionDate: this.form.transactionDate
    };

    if (this.editId()) {
      this.txService.update({ ...payload, transactionId: this.editId()! }).subscribe(() => {
        this.loadTransactions();
        this.resetForm();
      });
    } else {
      this.txService.add(payload).subscribe(() => {
        this.loadTransactions();
        this.resetForm();
      });
    }
  }

  editTransaction(tx: Transaction) {
    this.editId.set(tx.transactionId);
    this.form = {
      transactionId: tx.transactionId,
      userId: tx.userId,
      categoryId: tx.categoryId,
      amount: tx.amount,
      description: tx.description || '',
      transactionType: tx.transactionType,
      transactionDate: tx.transactionDate.split('T')[0]
    };
    this.showForm.set(true);
  }

  deleteTransaction(id: number) {
    if (confirm('Delete this transaction?')) {
      this.txService.delete(id).subscribe(() => this.loadTransactions());
    }
  }

  resetForm() {
    this.form = {
      transactionId: 0, userId: this.auth.getUserId(), categoryId: 0, amount: 0,
      description: '', transactionType: '', transactionDate: new Date().toISOString().split('T')[0]
    };
    this.editId.set(null);
    this.showForm.set(false);
  }
}
