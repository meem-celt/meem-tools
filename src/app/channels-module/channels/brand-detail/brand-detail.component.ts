import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-brand-detail',
  templateUrl: './brand-detail.component.html',
  styleUrls: ['./brand-detail.component.scss']
})
export class BrandDetailComponent implements OnInit {
  id: string;
  brand;
  brandMetaData = [];
  page = DatatableConfig.BRAND;
  hide = false;
  expandTableView = false;
  end = 5;
  count = 0;

  constructor(private route: ActivatedRoute, private service: ApiService, private dataShare: DataShareService) { }
  ngOnInit() {
    this.dataShare.setStickyHeaderTitle("BRAND");
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.getBrand();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getBrand() {
    this.service.getChannelsBrandMetaDataById(this.id).subscribe(data => {
      this.brand = data;
      if (!this.brand.logoImage) {
        this.brand['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'masterBrand' || key === 'salesPerson') {
          this.count++;
          this.brandMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value })
        }
      });
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }
}
