import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { CreateButton } from './createButton';
import { DatatableUrlReform } from '../../../_utility/DatatableUrlReform';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent implements OnInit {
  @Input() permission: string;
  createConfig = [];
  adserverList = [];
  isConfigDisabled = false;
  urlId: string;
  activeUrl: string;
  isDisabled = false;

  constructor(
    private service: ApiService,
    public router: Router,
    private clientNameService: ClientNameConventionService,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef,
    private formUtilService: FormUtilService) { }

  ngOnInit() {
    this.getAdServerList();
    this.config();
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.createConfig = [];
        this.config();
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
      this.cdr.detectChanges();
    });
  }

  config() {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.pageConfig.getButtonConfig(this.activeUrl).subscribe(result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().forEach(el => {
          let isConfigEdit = el['identifier'].findIndex(config => ['isEdit', 'topHalfIcon', 'isDuplicate'].includes(config.name));
          let checkForPermission = el['identifier'].findIndex(permission=> permission.name === this.permission);
          if (isConfigEdit === -1 && checkForPermission > -1) {
            buttonConfig.push(el);
          }
        });
        this.getButtonsAfterChecks(buttonConfig).then(result => {
          buttonConfig = result;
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
            this.checkIfButtonConfigHidden();
          } else {
            this.createConfig = [];
          }
          this.cdr.detectChanges();
        });
      }
    });
  }

  async getButtonsAfterChecks(buttons) {
    let updatedButtons = [];
    for (let button of buttons)  {
      if (button['meta'] && button['meta']['buttonAdditionalCheck']) {
        for (let el of button['meta']['buttonAdditionalCheck']) {
          if (this.activeUrl.includes(el['route'])) {
            let url = DatatableUrlReform.urlReform(el.url + this.urlId);
            await firstValueFrom(this.service.getTabCount(url)).then(result => {
              if (result > 0) {
                updatedButtons.push(button);
              }
            })
          }
        }
      } else {
        updatedButtons.push(button);
      }
    }
    return updatedButtons;
  }

  async toggle(config) {
    if (!this.isDisabled) {
      if (config && config.type) {
        this.formUtilService.setCreateEntityForm(config, true, {}, {});
      }

      setTimeout(() => {
        this.isDisabled = false;
        this.cdr.detectChanges();
      }, 2000);
    }
  }

  async checkIfButtonConfigHidden() {
    this.createConfig = await this.createConfig.reduce(async (urlFn, createButtonConfig)  => {
      let result = await this.utilService.isCreateButtonHidden(createButtonConfig, this.activeUrl);
      if(result) {
        return urlFn;
      }
        return (await urlFn).concat(createButtonConfig);
    }, []);
  }
} 
