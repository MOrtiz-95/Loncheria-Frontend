import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  cart: Array<{ product: Product; quantity: number }> = [];
  isLoading = false;
  isCartMinimized = false;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCart();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        console.log('products', products);
        this.products = products.filter(p => p.quantity > 0);
        // Initialize filteredProducts with all products - create new array reference
        this.filteredProducts = [...this.products];
        this.categories = [...new Set(products.map(p => p.category))];
        // Reset selected category to show all products
        this.selectedCategory = '';
        console.log('filteredProducts', this.filteredProducts);
        console.log('categories', this.categories);
        this.isLoading = false;
        // Force change detection
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  filterByCategory(category: string): void {
    this.selectedCategory = category;
    if (category === '') {
      this.filteredProducts = this.products.slice();
    } else {
      this.filteredProducts = this.products.filter(p => p.category === category);
    }
  }

  addToCart(product: Product): void {
    const cartItem = this.cart.find(item => item.product._id === product._id);
    if (cartItem) {
      if (cartItem.quantity < product.quantity) {
        cartItem.quantity++;
      }
    } else {
      this.cart.push({ product, quantity: 1 });
    }
    this.saveCart();
  }

  removeFromCart(productId: string): void {
    this.cart = this.cart.filter(item => item.product._id !== productId);
    this.saveCart();
  }

  updateQuantity(productId: string, quantity: number): void {
    const item = this.cart.find(item => item.product._id === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
      } else if (quantity <= item.product.quantity) {
        item.quantity = quantity;
        this.saveCart();
      }
    }
  }

  getCartTotal(): number {
    return this.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }

  getCartItemCount(): number {
    return this.cart.reduce((count, item) => count + item.quantity, 0);
  }

  loadCart(): void {
    const stored = localStorage.getItem('cart');
    if (stored) {
      this.cart = JSON.parse(stored);
    }
  }

  saveCart(): void {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  toggleCart(): void {
    this.isCartMinimized = !this.isCartMinimized;
  }

  goToCheckout(): void {
    if (this.cart.length === 0) {
      alert('Your cart is empty');
      return;
    }
    this.router.navigate(['/checkout']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  trackByProductId(index: number, product: Product): string {
    return product._id || index.toString();
  }

  trackByCategory(index: number, category: string): string {
    return category;
  }

  trackByCartItemId(index: number, item: { product: Product; quantity: number }): string {
    return item.product._id || index.toString();
  }
}

