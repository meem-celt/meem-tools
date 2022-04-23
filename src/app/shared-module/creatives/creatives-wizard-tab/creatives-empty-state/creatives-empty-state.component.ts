import { Component, Input } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service'

@Component({
  selector: 'creatives-empty-state',
  templateUrl: './creatives-empty-state.component.html'
})
export class CreativesEmptyStateComponent {
  @Input() name: string;

  constructor(private formUtilService: FormUtilService) { }

  openModal() {
    this.formUtilService.setCreateEntityForm({
      type: 'creativesModal',
      key: this.name
    }, false, {}, {});
  }
}
