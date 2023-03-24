import { AfterViewInit, ChangeDetectorRef, Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss']
})
export class EditButtonComponent implements AfterViewInit {
  editConfig: {};
  activeUrl;
  isEditDisabled = false;
  isDisabled = false;
  permission: string;

  constructor(private router: Router,
    private pageConfig: PageComponentActionsService,
    private service: ApiService,
    private utilService: UtilsService,
    private formUtilService: FormUtilService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.config(this.router.url.split("/").splice(0, this.router.url.split("/").length - 1).join("/"));
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.config(val.url.split("/").splice(0, val.url.split("/").length - 1).join("/"));
      }
    });
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
  }

  config(url) {
    this.activeUrl = url;
    this.pageConfig.getButtonConfig('isEdit').subscribe(async result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === url) { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          if (buttonConfig[0] && buttonConfig[0]['meta'] && buttonConfig[0]['meta']['checkFormType']) {
            this.setFormType(buttonConfig);
          }
          let routes = this.router.url.split('/');
          let id = routes[routes.length - 1];
          this.isEditDisabled = await this.utilService.checkIfEnityEditEnabled(id,this.activeUrl);
          this.editConfig = buttonConfig[0];
        } else {
          this.editConfig = null;
        }
      }
      this.cdr.detectChanges();
    });
  }

  async toggleEdit(config) {
    if (!this.isDisabled) {
      this.isDisabled = true;
      const id = this.utilService.getIdFromRoute();
      if (config && config.type) {
        let editData = {
          id: id
        };
        this.formUtilService.setCreateEntityForm(config, true, editData, { permission: this.permission });
      }

      setTimeout(() => {
        this.isDisabled = false;
      }, 2000);
    }
  }

  setFormType(buttonConfig: any[]) {
    const id = this.utilService.getIdFromRoute();
    const param = buttonConfig[0]['meta']['checkFormType']['param'];
    const url = buttonConfig[0]['meta']['checkFormType']['url'] + 'id=' + id + '&fields=' + param + '&';
    let typeConfig = buttonConfig[0];
    this.service.getBaseURL(url).subscribe(result => {
      if (result && result.results) {
        const type = result.results[0][param];
        let config = buttonConfig[0]['meta']['checkFormType']['formTypeMapping'].find((el: any) => el.value === type);
        if (config) {
          typeConfig.type = config.type;
          typeConfig.key = config.key;
          typeConfig.name = config.name;
          typeConfig.formName = config.formName;
          this.editConfig = typeConfig;
        }
      }
    });
  }
}
