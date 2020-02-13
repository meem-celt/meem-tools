import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss']
})
export class LineItemTargetingComponent implements OnInit {
  activePresetType: JSON;
  constructor(private service: ApiService) {

   }

  ngOnInit() {
    this.getActivePreset();
  }


  getActivePreset() {
    this.service.getLineItemActivePresetType().subscribe(result => {
      this.activePresetType = result;
    });
  }


}
