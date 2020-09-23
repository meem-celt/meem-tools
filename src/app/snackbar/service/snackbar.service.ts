import {Injectable} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class SnackbarService {
  private snackService = new BehaviorSubject<any>(null);

  get() {
    return this.snackService.asObservable();
  }

  add(data: {
    msg: string, timeout?: number, background?: string, color?: string, customClass?: any, iconClass?: string, html?: string,
    action?: Array<{ text: string, onClick?: Function, color?: string }>, onAdd?: Function, onRemove?: Function
  }) {
    this.snackService.next({
      action: 'add',
      data: data
    });
  }

  remove(id: string) {
    this.snackService.next({action: 'remove', id: id});
  }

  clear() {
    this.snackService.next({action: 'clear'});
  }
}