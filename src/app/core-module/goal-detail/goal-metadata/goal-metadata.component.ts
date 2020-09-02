import { Component, OnInit, Input, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-goal-metadata',
  templateUrl: './goal-metadata.component.html',
  styleUrls: ['./goal-metadata.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class GoalMetadataComponent implements OnInit {
  @Input() metaData = {};
  @Input() count;
  @Input() lineItemId;
  @Input() campainId;
  end = 11;
  constructor() { }

  ngOnInit() {
   document.documentElement.style.setProperty('--cards-columns-count', '4');
  }
}
