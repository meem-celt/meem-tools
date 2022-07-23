import { Component, OnInit, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-creatives-repository-detail',
  templateUrl: './creatives-repository-detail.component.html',
  styleUrls: ['./creatives-repository-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativesRepositoryDetailComponent implements OnInit {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: string;
  page = DatatableConfig.CREATIVES_REPOSITORY_DETAIL;
  expandTableView = false;
  creative: any;
  creativeLoaded = false;
  expandMetaData = false;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private route: ActivatedRoute,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
  }

  getBaseData(result: any) {
    if (result) {
      this.creative = result;
      this.creativeLoaded = true;
      this.dataShare.setStickyHeaderTitle({ 'page': 'summary', 'icon': 'icon3-ads', 'data': this.creative, 'name': 'Creative', 'id': this.id });
      this.creative?.current_user_permission ? this.dataShare.setPermission(this.creative.current_user_permission) : '';
      this.breadcrumbService.addBreadcrumb({ type: 'Creative Detail', label: this.creative.name, url: this.router.url });
    }
  }
}
