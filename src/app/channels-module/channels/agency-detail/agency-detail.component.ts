import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./agency-detail.component.scss']
})
export class AgencyDetailComponent implements OnInit {
  id: string;
  agency;
  agencyMetaData = [];
  agencySummaryData;
  page = DatatableConfig.AGENCY;
  hide = false;
  expandTableView = false;
  end = 5;
  count = 0;
  feild = 'agency__id';
  revenueData;
  expandRevenue: boolean = false;

 
  constructor(private route: ActivatedRoute, private service: ApiService, private dataShare: DataShareService) { }
  ngOnInit() {
    this.dataShare.setStickyHeaderTitle("AGENCY");
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.getAgency();
    this.getAgencyRevenueData();
    this.getAgencySummary();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getAgency() {
    this.service.getChannelsAgencyMetaDataById(this.id).subscribe(data => {
      this.agency = data;
      this.dataShare.setStickyHeaderTitle(this.agency.name);
      if (!this.agency.logoImage) {
        this.agency['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'masterAgency' || key === 'salesPerson') {
          this.count++;
          this.agencyMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value })
        }
      });
    });
  }

  getAgencyRevenueData() {
    this.service.getChannelsAgencyDetailById(this.id).subscribe(result => {
      this.revenueData = result;
    });
  }

  getAgencySummary() {
    this.service.getAgencySummary(this.id).subscribe((res: any) => {
      if (res) {
        this.agencySummaryData = res.results;
      }
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }
}
