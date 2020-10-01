import {Injectable} from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DialogModel } from '../model/dialog.modal';

@Injectable()
export class DialogBoxService {
  private dialogBoxService = new BehaviorSubject<any>(null);

  get() {
    return this.dialogBoxService.asObservable();
  }

  add(data: DialogModel) {
    this.dialogBoxService.next(data);
  }
}