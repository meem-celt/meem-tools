import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  topHalfIcons: any;
  activeUrl: string;
  urlId: string;
  icons: any;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private api: ApiService
  ) { }

  ngOnInit(): void {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    
    this.pageConfig.getButtonConfig('topHalfIcon').subscribe(async result => {
      if (result) {
        let config = result.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config) {
          this.icons = config;

          this.icons.forEach((icon, index) => {
            let disabled = false;
        
            if (icon.meta['checkIfButtonDisabled']) {
              this.api.getBaseURL(icon.meta['checkIfButtonDisabled']['url'] + this.urlId).toPromise().then(res => {
                if (res && res.results && res.results.length > 0) {
                  disabled = true;
                }
              }, err => {
                if (err) {
                  disabled = false;
                }
              });
            }
        
            this.icons[index]['disabled'] = disabled;
          });
        }
      }
    });
  }

  dynamicFunction(name: string) {
    this[name]();
  }

  reconcilePane() {
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  duplicateEntity() {
    this.formUtilService.setDuplicateEntityForm(this.activeUrl, this.urlId);
  }
}
