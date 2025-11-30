import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { ExpenseService } from '@core/services';
import { Expense, EXPENSE_CATEGORIES } from '@core/models';
import { format } from 'date-fns';

@Component({
  selector: 'app-expense-form',
  templateUrl: './expense-form.component.html',
  styleUrls: ['./expense-form.component.css']
})
export class ExpenseFormComponent implements OnInit, OnDestroy {
  expenseForm!: FormGroup;
  isEditMode = false;
  expenseId: number | null = null;
  categories = EXPENSE_CATEGORIES;
  isSubmitting = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private router: Router,
    private route: ActivatedRoute,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.initForm();
    
    // Check if we're in edit mode
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        if (params['id']) {
          this.expenseId = +params['id'];
          this.isEditMode = true;
          this.loadExpense();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.expenseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      date: [format(new Date(), 'yyyy-MM-dd'), Validators.required],
      note: ['']
    });
  }

  private loadExpense(): void {
    if (!this.expenseId) return;
    
    const expense = this.expenseService.getById(this.expenseId);
    if (expense) {
      this.expenseForm.patchValue({
        title: expense.title,
        category: expense.category,
        amount: expense.amount,
        date: expense.date,
        note: expense.note || ''
      });
    } else {
      // Expense not found, redirect to list
      this.router.navigate(['/expenses']);
    }
  }

  onSubmit(): void {
    if (this.expenseForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    const formValue = this.expenseForm.value;

    const expenseData = {
      title: formValue.title.trim(),
      category: formValue.category,
      amount: +formValue.amount,
      date: formValue.date,
      note: formValue.note?.trim() || undefined
    };

    if (this.isEditMode && this.expenseId) {
      this.expenseService.update(this.expenseId, expenseData);
    } else {
      this.expenseService.add(expenseData);
    }

    this.router.navigate(['/expenses']);
  }

  onCancel(): void {
    this.router.navigate(['/expenses']);
  }

  // Form validation helpers
  get titleControl() { return this.expenseForm.get('title'); }
  get categoryControl() { return this.expenseForm.get('category'); }
  get amountControl() { return this.expenseForm.get('amount'); }
  get dateControl() { return this.expenseForm.get('date'); }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.expenseForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.expenseForm.get(fieldName);
    if (!field || !field.errors) return '';

    const fieldLabel = this.translate.instant('FORM.' + fieldName.toUpperCase() + '_LABEL');

    if (field.errors['required']) {
      return this.translate.instant('VALIDATION.REQUIRED', { field: fieldLabel });
    }
    if (field.errors['minlength']) {
      return this.translate.instant('VALIDATION.MIN_LENGTH', { 
        field: fieldLabel, 
        length: field.errors['minlength'].requiredLength 
      });
    }
    if (field.errors['min']) {
      return this.translate.instant('VALIDATION.MIN_VALUE', { field: fieldLabel });
    }

    return this.translate.instant('VALIDATION.INVALID');
  }
}
