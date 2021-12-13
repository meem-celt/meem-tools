import { ChangeDetectorRef, Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit, AfterViewInit {
  isApproval = false;
  topHalfIcons: any;
  activeUrl: string;
  urlId: string;
  icons: any;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService
  ) { }

  ngOnInit(): void {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    
    this.pageConfig.getButtonConfig('topHalfIcon').subscribe(async result => {
      if (result) {
        let config = result.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config) {
          this.icons = config;
        }
      }
    });
  }

  ngAfterViewInit() {
    // this.cdr.detectChanges();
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
