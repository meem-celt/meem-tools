import { Component, OnInit, Input, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-goal-metadata',
  templateUrl: './goal-metadata.component.html',
  styleUrls: ['./goal-metadata.component.scss']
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
  
  ngAfterViewInit() {
    document.getElementById("icon").setAttribute("fill", "red");;
  }
}
