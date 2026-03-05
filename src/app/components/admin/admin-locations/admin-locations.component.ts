import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LocationService, Location } from '../../../services/location.service';

@Component({
  selector: 'app-admin-locations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-locations.component.html',
  styleUrls: ['./admin-locations.component.css']
})
export class AdminLocationsComponent implements OnInit {
  form!: FormGroup;
  locations: Location[] = [];
  isLoading = false;
  isEditing = false;
  editingId: string | null = null;
  showForm = false;

  constructor(
    private fb: FormBuilder,
    private locationService: LocationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required]
    });
    this.loadLocations();
  }

  loadLocations(): void {
    this.isLoading = true;
    this.locationService.getLocations().subscribe({
      next: (list) => {
        this.locations = list || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.locations = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  resetForm(): void {
    this.form.reset();
    this.isEditing = false;
    this.editingId = null;
    this.showForm = false;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const name = this.form.get('name')?.value?.trim();
    if (!name) return;

    if (this.isEditing && this.editingId) {
      this.locationService.updateLocation(this.editingId, { name }).subscribe({
        next: () => {
          this.loadLocations();
          this.resetForm();
        },
        error: (e) => alert(e.error?.message || 'Error al actualizar')
      });
    } else {
      this.locationService.createLocation({ name }).subscribe({
        next: () => {
          this.loadLocations();
          this.resetForm();
        },
        error: (e) => alert(e.error?.message || 'Error al crear')
      });
    }
  }

  editLocation(loc: Location): void {
    this.editingId = loc._id || null;
    this.isEditing = true;
    this.showForm = true;
    this.form.patchValue({ name: loc.name });
  }

  deleteLocation(id: string): void {
    if (!confirm('¿Eliminar esta ubicación?')) return;
    this.locationService.deleteLocation(id).subscribe({
      next: () => this.loadLocations(),
      error: (e) => alert(e.error?.message || 'Error al eliminar')
    });
  }
}
