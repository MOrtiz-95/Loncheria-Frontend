import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ProductService, Product, Sell } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { LocationService, Location } from '../../services/location.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  cart: Array<{ product: Product; quantity: number }> = [];
  locations: Location[] = [];
  selectedLocation: string = '';
  isLoading = false;
  isLoadingLocations = false;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private locationService: LocationService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCart();
    this.loadLocations();
    
    if (this.cart.length === 0) {
      this.router.navigate(['/home']);
    }

    // Set user's location as default if available
    const user = this.authService.getCurrentUser();
    if (user?.location) {
      this.selectedLocation = user.location;
    }
  }

  loadCart(): void {
    const stored = localStorage.getItem('cart');
    if (stored) {
      this.cart = JSON.parse(stored);
    }
  }

  loadLocations(): void {
    this.isLoadingLocations = true;
    this.cdr.markForCheck();

    this.locationService.getLocations().pipe(
      finalize(() => {
        this.isLoadingLocations = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (locations) => {
        this.locations = Array.isArray(locations) ? locations : [];
        const user = this.authService.getCurrentUser();
        if (user?.location && !this.selectedLocation) {
          const userLocationExists = this.locations.some(loc => loc._id === user.location);
          if (userLocationExists) {
            this.selectedLocation = user.location;
          }
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading locations:', error);
        this.locations = [];
        alert('Error loading locations. Please refresh the page.');
      }
    });
  }

  getCartTotal(): number {
    return this.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }

  getCartItemCount(): number {
    return this.cart.reduce((count, item) => count + item.quantity, 0);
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

  removeFromCart(productId: string): void {
    this.cart = this.cart.filter(item => item.product._id !== productId);
    this.saveCart();
    
    if (this.cart.length === 0) {
      this.router.navigate(['/home']);
    }
  }

  saveCart(): void {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  proceedToCheckout(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.selectedLocation) {
      alert('Please select a location');
      return;
    }

    if (this.cart.length === 0) {
      alert('Your cart is empty');
      return;
    }

    this.isLoading = true;

    const sellData = {
      userId: user._id!,
      products: this.cart.map(item => ({
        productId: item.product._id!,
        quantity: item.quantity
      })),
      locationId: this.selectedLocation,
      total: this.getCartTotal()
    };

    this.productService.createSell(sellData).subscribe({
      next: () => {
        alert('Order placed successfully!');
        this.cart = [];
        this.saveCart();
        this.router.navigate(['/home']);
      },
      error: (error) => {
        console.error('Error creating order:', error);
        alert('Error placing order. Please try again.');
        this.isLoading = false;
      }
    });
  }

  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  trackByCartItemId(index: number, item: { product: Product; quantity: number }): string {
    return item.product._id || index.toString();
  }

  trackByLocationId(index: number, location: Location): string {
    return location._id || index.toString();
  }
}

