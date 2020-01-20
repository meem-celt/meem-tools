import { Component, OnInit, Input } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';

@Component({
    selector: 'app-lead-detail',
    templateUrl: './lead-detail.component.html',
    styleUrls: ['./lead-detail.component.scss']
})

export class LeadDetailComponent implements OnInit{
    private routeSub: Subscription;
    id: number;
    name: String;
    expand = false;

    constructor(private route: ActivatedRoute, private service: ApiService) {}

    ngOnInit() {
      this.routeSub = this.route.params.subscribe(params => {
        this.id = params['id'];
        this.getData();
      });
    }

    getData() {
      if(this.id){
        this.service.getLeadName(this.id).subscribe(result => {
          this.name = result;
        });
      }
    }


    onExpand(event) {
        this.expand = event;
    }
}
