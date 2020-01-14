import { Component, Input } from '@angular/core';
import { FormGroup }        from '@angular/forms';

@Component({
  selector: 'app-progress-chips',
  templateUrl: './progress-chips.component.html',
  styleUrls: ['./progress-chips.component.scss']
})
export class ProgressChipsComponent {
  @Input() fields: any;
  @Input() form: FormGroup;

  constructor() { }

  ngOnInit() {
  }

}
