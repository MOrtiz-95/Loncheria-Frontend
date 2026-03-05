import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, Order } from '../../../services/product.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.css']
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  isLoading = false;
  expandedOrderId: string | null = null;

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.productService.getSells().subscribe({
      next: (list) => {
        this.orders = Array.isArray(list) ? list : [];
        this.orders.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.orders = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleOrder(id: string): void {
    this.expandedOrderId = this.expandedOrderId === id ? null : id;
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
    return 'Cliente';
  }

  getLocationName(order: Order): string {
    if (typeof order.locationId === 'object' && order.locationId?.name) {
      return order.locationId.name;
    }
    return '-';
  }

  trackByOrderId(_index: number, order: Order): string {
    return order._id;
  }
}
