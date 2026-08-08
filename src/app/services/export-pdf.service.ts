import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface ExportPdfRequest {
  userId: number;
  fromDate: string;
  toDate: string;
  month: number;
  year: number;
}

export interface PdfTransaction {
  transactionId: number;
  categoryName: string;
  amount: number;
  description: string;
  transactionType: string;
  transactionDate: string;
}

@Injectable({ providedIn: 'root' })
export class ExportPdfService {
  private readonly API = 'https://localhost:7229/api/Transactions';

  constructor(private http: HttpClient, private auth: AuthService) { }

  exportPdf(request: ExportPdfRequest): Observable<PdfTransaction[]> {
    return this.http.post<PdfTransaction[]>(`${this.API}/export-pdf`, request, {
      headers: this.auth.getAuthHeaders()
    });
  }
}
