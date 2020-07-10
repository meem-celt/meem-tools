import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-campaign-detail',
  templateUrl: './campaign-detail.component.html',
  styleUrls: ['./campaign-detail.component.scss']
})
export class CampaignDetailComponent implements OnInit {
  id: number;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService) {
      this.route.params.subscribe(params => {
        this.id = params['id'];
      });
    }

  ngOnInit() {
  }

}
