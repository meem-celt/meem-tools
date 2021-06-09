import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-created-today-widget',
  templateUrl: './created-today-widget.component.html',
  styleUrls: ['./created-today-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class CreatedTodayWidgetComponent implements OnChanges {
  @Input() header;
  @Input() data;

  initialLoad = false;
  lastUpdatedValue = new Date();

  constructor(private apiService: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue && changes.data.currentValue !== undefined) {
      this.lastUpdatedValue = new Date();
      this.initialLoad = true;
    } else {
      this.initialLoad = false;
    }
  }
}