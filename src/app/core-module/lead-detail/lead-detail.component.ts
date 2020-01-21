import { Component, OnInit, Input } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./lead-detail.component.scss']
})

export class LeadDetailComponent implements OnInit {
  private routeSub: Subscription;
  id: number;
  name: String;
  expandMetaData = false;
  expandDeliveryStatus = false;

  constructor(private route: ActivatedRoute, private service: ApiService) { }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      this.getData();
    });
  }

  getData() {
    if (this.id) {
      this.service.getLeadName(this.id).subscribe(result => {
        this.name = result;
      });
    }
  }


  onExpandMetadata(event) {
    this.expandMetaData = event;

  }
  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }
}
