import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DOC_UPLOAD, GENERIC_DOC_UPLOAD } from '../../shared-module/upload-modal/uploadConstants';
import { CreateButton } from './createButton';
import { BsModalService } from 'ngx-bootstrap/modal';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent implements OnInit {
  createConfig = [];
  adserverList = [];
  isConfigDisabled = false;
  activeUrl;

  constructor(private dataShare: DataShareService,
    private service: ApiService,
    public router: Router,
    private modalService: BsModalService,
    private clientNameService: ClientNameConventionService,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService) { }

  ngOnInit() {
    this.getAdServerList();
    this.config(this.router.url);
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.createConfig = [];
        this.config(val.url);
      }
    });
    
  }

  getAdServerList() {
    this.service.getBaseURL('core/adServer/?fields=id,name&ordering=id&isActive=true&is_deleted=false').subscribe(result => {
      if (result.results && result.results.length > 0) {
        this.adserverList = result.results.map(element => {
          return {
            "name": "Create Goal Template - ".concat(element.name),
            "key": CreateButton.createGoalTemplate.concat(element.name)
          }
        });;
      }
    });
  }

  config(url) {
    url = url.split("?")[0];
    const urls = url.split("/");
    if (Number.isInteger(Number(urls[urls.length - 1]))) {
      url = urls.splice(0, urls.length - 1).join("/");
    }
    this.activeUrl = url;
    this.pageConfig.getButtonConfig(url).subscribe(result => {
      if(result) {
        let buttonConfig = [];
        result.reverse().forEach(el => {
          let isConfigEdit = el['identifier'].findIndex(config => config.name === 'isEdit');
          if (isConfigEdit === -1) {
            buttonConfig.push(el)
          }
        });
        if (buttonConfig.length > 0) {
          this.createConfig = buttonConfig;
          this.createConfig.forEach(element => {
            this.clientNameService.getClientNameConventions().subscribe(result => {
              if (result && Array.isArray(result)) {
                const index = result.findIndex(el => el.identifiers.toLowerCase() === element.name.toLowerCase());
                if (index >= 0) {
                  element['name'] = result[index]['value'].toString();
                }
              }
              return element;
            })
          });
        } else {
          this.createConfig = [];
        }
      }
    });
  }

  async toggle(config) {
    if (config && config.type) {
      await this.utilService.disableCreateorEditButton(config,this.activeUrl).then(isDisabled => {
        if (isDisabled) {
          this.isConfigDisabled = isDisabled;
          if (config['snackbarMessage']) {
            this.utilService.setToast(config['snackbarMessage']);
          }
          return;
        }
      });

      if (!this.isConfigDisabled) {
        switch (config.type) {
          case 'formWizard':
            localStorage.removeItem(config.sessionStorage);
            this.modalService.show(WizardComponent, {
              id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
              ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
            });
            break;
          case 'sidePane':
            this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': config.key, 'navigationUrl': config.redirectionURL });
            break;
          case 'lineItemWizard':
            localStorage.removeItem(config.sessionStorage);
            this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false });
            break;
          case 'documentUpload':
            this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': DOC_UPLOAD[config.formName] });
            break;
          case 'isGenericComponent':
            this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[config.formName], 'isGenericComponent': true });
            break;
          default:
            break;
        }
      } else {
        this.isConfigDisabled = false;
      }
    }
  }
} 
