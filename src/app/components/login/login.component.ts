import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { LocationService, Location } from '../../services/location.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoginMode = true;
  errorMessage = '';
  isLoading = false;
  locations: Location[] = [];
  isLoadingLocations = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private locationService: LocationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: [''],
      location: [''],
      payMethod: ['cash']
    });

    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/home']);
    }

    this.loadLocations();
  }

  loadLocations(): void {
    this.isLoadingLocations = true;
    this.locationService.getLocations().subscribe({
      next: (locations) => {
        this.locations = locations;
        this.isLoadingLocations = false;
      },
      error: (error) => {
        console.error('Error loading locations:', error);
        this.isLoadingLocations = false;
      }
    });
  }

  toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = '';

    if (this.isLoginMode) {
      // Modo login: remover validadores de registro
      this.loginForm.get('firstName')?.clearValidators();
      this.loginForm.get('lastName')?.clearValidators();
      this.loginForm.get('confirmPassword')?.clearValidators();
    } else {
      // Modo registro: agregar validadores
      this.loginForm.get('firstName')?.setValidators([Validators.required]);
      this.loginForm.get('lastName')?.setValidators([Validators.required]);
      this.loginForm.get('confirmPassword')?.setValidators([
        Validators.required,
        Validators.minLength(6)
      ]);
    }

    this.loginForm.get('firstName')?.updateValueAndValidity();
    this.loginForm.get('lastName')?.updateValueAndValidity();
    this.loginForm.get('confirmPassword')?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    if (this.isLoginMode) {
      this.login();
    } else {
      this.register();
    }
  }

  private login(): void {
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: () => {
        const user = this.authService.getCurrentUser();
        // Usar el rol del usuario en lugar del email para verificar si es admin
        if (user?.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/home']);
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.error || 'Invalid email or password';
        this.isLoading = false;
      }
    });
  }

  private register(): void {
    const { firstName, lastName, email, password, confirmPassword, location, payMethod } = this.loginForm.value;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      this.isLoading = false;
      return;
    }

    const userData = {
      firstName,
      lastName,
      email,
      password,
      confirmPassword
    };

    this.authService.register(userData).subscribe({
      next: () => {
        // Usuario registrado exitosamente
        this.router.navigate(['/home']);
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.error || 'Registration failed. Please try again.';
        this.isLoading = false;
      }
    });
  }
}

