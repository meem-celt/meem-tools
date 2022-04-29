import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlingService {
  private errorHandlinService = new BehaviorSubject<{}>({});

  get() {
    return this.errorHandlinService.asObservable();
  }

  add(data: {
    name: string, errorType?: string, type?: string, id?: string, errorsCount?: string, lastModified?: any, errorDetails?: Array<[]>, url?: string
  }) {
    this.errorHandlinService.next({
      action: 'add',
      data: data
    });
  }

  remove(id: string) {
    this.errorHandlinService.next({ action: 'remove', id: id });
  }

  clear() {
    this.errorHandlinService.next({ action: 'clear' });
  }

  open() {
    this.errorHandlinService.next({ action: 'open' });
  }
}  
