import {Injectable} from '@angular/core';
import { Subject } from 'rxjs';
import { DialogModel } from '../model/dialog.modal';

@Injectable()
export class DialogBoxService {
  private dialogBoxService = new Subject<any>();


  get() {
    return this.dialogBoxService.asObservable();
  }

  add(data: DialogModel) {
    this.dialogBoxService.next(data);
  }
}