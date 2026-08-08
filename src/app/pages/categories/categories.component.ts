import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models';

@Component({
  selector: 'app-categories',
  imports: [FormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {
  categories = signal<Category[]>([]);
  filteredCategories = signal<Category[]>([]);
  activeTab = signal<'all' | 'Expense' | 'Income'>('all');
  showForm = signal(false);
  currentUserId = 0;
  form = { categoryName: '', type: '', userId: 0 };
  toast = signal<{ message: string; type: 'success' | 'error' } | null>(null);
  confirmDelete = signal<{ show: boolean; categoryId: number | null }>({ show: false, categoryId: null });

  constructor(private auth: AuthService, private catService: CategoryService) {}

  ngOnInit() {
    this.currentUserId = this.auth.getUserId();
    this.form.userId = this.currentUserId;
    this.loadCategories();
  }

  loadCategories() {
    this.catService.getAll(this.auth.getUserId()).subscribe(data => {
      this.categories.set(data);
      this.filterCategories();
    });
  }

  filterCategories() {
    const tab = this.activeTab();
    const filtered = tab === 'all' ? this.categories() : this.categories().filter(c => c.type === tab);
    this.filteredCategories.set(filtered);
  }

  saveCategory() {
    this.catService.add(this.form).subscribe({
      next: () => {
        this.showToast('Category added successfully', 'success');
        this.loadCategories();
        this.resetForm();
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Failed to add category', 'error');
      }
    });
  }

  openConfirmDelete(id: number) {
    this.confirmDelete.set({ show: true, categoryId: id });
  }

  closeConfirmDelete() {
    this.confirmDelete.set({ show: false, categoryId: null });
  }

  confirmDeleteCategory() {
    const id = this.confirmDelete().categoryId;
    if (id !== null) {
      this.catService.delete(id, this.auth.getUserId()).subscribe({
        next: (res) => {
          this.showToast(res.message || 'Category deleted successfully', 'success');
          this.loadCategories();
        },
        error: (err) => {
          this.showToast(err.error?.error || err.error?.message || 'Failed to delete category', 'error');
        }
      });
    }
    this.closeConfirmDelete();
  }

  showToast(message: string, type: 'success' | 'error') {
    this.toast.set({ message, type });
    setTimeout(() => this.toast.set(null), 3000);
  }

  resetForm() {
    this.form = { categoryName: '', type: '', userId: this.auth.getUserId() };
    this.showForm.set(false);
  }
}
