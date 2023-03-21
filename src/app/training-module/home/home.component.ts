import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) { }
  
  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Training' });
    this.breadcrumbService.addBreadcrumb({ type: 'Learn', label: 'Training', url: this.router.url });
  }

}
