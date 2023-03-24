import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Snack } from 'src/app/_models/snackbar';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrls: ['./snackbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SnackbarComponent implements OnInit, OnDestroy {
  snacks: Array<Snack> = [];
  snackbarSubscription: Subscription;

  constructor(private dataShare: DataShareService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.snackbarSubscription = this.dataShare.getSnackbar().subscribe(snack => {
      if (snack) {
        if (snack.action === 'add') {
          this.add(snack.data);
        } else if (snack.action === 'remove') {
          this.remove(snack.id);
        } else if (snack.action === 'clear') {
          this.clear();
        }
      }
    });
  }

  add(snack: Snack) {
    let existing = this.snacks.filter(snackElem => (snackElem.msg === snack.msg || (!snack.msg && snackElem.html === snack.html)));
    if (existing.length > 0) {
      this.remove(existing[0].id);
    }

    let timeout: NodeJS.Timeout;
    const id = this.uuid();

    if (snack.timeout) {
      timeout = setTimeout(() => {
        this.remove(id);
      }, snack.timeout)
    }

    const data = Object.assign({id: id, timeoutObj: timeout}, snack);

    snack.action.forEach(act => {
      const that = this;
      const fcn = act.onClick;
      act.onClick = () => {
        fcn && typeof fcn === 'function' && fcn(data);
        that.remove(id);
      };
    });

    if (snack.onAdd) {
      snack.onAdd(data);
    }

    this.snacks.push(data);
    this.cdr.detectChanges();
  }

  remove(id: string) {
    const snack = this.snacks.find(obj => obj.id === id);

    if (snack) {
      if (snack.onRemove) {
        snack.onRemove(snack);
      }

      if (snack.timeoutObj) {
        clearTimeout(snack.timeoutObj);
      }

      this.snacks = this.snacks.filter(obj => obj.id !== id);
      this.cdr.detectChanges();
    }
  }

  clear() {
    this.snacks = [];
  }

  uuid() {
    // tslint:disable:no-bitwise
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    // tslint:enable:no-bitwise
  }

  calcTextColor(background) {
    if (!background) {
      return null;
    }

    function hexToRgb(hex) {
      const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
      hex = hex.replace(shorthandRegex, (m, r, g, b) => {
        return r + r + g + g + b + b;
      });

      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    }

    const rgb = hexToRgb(background);
    if (!rgb) {
      return null;
    }

    const color = [rgb.r / 255, rgb.g / 255, rgb.b / 255];

    for (let i = 0; i < color.length; ++i) {
      if (color[i] <= 0.03928) {
        color[i] = color[i] / 12.92;
      } else {
        color[i] = Math.pow((color[i] + 0.055) / 1.055, 2.4);
      }
    }

    const l = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];

    if (l > 0.179) {
      return '#000';
    } else {
      return '#fff';
    }
  }

  ngOnDestroy(): void {
    this.snackbarSubscription.unsubscribe();
  }
}
