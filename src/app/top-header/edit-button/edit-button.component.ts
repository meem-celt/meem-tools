import { AfterViewInit, Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss']
})
export class EditButtonComponent implements AfterViewInit {
  editConfig: {};

  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private clientNameService: ClientNameConventionService,
    private pageConfig: PageComponentActionsService,
    private service: ApiService) { }

  ngAfterViewInit(): void {
    this.config(this.router.url.split("/").splice(0, this.router.url.split("/").length - 1).join("/"));
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.config(val.url.split("/").splice(0, val.url.split("/").length - 1).join("/"));
      }
    });
  }

  config(url) {
    this.pageConfig.getButtonConfig('isEdit').subscribe(result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === url) { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          if (buttonConfig[0] && buttonConfig[0]['meta'] && buttonConfig[0]['meta']['isSetConfigType']) {
            this.setFormType(buttonConfig);
          }
          this.editConfig = buttonConfig[0];
          this.clientNameService.getClientNameConventions().subscribe(result => {
            if (result && Array.isArray(result)) {
              const index = result.findIndex(el => el.identifiers.toLowerCase() === buttonConfig[0].name.toLowerCase());
              if (index >= 0) {
                buttonConfig[0]['name'] = result[index]['value'].toString();
              }
            }
          })
        } else {
          this.editConfig = null;
        }
      }
    });
  }

  toggleEdit(config) {
    let routes = this.router.url.split('/');
    let id = routes[routes.length - 1];
    if (config && config.type) {
      switch (config.type) {
        case 'formWizard':
          localStorage.removeItem(config.sessionStorage);
          this.modalService.show(WizardComponent, {
            id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
            ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, id: id }
          });
          break;
        case 'lineItemWizard':
          this.dataShare.toggleWizardState({ 'open': true, 'id': id, 'type': config.formName, 'title': config.name, 'createAnother': false, 'customDisplayData': false });
          break;
        case 'sidePane':
          this.dataShare.toggleEditPaneState({ 'isOpened': true, 'activeURL': this.router.url });
          break;
        default:
          break;
      }
    }
  }

  setFormType(buttonConfig) {
    const route = this.router.url.split('/');
    const id = route[route.length - 1];
    const param = buttonConfig[0]['meta']['param'].join(',');
    const url = buttonConfig[0]['meta']['url'] + 'id=' + id + '&fields=' + param + '&';
    this.service.getBaseURL(url).subscribe(result => {
      if (result && result.results) {
        const type = result.results[0].lineitem_type;
        let config = buttonConfig[0]['meta']['formTypeMapping'].filter(el => el.value === type);
        if (config.length > 0) {
          buttonConfig[0].type = config[0].type;
          buttonConfig[0].key = config[0].key;
          buttonConfig[0].name = config[0].name;
          buttonConfig[0].formName = config[0].formName;
          this.editConfig = buttonConfig[0];
        }
      }
    });
  }
}
