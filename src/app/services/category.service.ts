import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from '../models';
import { AuthService } from './auth.service';

export interface CategoryWiseData {
  category: string;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly API = 'https://localhost:7229/api/Category';

  constructor(private http: HttpClient, private auth: AuthService) {}

  getAll(userid: number): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.API}/getAllCategory`, {
      params: { userid },
      headers: this.auth.getAuthHeaders()
    });
  }

  getCategoryWiseData(userId: number, transactionType: string): Observable<CategoryWiseData[]> {
    return this.http.get<CategoryWiseData[]>(`${this.API}/getCategoryWiseData`, {
      params: { UserId: userId, TransactionType: transactionType },
      headers: this.auth.getAuthHeaders()
    });
  }

  add(category: Category): Observable<any> {
    return this.http.post(`${this.API}/AddCategory`, category, {
      headers: this.auth.getAuthHeaders()
    });
  }

  delete(categoryId: number, userId: number): Observable<any> {
    return this.http.delete(`${this.API}/DeleteCategory`, {
      params: { categoryId, userId },
      headers: this.auth.getAuthHeaders()
    });
  }
}
