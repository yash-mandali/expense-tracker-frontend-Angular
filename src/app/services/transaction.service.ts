import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction, AddTransactionRequest, UpdateTransactionDTO, TransactionSummary } from '../models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly API = 'https://localhost:7229/api/Transactions';

  constructor(private http: HttpClient, private auth: AuthService) {}

  getAll(userid: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.API}/getAllTransactions`, {
      params: { userid },
      headers: this.auth.getAuthHeaders()
    });
  }

  getSummary(): Observable<TransactionSummary> {
    return this.http.get<TransactionSummary>(`${this.API}/getTransactionSummary`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  add(transaction: AddTransactionRequest): Observable<any> {
    return this.http.post(`${this.API}/AddTransaction`, transaction, {
      headers: this.auth.getAuthHeaders()
    });
  }

  update(transaction: UpdateTransactionDTO): Observable<any> {
    return this.http.put(`${this.API}/updateTransaction`, transaction, {
      headers: this.auth.getAuthHeaders()
    });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.API}/DeleteTransaction`, {
      params: { id },
      headers: this.auth.getAuthHeaders()
    });
  }
}
