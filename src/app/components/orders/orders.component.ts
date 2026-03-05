import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService, Order } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  isLoading = false;
  expandedOrderId: string | null = null;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  loadOrders(): void {
    this.isLoading = true;
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    const request = this.isAdmin
      ? this.productService.getSells()
      : this.productService.getUserSells(user._id!);

    request.subscribe({
      next: (orders) => {
        this.orders = Array.isArray(orders) ? orders : [];
        this.orders.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.orders = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleOrderDetail(orderId: string): void {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
  }

  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getCustomerName(order: Order): string {
    if (typeof order.userId === 'object' && order.userId?.firstName) {
      return `${order.userId.firstName} ${order.userId.lastName}`;
    }
    return 'Customer';
  }

  getLocationName(order: Order): string {
    if (typeof order.locationId === 'object' && order.locationId?.name) {
      return order.locationId.name;
    }
    return '-';
  }

  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  trackByOrderId(index: number, order: Order): string {
    return order._id;
  }
}
