import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  _id?: string;
  name: string;
  price: number;
  quantity: number;
  description?: string;
  category: string;
  imageUrl?: string;
}

export interface Sell {
  _id?: string;
  userId: string;
  products: Array<{ productId: string; quantity: number }>;
  orderNumber: string;
  total: number;
  creationDate: Date;
  locationId: string;
}

/** Order as returned by API (populated) */
export interface Order {
  _id: string;
  userId: { _id: string; firstName: string; lastName: string; email: string };
  products: Array<{ productId: Product; quantity: number }>;
  orderNumber: string;
  total: number;
  creationDate: string;
  locationId: { _id: string; name: string };
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getProducts(category?: string): Observable<Product[]> {
    const url = category 
      ? `${this.apiUrl}/products?category=${category}`
      : `${this.apiUrl}/products`;
    return this.http.get<Product[]>(url);
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  uploadImage(file: File): Observable<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string; publicId: string }>(`${this.apiUrl}/upload/image`, formData);
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products`, product);
  }

  updateProduct(id: string, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/products/${id}`, product);
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${id}`);
  }

  createSell(sell: Omit<Sell, '_id' | 'orderNumber' | 'creationDate'>): Observable<Sell> {
    return this.http.post<Sell>(`${this.apiUrl}/sells`, sell);
  }

  getSells(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/sells`);
  }

  getUserSells(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/sells/user/${userId}`);
  }

  getSell(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/sells/${id}`);
  }
}

