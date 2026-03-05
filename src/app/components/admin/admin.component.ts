import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  productForm!: FormGroup;
  products: Product[] = [];
  isLoading = false;
  isEditing = false;
  editingProductId: string | null = null;
  showForm = false;
  isUploadingImage = false;
  imagePreviewUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadProducts();
  }

  initForm(): void {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      quantity: [0, [Validators.required, Validators.min(0)]],
      description: [''],
      category: ['', Validators.required],
      imageUrl: ['']
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      return;
    }

    const productData = this.productForm.value;

    if (this.isEditing && this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, productData).subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
        },
        error: (error) => {
          console.error('Error updating product:', error);
          alert('Error updating product');
        }
      });
    } else {
      this.productService.createProduct(productData).subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
        },
        error: (error) => {
          console.error('Error creating product:', error);
          alert('Error creating product');
        }
      });
    }
  }

  editProduct(product: Product): void {
    this.isEditing = true;
    this.editingProductId = product._id || null;
    this.showForm = true;
    this.imagePreviewUrl = product.imageUrl || null;
    this.productForm.patchValue({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      description: product.description || '',
      category: product.category,
      imageUrl: product.imageUrl || ''
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, GIF, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB.');
      return;
    }
    this.isUploadingImage = true;
    this.productService.uploadImage(file).subscribe({
      next: (res) => {
        this.productForm.patchValue({ imageUrl: res.url });
        this.imagePreviewUrl = res.url;
        this.isUploadingImage = false;
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Failed to upload image.');
        this.isUploadingImage = false;
      }
    });
    input.value = '';
  }

  clearImage(): void {
    this.productForm.patchValue({ imageUrl: '' });
    this.imagePreviewUrl = null;
  }

  deleteProduct(id: string): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          alert('Error deleting product');
        }
      });
    }
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.productForm.reset({ imageUrl: '' });
    this.imagePreviewUrl = null;
    this.isEditing = false;
    this.editingProductId = null;
    this.showForm = false;
  }
}

