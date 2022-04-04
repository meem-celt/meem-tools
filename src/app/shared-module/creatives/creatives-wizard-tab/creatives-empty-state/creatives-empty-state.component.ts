import { Component, Input } from '@angular/core';

@Component({
  selector: 'creatives-empty-state',
  templateUrl: './creatives-empty-state.component.html'
})
export class CreativesEmptyStateComponent {
  @Input() overall: boolean;
}
